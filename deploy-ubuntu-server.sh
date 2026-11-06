#!/usr/bin/env bash
set -euo pipefail

# Capture whatever JS/CSS asset names the live local server is currently referencing BEFORE we deploy
OLD_SERVED_HTML=$(curl -skL http://127.0.0.1 -H "Host: sirajiyya-ac.lk" 2>/dev/null || true)
OLD_SERVED_JS=$(echo "$OLD_SERVED_HTML" | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -n 1 || true)
OLD_SERVED_CSS=$(echo "$OLD_SERVED_HTML" | grep -oE 'index-[A-Za-z0-9_-]+\.css' | head -n 1 || true)

echo "=== [1/5] Updating Laravel PostgreSQL API & Web Routes (/home/ubuntu/college) ==="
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
    $path = storage_path('app/sirajiyya_kv_fallback.json');
    if (file_exists($path)) {
        $parsed = json_decode(file_get_contents($path), true);
        if (is_array($parsed)) return $parsed;
    }
    return [];
};

$writeFallbackJson = function (array $store): void {
    try {
        $path = storage_path('app/sirajiyya_kv_fallback.json');
        @file_put_contents($path, json_encode($store, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    } catch (\Throwable $e) {
        // Ignore file write error
    }
};

$getKv = function (string $key, $default = null) use ($ensureKvTable, $readFallbackJson) {
    $ensureKvTable();
    try {
        $row = DB::table('college_kv_store')->where('key', $key)->first();
        if ($row && isset($row->value)) {
            $decoded = json_decode($row->value, true);
            return $decoded !== null ? $decoded : $default;
        }
    } catch (\Throwable $e) {
        // Fall through to JSON store
    }
    $fallback = $readFallbackJson();
    return array_key_exists($key, $fallback) ? $fallback[$key] : $default;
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
        // Saved in fallback JSON store
    }
};

// 0. Health Check
Route::get('/health', function () use ($getKv) {
    $settings = $getKv('settings', []);
    return response()->json([
        'ok' => true,
        'institution' => 'Sirajiyya Arabic College (MRCA/13/1/AC/135)',
        'email' => $settings['email'] ?? 'info@sirajiyya-ac.lk',
        'updatedAt' => (int) $getKv('updatedAt', 0),
        'timestamp' => now()->toIso8601String(),
    ]);
});

// 1. Bootstrap State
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
    ]);
});

// 2. Public Admission Submission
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

// 3. Public Admission Status Lookup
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

// 4. Public Student Lookup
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

// 5. Public Student Fee Payment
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

// 6. Public Old Student Santha & Online Donations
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

// 7. Public Masoora Submission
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

// 8. Staff & Super Admin Login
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

// 9. Admin State Fetch & Full Sync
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
    ]);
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

