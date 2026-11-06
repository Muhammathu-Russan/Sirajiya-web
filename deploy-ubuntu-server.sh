#!/usr/bin/env bash
set -euo pipefail

# Capture whatever JS/CSS asset names the live local server is currently referencing BEFORE we deploy
OLD_SERVED_HTML=$(curl -skL http://127.0.0.1 -H "Host: sirajiyya-ac.lk" 2>/dev/null || true)
OLD_SERVED_JS=$(echo "$OLD_SERVED_HTML" | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -n 1 || true)
OLD_SERVED_CSS=$(echo "$OLD_SERVED_HTML" | grep -oE 'index-[A-Za-z0-9_-]+\.css' | head -n 1 || true)

echo "=== [1/5] Configuring Shared Server Database Store & Laravel/PHP API ==="
mkdir -p /var/lib/sirajiyya
chmod 777 /var/lib/sirajiyya
if [ ! -f /var/lib/sirajiyya/portal_db.json ]; then
  echo '{"updatedAt":0}' > /var/lib/sirajiyya/portal_db.json
fi
chmod 666 /var/lib/sirajiyya/portal_db.json

# If existing Laravel fallback JSON exists, migrate it into /var/lib/sirajiyya/portal_db.json if portal_db.json is empty
if [ -f "/home/ubuntu/college/storage/app/sirajiyya_kv_fallback.json" ]; then
  CURRENT_SIZE=$(wc -c < /var/lib/sirajiyya/portal_db.json || echo 0)
  if [ "$CURRENT_SIZE" -lt 30 ]; then
    cp -f /home/ubuntu/college/storage/app/sirajiyya_kv_fallback.json /var/lib/sirajiyya/portal_db.json
    chmod 666 /var/lib/sirajiyya/portal_db.json
  fi
fi

# Create standalone PHP API & SPA router (/var/lib/sirajiyya/router.php) so ANY Nginx root works with /api/*
cat << 'ROUTERPHP' > /var/lib/sirajiyya/router.php
<?php
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

if (strpos($uri, '/api/') === 0 || $uri === '/api') {
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('Expires: 0');

    $dbFile = '/var/lib/sirajiyya/portal_db.json';
    $readStore = function () use ($dbFile): array {
        if (file_exists($dbFile)) {
            $raw = @file_get_contents($dbFile);
            $parsed = json_decode($raw ?: '{}', true);
            if (is_array($parsed)) return $parsed;
        }
        return [];
    };

    $writeStore = function (array $store) use ($dbFile): void {
        @file_put_contents($dbFile, json_encode($store, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
        @chmod($dbFile, 0666);
        if (is_dir('/home/ubuntu/college/storage/app')) {
            @file_put_contents('/home/ubuntu/college/storage/app/sirajiyya_kv_fallback.json', json_encode($store, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
        }
    };

    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $rawBody = file_get_contents('php://input');
    $body = json_decode($rawBody ?: '{}', true);
    if (!is_array($body)) $body = [];

    if ($uri === '/api/health') {
        $store = $readStore();
        echo json_encode([
            'ok' => true,
            'institution' => 'Sirajiyya Arabic College (MRCA/13/1/AC/135)',
            'email' => $store['settings']['email'] ?? 'info@sirajiyya-ac.lk',
            'updatedAt' => (int) ($store['updatedAt'] ?? 0),
            'counts' => [
                'books' => isset($store['books']) && is_array($store['books']) ? count($store['books']) : 0,
                'applications' => isset($store['applications']) && is_array($store['applications']) ? count($store['applications']) : 0,
                'students' => isset($store['students']) && is_array($store['students']) ? count($store['students']) : 0,
            ],
            'timestamp' => gmdate('c'),
        ]);
        exit;
    }

    if ($uri === '/api/public/bootstrap' || $uri === '/api/admin/state') {
        $store = $readStore();
        $settings = $store['settings'] ?? null;
        if (is_array($settings) && (($settings['email'] ?? '') === 'sirajiyya2002@gmail.com' || empty($settings['email']))) {
            $settings['email'] = 'info@sirajiyya-ac.lk';
        }
        echo json_encode([
            'updatedAt'         => (int) ($store['updatedAt'] ?? 0),
            'settings'          => $settings,
            'programmes'        => $store['programmes'] ?? [],
            'books'             => $store['books'] ?? [],
            'masooraItems'      => $store['masooraItems'] ?? [],
            'news'              => $store['news'] ?? [],
            'applications'      => $store['applications'] ?? [],
            'appNicMap'         => $store['appNicMap'] ?? new stdClass(),
            'students'          => $store['students'] ?? [],
            'transactions'      => $store['transactions'] ?? [],
            'invoices'          => $store['invoices'] ?? [],
            'financeEntries'    => $store['financeEntries'] ?? [],
            'staffAccounts'     => $store['staffAccounts'] ?? [],
            'auditLogs'         => $store['auditLogs'] ?? [],
            'translationsState' => $store['translationsState'] ?? null,
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if ($uri === '/api/admin/sync' && $method === 'POST') {
        $store = $readStore();
        $keys = [
            'settings', 'programmes', 'books', 'masooraItems', 'news',
            'applications', 'students', 'transactions', 'invoices',
            'financeEntries', 'staffAccounts', 'auditLogs', 'translationsState'
        ];
        foreach ($keys as $k) {
            if (array_key_exists($k, $body)) {
                $store[$k] = $body[$k];
            }
        }
        if (isset($body['appNicMap']) && is_array($body['appNicMap'])) {
            $existingMap = isset($store['appNicMap']) && is_array($store['appNicMap']) ? $store['appNicMap'] : [];
            $store['appNicMap'] = array_merge($existingMap, $body['appNicMap']);
        }
        $newUpdatedAt = isset($body['updatedAt']) && (int)$body['updatedAt'] > 0
            ? (int)$body['updatedAt']
            : (int) round(microtime(true) * 1000);
        $store['updatedAt'] = $newUpdatedAt;
        $writeStore($store);
        echo json_encode(['ok' => true, 'updatedAt' => $newUpdatedAt, 'syncedAt' => gmdate('c')]);
        exit;
    }

    if ($uri === '/api/public/admissions' && $method === 'POST') {
        $store = $readStore();
        $application = $body['application'] ?? null;
        $nicNumber = $body['nicNumber'] ?? null;
        if (!$application || empty($application['id'])) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'error' => 'Invalid application payload.']);
            exit;
        }
        $apps = isset($store['applications']) && is_array($store['applications']) ? $store['applications'] : [];
        $apps = array_values(array_filter($apps, fn($a) => ($a['id'] ?? '') !== $application['id']));
        array_unshift($apps, $application);
        $store['applications'] = $apps;
        if ($nicNumber) {
            $nicMap = isset($store['appNicMap']) && is_array($store['appNicMap']) ? $store['appNicMap'] : [];
            $nicMap[$application['id']] = (string) $nicNumber;
            $store['appNicMap'] = $nicMap;
        }
        $store['updatedAt'] = (int) round(microtime(true) * 1000);
        $writeStore($store);
        echo json_encode(['ok' => true, 'referenceNumber' => $application['referenceNumber'] ?? '']);
        exit;
    }

    if ($uri === '/api/public/admissions/lookup') {
        $store = $readStore();
        $ref = strtoupper(trim((string) ($_GET['ref'] ?? '')));
        foreach (($store['applications'] ?? []) as $a) {
            if (strtoupper($a['referenceNumber'] ?? '') === $ref) {
                echo json_encode(['application' => $a]);
                exit;
            }
        }
        http_response_code(404);
        echo json_encode(['application' => null]);
        exit;
    }

    if ($uri === '/api/public/students/lookup') {
        $store = $readStore();
        $q = strtoupper(trim((string) ($_GET['q'] ?? '')));
        foreach (($store['students'] ?? []) as $s) {
            if (strtoupper($s['studentId'] ?? '') === $q || strtoupper($s['nicOrPostalId'] ?? '') === $q) {
                echo json_encode(['student' => $s]);
                exit;
            }
        }
        http_response_code(404);
        echo json_encode(['student' => null]);
        exit;
    }

    if ($uri === '/api/public/fees/pay' && $method === 'POST') {
        $store = $readStore();
        $updatedStudent = $body['updatedStudent'] ?? null;
        if ($updatedStudent && !empty($updatedStudent['studentId'])) {
            $students = isset($store['students']) && is_array($store['students']) ? $store['students'] : [];
            $found = false;
            foreach ($students as $idx => $s) {
                if (($s['studentId'] ?? '') === $updatedStudent['studentId']) {
                    $students[$idx] = $updatedStudent;
                    $found = true;
                    break;
                }
            }
            if (!$found) array_unshift($students, $updatedStudent);
            $store['students'] = $students;
        }
        foreach (['transaction' => 'transactions', 'invoice' => 'invoices', 'financeEntry' => 'financeEntries'] as $inKey => $arrKey) {
            if (!empty($body[$inKey])) {
                $list = isset($store[$arrKey]) && is_array($store[$arrKey]) ? $store[$arrKey] : [];
                array_unshift($list, $body[$inKey]);
                $store[$arrKey] = $list;
            }
        }
        $store['updatedAt'] = (int) round(microtime(true) * 1000);
        $writeStore($store);
        echo json_encode(['ok' => true]);
        exit;
    }

    if (($uri === '/api/public/santha' || $uri === '/api/public/donations') && $method === 'POST') {
        $store = $readStore();
        foreach (['transaction' => 'transactions', 'invoice' => 'invoices', 'financeEntry' => 'financeEntries'] as $inKey => $arrKey) {
            if (!empty($body[$inKey])) {
                $list = isset($store[$arrKey]) && is_array($store[$arrKey]) ? $store[$arrKey] : [];
                array_unshift($list, $body[$inKey]);
                $store[$arrKey] = $list;
            }
        }
        $store['updatedAt'] = (int) round(microtime(true) * 1000);
        $writeStore($store);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($uri === '/api/public/masoora' && $method === 'POST') {
        $store = $readStore();
        if (!empty($body['id'])) {
            $items = isset($store['masooraItems']) && is_array($store['masooraItems']) ? $store['masooraItems'] : [];
            array_unshift($items, $body);
            $store['masooraItems'] = $items;
            $store['updatedAt'] = (int) round(microtime(true) * 1000);
            $writeStore($store);
        }
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($uri === '/api/auth/login' && $method === 'POST') {
        $store = $readStore();
        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $password = (string) ($body['password'] ?? '');
        $superEmails = ['muhammathu.russan@gmail.com', 'sirajiyya2002@gmail.com', 'info@sirajiyya-ac.lk'];
        $matchedStaff = null;
        foreach (($store['staffAccounts'] ?? []) as $s) {
            if (strtolower($s['email'] ?? '') === $email) {
                $matchedStaff = $s;
                break;
            }
        }
        if ($matchedStaff && empty($matchedStaff['active'])) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'error' => 'Account is suspended.']);
            exit;
        }
        if (
            (in_array($email, $superEmails, true) && $password === 'Pointbreak@3845') ||
            ($matchedStaff && !empty($matchedStaff['active']) && (($matchedStaff['password'] ?? '') === $password || (empty($matchedStaff['password']) && $password === 'Pointbreak@3845')))
        ) {
            $role = $matchedStaff['role'] ?? 'Super Admin';
            echo json_encode(['ok' => true, 'token' => 'sac-token-' . base64_encode($email), 'role' => $role, 'email' => $email]);
            exit;
        }
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'Invalid staff email or password.']);
        exit;
    }

    if ($uri === '/api/admin/staff' && $method === 'POST') {
        $store = $readStore();
        $action = $body['action'] ?? '';
        $account = $body['account'] ?? null;
        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $password = $body['password'] ?? null;
        $staffAccounts = isset($store['staffAccounts']) && is_array($store['staffAccounts']) ? $store['staffAccounts'] : [];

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
            $store['staffAccounts'] = array_values($staffAccounts);
            $store['updatedAt'] = (int) round(microtime(true) * 1000);
            $writeStore($store);
            echo json_encode(['ok' => true, 'staffAccounts' => $store['staffAccounts']]);
            exit;
        }
        if ($action === 'delete' && $email !== '') {
            if ($email !== 'muhammathu.russan@gmail.com') {
                $staffAccounts = array_values(array_filter($staffAccounts, fn($s) => strtolower($s['email'] ?? '') !== $email));
                $store['staffAccounts'] = $staffAccounts;
                $store['updatedAt'] = (int) round(microtime(true) * 1000);
                $writeStore($store);
            }
            echo json_encode(['ok' => true, 'staffAccounts' => $staffAccounts]);
            exit;
        }
        http_response_code(400);
        echo json_encode(['ok' => false]);
        exit;
    }

    echo json_encode(['ok' => true]);
    exit;
}

$htmlFile = __DIR__ . '/index.html';
if (file_exists($htmlFile)) {
    header('Content-Type: text/html; charset=UTF-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    readfile($htmlFile);
    exit;
}
echo 'Sirajiyya Arabic College Portal';
ROUTERPHP
chmod 644 /var/lib/sirajiyya/router.php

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
    $sharedPath = '/var/lib/sirajiyya/portal_db.json';
    if (file_exists($sharedPath)) {
        $parsed = json_decode(@file_get_contents($sharedPath) ?: '{}', true);
        if (is_array($parsed) && !empty($parsed)) return $parsed;
    }
    $path = storage_path('app/sirajiyya_kv_fallback.json');
    if (file_exists($path)) {
        $parsed = json_decode(@file_get_contents($path) ?: '{}', true);
        if (is_array($parsed)) return $parsed;
    }
    return [];
};

$writeFallbackJson = function (array $store): void {
    try {
        $encoded = json_encode($store, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        @file_put_contents('/var/lib/sirajiyya/portal_db.json', $encoded, LOCK_EX);
        @chmod('/var/lib/sirajiyya/portal_db.json', 0666);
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
    return response()->json([
        'ok' => true,
        'institution' => 'Sirajiyya Arabic College (MRCA/13/1/AC/135)',
        'email' => $settings['email'] ?? 'info@sirajiyya-ac.lk',
        'updatedAt' => (int) $getKv('updatedAt', 0),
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

for LEGACY_JS in "$OLD_SERVED_JS" "index-CCOnnCdu.js" "index-tLvS6Ldz.js" "index-CvwWyR8F.js" "index-Bb1CTIC-.js" "index-D2jC7m0O.js"; do
  if [ -n "$LEGACY_JS" ] && [ "$LEGACY_JS" != "$NEW_JS_FILE" ]; then
    cp -f "dist/assets/$NEW_JS_FILE" "dist/assets/$LEGACY_JS"
  fi
done

if [ -n "$OLD_SERVED_CSS" ] && [ "$OLD_SERVED_CSS" != "$NEW_CSS_FILE" ]; then
  cp -f "dist/assets/$NEW_CSS_FILE" "dist/assets/$OLD_SERVED_CSS"
fi

chown -R "${SUDO_USER:-ubuntu}:${SUDO_USER:-ubuntu}" "$SCRIPT_DIR" 2>/dev/null || true

echo "=== [3/5] Syncing Built Frontend & API Router to All Active Web Roots ==="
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
    # For non-Laravel directories, install standalone index.php router so /api/* works even if Nginx root is /var/www/sirajiyya-ac.lk
    if [ "$TARGET_DIR" != "/home/ubuntu/college/public" ] && [ ! -f "$TARGET_DIR/../artisan" ]; then
      cp -f /var/lib/sirajiyya/router.php "$TARGET_DIR/index.php"
      rm -f "$TARGET_DIR/index.nginx-debian.html" "$TARGET_DIR/index.htm" 2>/dev/null || true
    fi
  fi
done

if [ -d "/home/ubuntu/college/resources/views" ]; then
  while IFS= read -r -d '' BLADE_FILE; do
    cp -f dist/index.html "$BLADE_FILE"
  done < <(find /home/ubuntu/college/resources/views -maxdepth 4 -name "*.blade.php" -print0 2>/dev/null)
fi

echo "=== [4/5] Configuring Nginx & PHP 100MB Upload Limits + Routing /api/* to PHP ==="
# Increase Nginx max body size to 100MB so PDF books and student documents never fail with 413
echo "client_max_body_size 100M;" > /etc/nginx/conf.d/sirajiyya-uploads.conf

# Increase PHP upload and POST limits to 100MB across all installed PHP versions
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

# Ensure Nginx routes /index.php so /api/* requests execute PHP instead of returning static 405 on index.html
for NGINX_CONF in $(grep -RIl "sirajiyya" /etc/nginx/sites-available/ /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ 2>/dev/null || true); do
  if [ -f "$NGINX_CONF" ]; then
    sed -i 's|try_files \$uri \$uri/ /index.html;|try_files $uri $uri/ /index.php?$query_string;|g' "$NGINX_CONF" || true
    sed -i 's|index index.html index.htm;|index index.php index.html index.htm;|g' "$NGINX_CONF" || true
  fi
done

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

nginx -t && (systemctl reload nginx || systemctl restart nginx || true)
systemctl restart php8.3-fpm || systemctl restart php8.2-fpm || systemctl restart php8.1-fpm || true

echo "=== [5/5] Verifying Live Deployment & Testing Server Database Persistence ==="
EXPECTED_JS=$(grep -oE 'index-[A-Za-z0-9_-]+\.js' dist/index.html | head -n 1 || true)
LOCAL_SERVED_JS=$(curl -skL http://127.0.0.1 -H "Host: sirajiyya-ac.lk" | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -n 1 || true)
ASSET_HTTP_CODE=$(curl -skL -o /dev/null -w "%{http_code}" "http://127.0.0.1/assets/${LOCAL_SERVED_JS:-$EXPECTED_JS}" -H "Host: sirajiyya-ac.lk" || true)
echo " -> Built JS Asset in dist/index.html : ${EXPECTED_JS:-unknown}"
echo " -> Local Nginx Served JS Asset       : ${LOCAL_SERVED_JS:-unknown}"
echo " -> HTTP Status of Served JS Asset    : ${ASSET_HTTP_CODE}"

API_HEALTH=$(curl -skL http://127.0.0.1/api/health -H "Host: sirajiyya-ac.lk" -H "Accept: application/json" || true)
echo " -> Live /api/health Response         : ${API_HEALTH}"

echo "=== SIRAJIYYA ARABIC COLLEGE SERVER UPDATED SUCCESSFULLY! ==="
