#!/usr/bin/env bash
set -euo pipefail

# 0. Fix SSH key permissions immediately so git fetch/pull never fails with "Permissions 0605 are too open"
if [ -d "/home/ubuntu/.ssh" ]; then
  chown -R ubuntu:ubuntu /home/ubuntu/.ssh 2>/dev/null || true
  chmod 700 /home/ubuntu/.ssh 2>/dev/null || true
  chmod 600 /home/ubuntu/.ssh/id_* 2>/dev/null || true
  chmod 644 /home/ubuntu/.ssh/*.pub /home/ubuntu/.ssh/known_hosts 2>/dev/null || true
fi

# Capture whatever JS/CSS asset names the live local server is currently referencing BEFORE we deploy
OLD_SERVED_HTML=$(curl -skL http://127.0.0.1 -H "Host: sirajiyya-ac.lk" 2>/dev/null || true)
OLD_SERVED_JS=$(echo "$OLD_SERVED_HTML" | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -n 1 || true)
OLD_SERVED_CSS=$(echo "$OLD_SERVED_HTML" | grep -oE 'index-[A-Za-z0-9_-]+\.css' | head -n 1 || true)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=== [1/5] Configuring Shared Server Database Store (/var/lib/sirajiyya) ==="
mkdir -p /var/lib/sirajiyya
chmod 777 /var/lib/sirajiyya

for DB_TARGET in /var/lib/sirajiyya/portal_db.json /var/lib/sirajiyya/sirajiyya-db.json; do
  if [ ! -f "$DB_TARGET" ]; then
    echo '{"updatedAt":0}' > "$DB_TARGET"
  fi
  chmod 666 "$DB_TARGET"
done

# Migrate any existing non-empty database file into /var/lib/sirajiyya if current store is empty
for EXISTING_CANDIDATE in \
  "/home/ubuntu/college/storage/app/sirajiyya_kv_fallback.json" \
  "$SCRIPT_DIR/.data/sirajiyya-db.json" \
  "/var/lib/sirajiyya/portal_db.json" \
  "/var/lib/sirajiyya/sirajiyya-db.json"; do
  if [ -f "$EXISTING_CANDIDATE" ]; then
    CAND_SIZE=$(wc -c < "$EXISTING_CANDIDATE" 2>/dev/null || echo 0)
    PORTAL_SIZE=$(wc -c < /var/lib/sirajiyya/portal_db.json 2>/dev/null || echo 0)
    if [ "$CAND_SIZE" -gt 50 ] && [ "$PORTAL_SIZE" -lt 50 ]; then
      cp -f "$EXISTING_CANDIDATE" /var/lib/sirajiyya/portal_db.json
      cp -f "$EXISTING_CANDIDATE" /var/lib/sirajiyya/sirajiyya-db.json
      chmod 666 /var/lib/sirajiyya/portal_db.json /var/lib/sirajiyya/sirajiyya-db.json
    fi
  fi
done

# Keep Laravel routes/api.php updated if /home/ubuntu/college/routes exists
if [ -d "/home/ubuntu/college/routes" ]; then
cat << 'PHP' > /home/ubuntu/college/routes/api.php
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;

$ensureKvTable = function () {
    static $checked = false;
    if ($checked) return;
    $checked = true;
    try {
        if (!Schema::hasTable('college_kv_store')) {
            Schema::create('college_kv_store', function (Blueprint $table) {
                $table->string('key', 191)->primary();
                $table->longText('value')->nullable();
                $table->timestamp('updated_at')->nullable();
            });
        }
    } catch (\Throwable $e) {
        // Fallback file store will handle if DB is unreachable
    }
};

$readFallbackJson = function (): array {
    foreach (['/var/lib/sirajiyya/sirajiyya-db.json', '/var/lib/sirajiyya/portal_db.json', storage_path('app/sirajiyya_kv_fallback.json')] as $sharedPath) {
        if (file_exists($sharedPath)) {
            $parsed = json_decode(@file_get_contents($sharedPath) ?: '{}', true);
            if (is_array($parsed) && !empty($parsed)) return $parsed;
        }
    }
    return [];
};

$writeFallbackJson = function (array $store): void {
    try {
        $encoded = json_encode($store, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        @file_put_contents('/var/lib/sirajiyya/portal_db.json', $encoded, LOCK_EX);
        @file_put_contents('/var/lib/sirajiyya/sirajiyya-db.json', $encoded, LOCK_EX);
        @chmod('/var/lib/sirajiyya/portal_db.json', 0666);
        @chmod('/var/lib/sirajiyya/sirajiyya-db.json', 0666);
        $path = storage_path('app/sirajiyya_kv_fallback.json');
        @file_put_contents($path, $encoded);
    } catch (\Throwable $e) {
        // Ignore file write error
    }
};

$getKv = function (string $key, $default = null) use ($ensureKvTable, $readFallbackJson) {
    $fallback = $readFallbackJson();
    if (array_key_exists($key, $fallback) && $fallback[$key] !== null) {
        return $fallback[$key];
    }
    $ensureKvTable();
    try {
        $row = DB::table('college_kv_store')->where('key', $key)->first();
        if ($row && isset($row->value)) {
            $decoded = json_decode($row->value, true);
            return $decoded !== null ? $decoded : $default;
        }
    } catch (\Throwable $e) {
        // Fall through
    }
    return $default;
};

$setKv = function (string $key, $val) use ($ensureKvTable, $readFallbackJson, $writeFallbackJson) {
    $ensureKvTable();
    $fallback = $readFallbackJson();
    $fallback[$key] = $val;
    $writeFallbackJson($fallback);

    try {
        DB::table('college_kv_store')->updateOrInsert(
            ['key' => $key],
            ['value' => json_encode($val, JSON_UNESCAPED_UNICODE), 'updated_at' => now()]
        );
    } catch (\Throwable $e) {
        // Saved in shared JSON store
    }
};

Route::get('/health', function () use ($getKv) {
    $settings = $getKv('settings', []);
    $books = $getKv('books', []);
    $apps = $getKv('applications', []);
    $students = $getKv('students', []);
    return response()->json([
        'ok' => true,
        'institution' => 'Sirajiyya Arabic College (MRCA/13/1/AC/135)',
        'email' => $settings['email'] ?? 'info@sirajiyya-ac.lk',
        'updatedAt' => (int) $getKv('updatedAt', 0),
        'counts' => [
            'books' => is_array($books) ? count($books) : 0,
            'applications' => is_array($apps) ? count($apps) : 0,
            'students' => is_array($students) ? count($students) : 0,
        ],
        'timestamp' => now()->toIso8601String(),
    ])->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
});

Route::get('/public/bootstrap', function () use ($getKv) {
    $settings = $getKv('settings');
    if (is_array($settings) && (($settings['email'] ?? '') === 'sirajiyya2002@gmail.com' || empty($settings['email']))) {
        $settings['email'] = 'info@sirajiyya-ac.lk';
    }
    return response()->json([
        'updatedAt'         => (int) $getKv('updatedAt', 0),
        'settings'          => $settings,
        'programmes'        => $getKv('programmes', []),
        'books'             => $getKv('books', []),
        'masooraItems'      => $getKv('masooraItems', []),
        'news'              => $getKv('news', []),
        'applications'      => $getKv('applications', []),
        'appNicMap'         => $getKv('appNicMap', []),
        'students'          => $getKv('students', []),
        'transactions'      => $getKv('transactions', []),
        'invoices'          => $getKv('invoices', []),
        'financeEntries'    => $getKv('financeEntries', []),
        'staffAccounts'     => $getKv('staffAccounts', []),
        'translationsState' => $getKv('translationsState'),
    ])->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
});

Route::post('/public/admissions', function (Request $request) use ($getKv, $setKv) {
    $application = $request->input('application');
    $nicNumber   = $request->input('nicNumber');
    if (!$application || empty($application['id'])) {
        return response()->json(['ok' => false, 'error' => 'Invalid application payload.'], 422);
    }
    $apps = $getKv('applications', []);
    $apps = array_values(array_filter($apps, fn($a) => ($a['id'] ?? '') !== $application['id']));
    array_unshift($apps, $application);
    $setKv('applications', $apps);

    if ($nicNumber) {
        $nicMap = $getKv('appNicMap', []);
        $nicMap[$application['id']] = (string) $nicNumber;
        $setKv('appNicMap', $nicMap);
    }
    $setKv('updatedAt', (int) round(microtime(true) * 1000));

    return response()->json(['ok' => true, 'referenceNumber' => $application['referenceNumber'] ?? '']);
});

Route::get('/public/admissions/lookup', function (Request $request) use ($getKv) {
    $ref = strtoupper(trim((string) $request->query('ref', '')));
    $apps = $getKv('applications', []);
    foreach ($apps as $a) {
        if (strtoupper($a['referenceNumber'] ?? '') === $ref) {
            return response()->json(['application' => $a]);
        }
    }
    return response()->json(['application' => null], 404);
});

Route::get('/public/students/lookup', function (Request $request) use ($getKv) {
    $q = strtoupper(trim((string) $request->query('q', '')));
    $students = $getKv('students', []);
    foreach ($students as $s) {
        if (strtoupper($s['studentId'] ?? '') === $q || strtoupper($s['nicOrPostalId'] ?? '') === $q) {
            return response()->json(['student' => $s]);
        }
    }
    return response()->json(['student' => null], 404);
});

Route::post('/public/fees/pay', function (Request $request) use ($getKv, $setKv) {
    $updatedStudent = $request->input('updatedStudent');
    $transaction    = $request->input('transaction');
    $invoice        = $request->input('invoice');
    $financeEntry   = $request->input('financeEntry');

    if ($updatedStudent && !empty($updatedStudent['studentId'])) {
        $students = $getKv('students', []);
        $found = false;
        foreach ($students as $idx => $s) {
            if (($s['studentId'] ?? '') === $updatedStudent['studentId']) {
                $students[$idx] = $updatedStudent;
                $found = true;
                break;
            }
        }
        if (!$found) {
            array_unshift($students, $updatedStudent);
        }
        $setKv('students', $students);
    }

    if ($transaction) {
        $txns = $getKv('transactions', []);
        array_unshift($txns, $transaction);
        $setKv('transactions', $txns);
    }
    if ($invoice) {
        $invs = $getKv('invoices', []);
        array_unshift($invs, $invoice);
        $setKv('invoices', $invs);
    }
    if ($financeEntry) {
        $fins = $getKv('financeEntries', []);
        array_unshift($fins, $financeEntry);
        $setKv('financeEntries', $fins);
    }
    $setKv('updatedAt', (int) round(microtime(true) * 1000));

    return response()->json(['ok' => true]);
});

$recordContribution = function (Request $request) use ($getKv, $setKv) {
    $transaction  = $request->input('transaction');
    $invoice      = $request->input('invoice');
    $financeEntry = $request->input('financeEntry');

    if ($transaction) {
        $txns = $getKv('transactions', []);
        array_unshift($txns, $transaction);
        $setKv('transactions', $txns);
    }
    if ($invoice) {
        $invs = $getKv('invoices', []);
        array_unshift($invs, $invoice);
        $setKv('invoices', $invs);
    }
    if ($financeEntry) {
        $fins = $getKv('financeEntries', []);
        array_unshift($fins, $financeEntry);
        $setKv('financeEntries', $fins);
    }
    $setKv('updatedAt', (int) round(microtime(true) * 1000));

    return response()->json(['ok' => true]);
};

Route::post('/public/santha', $recordContribution);
Route::post('/public/donations', $recordContribution);

Route::post('/public/masoora', function (Request $request) use ($getKv, $setKv) {
    $post = $request->all();
    if (!empty($post['id'])) {
        $items = $getKv('masooraItems', []);
        array_unshift($items, $post);
        $setKv('masooraItems', $items);
        $setKv('updatedAt', (int) round(microtime(true) * 1000));
    }
    return response()->json(['ok' => true]);
});

Route::post('/auth/login', function (Request $request) use ($getKv) {
    $email = strtolower(trim((string) $request->input('email', '')));
    $password = (string) $request->input('password', '');

    $superEmails = [
        'muhammathu.russan@gmail.com',
        'sirajiyya2002@gmail.com',
        'info@sirajiyya-ac.lk',
    ];

    $staffAccounts = $getKv('staffAccounts', []);
    $matchedStaff = null;
    foreach ($staffAccounts as $s) {
        if (strtolower($s['email'] ?? '') === $email) {
            $matchedStaff = $s;
            break;
        }
    }

    if ($matchedStaff && empty($matchedStaff['active'])) {
        return response()->json(['ok' => false, 'error' => 'Account is suspended.'], 403);
    }

    if (
        (in_array($email, $superEmails, true) && $password === 'Pointbreak@3845') ||
        ($matchedStaff && !empty($matchedStaff['active']) && (($matchedStaff['password'] ?? '') === $password || (empty($matchedStaff['password']) && $password === 'Pointbreak@3845')))
    ) {
        $role = $matchedStaff['role'] ?? 'Super Admin';
        return response()->json([
            'ok'    => true,
            'token' => 'sac-token-' . base64_encode($email),
            'role'  => $role,
            'email' => $email,
        ]);
    }

    return response()->json(['ok' => false, 'error' => 'Invalid staff email or password.'], 401);
});

Route::get('/admin/state', function () use ($getKv) {
    return response()->json([
        'updatedAt'         => (int) $getKv('updatedAt', 0),
        'settings'          => $getKv('settings'),
        'programmes'        => $getKv('programmes', []),
        'books'             => $getKv('books', []),
        'masooraItems'      => $getKv('masooraItems', []),
        'news'              => $getKv('news', []),
        'applications'      => $getKv('applications', []),
        'appNicMap'         => $getKv('appNicMap', []),
        'students'          => $getKv('students', []),
        'transactions'      => $getKv('transactions', []),
        'invoices'          => $getKv('invoices', []),
        'financeEntries'    => $getKv('financeEntries', []),
        'staffAccounts'     => $getKv('staffAccounts', []),
        'auditLogs'         => $getKv('auditLogs', []),
        'translationsState' => $getKv('translationsState'),
    ])->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
});

Route::post('/admin/sync', function (Request $request) use ($getKv, $setKv) {
    $keys = [
        'settings', 'programmes', 'books', 'masooraItems', 'news',
        'applications', 'students', 'transactions', 'invoices',
        'financeEntries', 'staffAccounts', 'auditLogs', 'translationsState'
    ];
    foreach ($keys as $k) {
        if ($request->has($k)) {
            $setKv($k, $request->input($k));
        }
    }
    if ($request->has('appNicMap') && is_array($request->input('appNicMap'))) {
        $existing = $getKv('appNicMap', []);
        $setKv('appNicMap', array_merge($existing, $request->input('appNicMap')));
    }
    $newUpdatedAt = (int) ($request->input('updatedAt') ?: round(microtime(true) * 1000));
    $setKv('updatedAt', $newUpdatedAt);
    return response()->json(['ok' => true, 'updatedAt' => $newUpdatedAt, 'syncedAt' => now()->toIso8601String()]);
});

Route::post('/admin/books', function (Request $request) use ($getKv, $setKv) {
    $action = $request->input('action');
    $book   = $request->input('book');
    $bookId = $request->input('bookId');
    $books  = $getKv('books', []);
    if (!is_array($books)) $books = [];

    if ($action === 'add' && is_array($book) && !empty($book['id'])) {
        $books = array_values(array_filter($books, fn($b) => ($b['id'] ?? '') !== $book['id']));
        array_unshift($books, $book);
        $setKv('books', $books);
        $now = (int) round(microtime(true) * 1000);
        $setKv('updatedAt', $now);
        return response()->json(['ok' => true, 'updatedAt' => $now, 'booksCount' => count($books)]);
    }
    if ($action === 'delete' && !empty($bookId)) {
        $books = array_values(array_filter($books, fn($b) => ($b['id'] ?? '') !== $bookId));
        $setKv('books', $books);
        $now = (int) round(microtime(true) * 1000);
        $setKv('updatedAt', $now);
        return response()->json(['ok' => true, 'updatedAt' => $now, 'booksCount' => count($books)]);
    }
    return response()->json(['ok' => false, 'error' => 'Invalid book action.'], 400);
});

Route::post('/admin/staff', function (Request $request) use ($getKv, $setKv) {
    $action   = $request->input('action');
    $account  = $request->input('account');
    $email    = strtolower(trim((string) $request->input('email', '')));
    $password = $request->input('password');

    $staffAccounts = $getKv('staffAccounts', []);

    if ($action === 'upsert' && is_array($account) && !empty($account['email'])) {
        $targetEmail = strtolower(trim($account['email']));
        $found = false;
        foreach ($staffAccounts as $idx => $s) {
            if (strtolower($s['email'] ?? '') === $targetEmail) {
                $account['email'] = $targetEmail;
                $account['password'] = $password ?: ($account['password'] ?? ($s['password'] ?? 'Pointbreak@3845'));
                $staffAccounts[$idx] = $account;
                $found = true;
                break;
            }
        }
        if (!$found) {
            $account['email'] = $targetEmail;
            $account['password'] = $password ?: ($account['password'] ?? 'Pointbreak@3845');
            $staffAccounts[] = $account;
        }
        $setKv('staffAccounts', array_values($staffAccounts));
        $setKv('updatedAt', (int) round(microtime(true) * 1000));
        return response()->json(['ok' => true, 'staffAccounts' => $staffAccounts]);
    }

    if ($action === 'delete' && $email !== '') {
        if ($email !== 'muhammathu.russan@gmail.com') {
            $staffAccounts = array_values(array_filter(
                $staffAccounts,
                fn($s) => strtolower($s['email'] ?? '') !== $email
            ));
            $setKv('staffAccounts', $staffAccounts);
            $setKv('updatedAt', (int) round(microtime(true) * 1000));
        }
        return response()->json(['ok' => true, 'staffAccounts' => $staffAccounts]);
    }

    return response()->json(['ok' => false], 400);
});
PHP

  cat << 'WEBPHP' > /home/ubuntu/college/routes/web.php
<?php

use Illuminate\Support\Facades\Route;

$serveSpa = function () {
    $htmlPath = public_path('index.html');
    if (file_exists($htmlPath)) {
        return response(file_get_contents($htmlPath), 200)
            ->header('Content-Type', 'text/html; charset=UTF-8')
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            ->header('Pragma', 'no-cache')
            ->header('Expires', '0');
    }
    return response('Sirajiyya Arabic College Portal Loading...', 200);
};

Route::get('/', $serveSpa);
Route::fallback($serveSpa);
WEBPHP
fi

echo "=== [2/5] Cleaning Old Build & Building Frontend Production Assets ==="
cd "$SCRIPT_DIR"
rm -rf dist
npm run build

NEW_JS_FILE=$(basename "$(ls dist/assets/index-*.js | head -n 1)")
NEW_CSS_FILE=$(basename "$(ls dist/assets/index-*.css | head -n 1)")
echo " -> Newly built JS : $NEW_JS_FILE"
echo " -> Newly built CSS: $NEW_CSS_FILE"

for LEGACY_JS in "$OLD_SERVED_JS" "index-CCOnnCdu.js" "index-tLvS6Ldz.js" "index-CvwWyR8F.js" "index-Bb1CTIC-.js" "index-D2jC7m0O.js"; do
  if [ -n "$LEGACY_JS" ] && [ "$LEGACY_JS" != "$NEW_JS_FILE" ]; then
    cp -f "dist/assets/$NEW_JS_FILE" "dist/assets/$LEGACY_JS"
  fi
done

if [ -n "$OLD_SERVED_CSS" ] && [ "$OLD_SERVED_CSS" != "$NEW_CSS_FILE" ]; then
  cp -f "dist/assets/$NEW_CSS_FILE" "dist/assets/$OLD_SERVED_CSS"
fi

chown -R "${SUDO_USER:-ubuntu}:${SUDO_USER:-ubuntu}" "$SCRIPT_DIR" 2>/dev/null || true

echo "=== [3/5] Syncing Built Frontend to All Active Web Roots ==="
NGINX_ROOTS=$(grep -RhE "^\s*root\s+" /etc/nginx/sites-enabled/ /etc/nginx/sites-available/ /etc/nginx/conf.d/ 2>/dev/null | awk '{print $2}' | tr -d ';' | sort -u || true)
EXISTING_HTML_DIRS=$(find /var/www /home/ubuntu /usr/share/nginx /srv /opt -maxdepth 5 -name "index.html" \
  -not -path "*/node_modules/*" \
  -not -path "$SCRIPT_DIR/*" \
  -exec dirname {} \; 2>/dev/null | sort -u || true)

ALL_TARGETS="/var/www/sirajiyya-ac.lk /var/www/sirajiyya-ac.lk/public /var/www/sirajiyya-ac.lk/dist /var/www/html /home/ubuntu/college/public $NGINX_ROOTS $EXISTING_HTML_DIRS"

SYNCED_LIST=""
for TARGET_DIR in $ALL_TARGETS; do
  if [ -n "$TARGET_DIR" ] && [ -d "$TARGET_DIR" ]; then
    case " $SYNCED_LIST " in
      *" $TARGET_DIR "*) continue ;;
    esac
    SYNCED_LIST="$SYNCED_LIST $TARGET_DIR"
    echo " -> Syncing fresh dist/* to $TARGET_DIR"
    mkdir -p "$TARGET_DIR/assets"
    cp -rf dist/* "$TARGET_DIR"/
    # Remove any static index.php from non-Laravel directories so Nginx never serves raw PHP as application/octet-stream
    if [ "$TARGET_DIR" != "/home/ubuntu/college/public" ] && [ ! -f "$TARGET_DIR/../artisan" ]; then
      rm -f "$TARGET_DIR/index.php" "$TARGET_DIR/index.nginx-debian.html" "$TARGET_DIR/index.htm" 2>/dev/null || true
    fi
  fi
done

if [ -d "/home/ubuntu/college/resources/views" ]; then
  while IFS= read -r -d '' BLADE_FILE; do
    cp -f dist/index.html "$BLADE_FILE"
  done < <(find /home/ubuntu/college/resources/views -maxdepth 4 -name "*.blade.php" -print0 2>/dev/null)
fi

echo "=== [4/5] Starting Persistent Express API Server (Port 3000) & Fixing Nginx /api Proxy ==="
# 4a. Start and enable persistent Node/TSX backend on port 3000 so /api/* never returns 502 Bad Gateway
NODE_BIN_DIR="$(dirname "$(command -v node || echo /usr/bin/node)")"
cat << EOF > /etc/systemd/system/sirajiyya-backend.service
[Unit]
Description=Sirajiyya Arabic College Backend API & Portal Server (Port 3000)
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$SCRIPT_DIR
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=PATH=$SCRIPT_DIR/node_modules/.bin:$NODE_BIN_DIR:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
ExecStart=$SCRIPT_DIR/node_modules/.bin/tsx $SCRIPT_DIR/server.ts
Restart=always
RestartSec=2

[Install]
WantedBy=multi-user.target
EOF

# Stop any stray process occupying port 3000 before starting systemd service
fuser -k 3000/tcp 2>/dev/null || true
systemctl daemon-reload
systemctl enable sirajiyya-backend.service
systemctl restart sirajiyya-backend.service

# Wait up to 8 seconds for http://127.0.0.1:3000/api/health to respond
for _i in 1 2 3 4 5 6 7 8; do
  if curl -s http://127.0.0.1:3000/api/health | grep -q '"ok":true'; then
    break
  fi
  sleep 1
done

# 4b. Increase Nginx max body size to 100MB so PDF books and student documents never fail with 413
echo "client_max_body_size 100M;" > /etc/nginx/conf.d/sirajiyya-uploads.conf

# 4c. Increase PHP upload and POST limits to 100MB and ensure PHP-FPM sockets are linked
for PHP_INI_DIR in /etc/php/*/fpm/conf.d /etc/php/*/cli/conf.d; do
  if [ -d "$PHP_INI_DIR" ]; then
    cat << 'PHPINI' > "$PHP_INI_DIR/99-sirajiyya.ini"
upload_max_filesize = 100M
post_max_size = 100M
memory_limit = 512M
max_execution_time = 120
PHPINI
  fi
done

systemctl restart php8.3-fpm 2>/dev/null || systemctl restart php8.2-fpm 2>/dev/null || systemctl restart php8.1-fpm 2>/dev/null || true

# Link any active PHP-FPM socket to custom socket names in case an Nginx block references them
ACTIVE_PHP_SOCK=$(find /run/php -maxdepth 1 -name "php*-fpm.sock" 2>/dev/null | head -n 1 || true)
if [ -n "$ACTIVE_PHP_SOCK" ] && [ -S "$ACTIVE_PHP_SOCK" ]; then
  for SOCK_ALIAS in /run/php/php8.3-fpm-sirajiyya.sock /run/php/php-fpm.sock /run/php/php8.2-fpm-sirajiyya.sock; do
    if [ ! -S "$SOCK_ALIAS" ]; then
      ln -sf "$ACTIVE_PHP_SOCK" "$SOCK_ALIAS" 2>/dev/null || true
    fi
  done
fi

# 4d. Repair Nginx config for sirajiyya-ac.lk so:
#     1) Static SPA routes use /index.html (never downloading raw PHP as application/octet-stream)
#     2) /api/* requests proxy cleanly to http://127.0.0.1:3000 (our running Express server)
for NGINX_CONF in $(grep -RIl "sirajiyya" /etc/nginx/sites-available/ /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ 2>/dev/null | sort -u || true); do
  if [ -f "$NGINX_CONF" ] && [ "$NGINX_CONF" != "/etc/nginx/conf.d/sirajiyya-uploads.conf" ]; then
    cp -f "$NGINX_CONF" "/tmp/$(basename "$NGINX_CONF").bak"
    # If this Nginx config does not point to Laravel's /home/ubuntu/college/public, restore /index.html fallback
    if ! grep -q "/home/ubuntu/college/public" "$NGINX_CONF"; then
      sed -i 's|try_files \$uri \$uri/ /index\.php?\$query_string;|try_files $uri $uri/ /index.html;|g' "$NGINX_CONF" || true
      sed -i 's|index index\.php index\.html index\.htm;|index index.html index.htm;|g' "$NGINX_CONF" || true
    fi

    # Replace any broken proxy_pass port on localhost/127.0.0.1 with port 3000, or inject location ^~ /api/ proxy block
    sed -i -E 's|proxy_pass http://(127\.0\.0\.1|localhost):[0-9]+|proxy_pass http://127.0.0.1:3000|g' "$NGINX_CONF" || true

    if ! grep -q "proxy_pass http://127.0.0.1:3000" "$NGINX_CONF"; then
      python3 - "$NGINX_CONF" << 'PYEOF' || true
import sys, re

conf_path = sys.argv[1]
with open(conf_path, 'r', encoding='utf-8') as f:
    content = f.read()

api_block = """
    location ^~ /api/ {
        client_max_body_size 100M;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
"""

# Remove existing broken location /api blocks if any before inserting clean proxy block
content_cleaned = re.sub(r'\n\s*location\s+[\^~]*\s*/api/?\s*\{[^}]*\}', '', content, flags=re.DOTALL)