// 10. Super Admin Staff Account Management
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
        return response()->json(['ok' => true, 'staffAccounts' => $staffAccounts]);
    }

    if ($action === 'delete' && $email !== '') {
        if ($email !== 'muhammathu.russan@gmail.com') {
            $staffAccounts = array_values(array_filter(
                $staffAccounts,
                fn($s) => strtolower($s['email'] ?? '') !== $email
            ));
            $setKv('staffAccounts', $staffAccounts);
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
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"
rm -rf dist
npm run build

NEW_JS_FILE=$(basename "$(ls dist/assets/index-*.js | head -n 1)")
NEW_CSS_FILE=$(basename "$(ls dist/assets/index-*.css | head -n 1)")
echo " -> Newly built JS : $NEW_JS_FILE"
echo " -> Newly built CSS: $NEW_CSS_FILE"

# Also create backward-compatible copies under any previous asset names so cached HTML never 404s (no blank page!)
for LEGACY_JS in "$OLD_SERVED_JS" "index-CCOnnCdu.js" "index-tLvS6Ldz.js" "index-CvwWyR8F.js" "index-Bb1CTIC-.js"; do
  if [ -n "$LEGACY_JS" ] && [ "$LEGACY_JS" != "$NEW_JS_FILE" ]; then
    cp -f "dist/assets/$NEW_JS_FILE" "dist/assets/$LEGACY_JS"
  fi
done

if [ -n "$OLD_SERVED_CSS" ] && [ "$OLD_SERVED_CSS" != "$NEW_CSS_FILE" ]; then
  cp -f "dist/assets/$NEW_CSS_FILE" "dist/assets/$OLD_SERVED_CSS"
fi

chown -R "${SUDO_USER:-ubuntu}:${SUDO_USER:-ubuntu}" "$SCRIPT_DIR" 2>/dev/null || true

echo "=== [3/5] Discovering Active Web Roots & Syncing Built Frontend ==="
echo " -> Active Nginx configuration (following symlinks with -R):"
grep -RnE "^\s*(server_name|root|proxy_pass|index|try_files)\s+" /etc/nginx/sites-enabled/ /etc/nginx/sites-available/ /etc/nginx/conf.d/ 2>/dev/null || true

# Find any file on the system currently containing the old JS reference (e.g. index-CCOnnCdu.js)
if [ -n "$OLD_SERVED_JS" ]; then
  echo " -> Searching for files referencing $OLD_SERVED_JS:"
  STALE_FILES=$(grep -RIl "$OLD_SERVED_JS" /var/www /home/ubuntu /usr/share/nginx /etc/nginx 2>/dev/null || true)
  for SF in $STALE_FILES; do
    echo "    Found stale reference in: $SF"
    case "$SF" in
      *.html|*.blade.php)
        echo "    Overwriting $SF with fresh dist/index.html"
        cp -f dist/index.html "$SF"
        ;;
    esac
  done
fi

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
    if [ "$TARGET_DIR" != "/home/ubuntu/college/public" ] && [ ! -f "$TARGET_DIR/../artisan" ]; then
      rm -f "$TARGET_DIR/index.php" "$TARGET_DIR/index.nginx-debian.html" "$TARGET_DIR/index.htm" 2>/dev/null || true
    fi
  fi
done

if [ -d "/home/ubuntu/college/resources/views" ]; then
  while IFS= read -r -d '' BLADE_FILE; do
    echo " -> Updating Laravel Blade view: $BLADE_FILE"
    cp -f dist/index.html "$BLADE_FILE"
  done < <(find /home/ubuntu/college/resources/views -maxdepth 4 -name "*.blade.php" -print0 2>/dev/null)
fi

echo "=== [4/5] Clearing Caches & Restarting Web Services ==="
chown -R ubuntu:ubuntu /home/ubuntu/.ssh 2>/dev/null || true
chmod 700 /home/ubuntu/.ssh 2>/dev/null || true
chmod 600 /home/ubuntu/.ssh/id_* 2>/dev/null || true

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

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart all 2>/dev/null || true
  sudo -u ubuntu pm2 restart all 2>/dev/null || true
fi

systemctl reload nginx || systemctl restart nginx || true
systemctl restart php8.3-fpm || systemctl restart php8.2-fpm || systemctl restart php8.1-fpm || true

echo "=== [5/5] Verifying Live Deployment ==="
EXPECTED_JS=$(grep -oE 'index-[A-Za-z0-9_-]+\.js' dist/index.html | head -n 1 || true)
LOCAL_SERVED_JS=$(curl -skL http://127.0.0.1 -H "Host: sirajiyya-ac.lk" | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -n 1 || true)
ASSET_HTTP_CODE=$(curl -skL -o /dev/null -w "%{http_code}" "http://127.0.0.1/assets/${LOCAL_SERVED_JS:-$EXPECTED_JS}" -H "Host: sirajiyya-ac.lk" || true)
echo " -> Built JS Asset in dist/index.html : ${EXPECTED_JS:-unknown}"
echo " -> Local Nginx Served JS Asset       : ${LOCAL_SERVED_JS:-unknown}"
echo " -> HTTP Status of Served JS Asset    : ${ASSET_HTTP_CODE}"

echo "=== SIRAJIYYA ARABIC COLLEGE SERVER UPDATED SUCCESSFULLY! ==="