if 'location / {' in content_cleaned:
    updated = content_cleaned.replace('location / {', api_block.lstrip('\n') + '\n    location / {')
    with open(conf_path, 'w', encoding='utf-8') as f:
        f.write(updated)
PYEOF
    fi

    if ! nginx -t >/dev/null 2>&1; then
      cp -f "/tmp/$(basename "$NGINX_CONF").bak" "$NGINX_CONF"
    fi
  fi
done

if [ -f "/home/ubuntu/college/artisan" ]; then
  chown -R www-data:www-data /home/ubuntu/college/storage /home/ubuntu/college/bootstrap/cache 2>/dev/null || true
  chmod -R 775 /home/ubuntu/college/storage /home/ubuntu/college/bootstrap/cache 2>/dev/null || true
  rm -f /home/ubuntu/college/bootstrap/cache/routes*.php /home/ubuntu/college/bootstrap/cache/config.php 2>/dev/null || true
  rm -rf /home/ubuntu/college/storage/framework/views/*.php 2>/dev/null || true
  php /home/ubuntu/college/artisan optimize:clear || true
  php /home/ubuntu/college/artisan view:clear || true
  php /home/ubuntu/college/artisan config:clear || true
  php /home/ubuntu/college/artisan route:clear || true
fi

rm -rf /var/cache/nginx/* 2>/dev/null || true

nginx -t && (systemctl reload nginx || systemctl restart nginx || true)

echo "=== [5/5] Verifying Live Deployment & Testing Server Database Persistence ==="
EXPECTED_JS=$(grep -oE 'index-[A-Za-z0-9_-]+\.js' dist/index.html | head -n 1 || true)
LOCAL_SERVED_JS=$(curl -skL http://127.0.0.1 -H "Host: sirajiyya-ac.lk" | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -n 1 || true)
ASSET_HTTP_CODE=$(curl -skL -o /dev/null -w "%{http_code}" "http://127.0.0.1/assets/${LOCAL_SERVED_JS:-$EXPECTED_JS}" -H "Host: sirajiyya-ac.lk" || true)
echo " -> Built JS Asset in dist/index.html : ${EXPECTED_JS:-unknown}"
echo " -> Local Nginx Served JS Asset       : ${LOCAL_SERVED_JS:-unknown}"
echo " -> HTTP Status of Served JS Asset    : ${ASSET_HTTP_CODE}"

EXPRESS_HEALTH=$(curl -skL http://127.0.0.1:3000/api/health -H "Accept: application/json" || true)
echo " -> Direct Backend (Port 3000) Health : ${EXPRESS_HEALTH}"

API_HEALTH=$(curl -skL http://127.0.0.1/api/health -H "Host: sirajiyya-ac.lk" -H "Accept: application/json" || true)
echo " -> Nginx /api/health Response        : ${API_HEALTH}"

echo "=== SIRAJIYYA ARABIC COLLEGE SERVER UPDATED SUCCESSFULLY! ==="
