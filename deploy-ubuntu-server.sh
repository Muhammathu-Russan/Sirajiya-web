#!/usr/bin/env bash
set -euo pipefail

echo "=== [1/4] Updating Laravel PostgreSQL API Routes (/home/ubuntu/college/routes/api.php) ==="
if [ -d "/home/ubuntu/college/routes" ]; then
cat << 'PHP' > /home/ubuntu/college/routes/api.php
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

$getKv = function (string $key, $default = null) {
    $row = DB::table('college_kv_store')->where('key', $key)->first();
    return $row ? json_decode($row->value, true) : $default;
};

$setKv = function (string $key, $val) {
    DB::table('college_kv_store')->updateOrInsert(
        ['key' => $key],
        ['value' => json_encode($val, JSON_UNESCAPED_UNICODE), 'updated_at' => now()]
    );
};

// 0. Health Check
Route::get('/health', function () use ($getKv) {
    $settings = $getKv('settings', []);
    return response()->json([
        'ok' => true,
        'institution' => 'Sirajiyya Arabic College (MRCA/13/1/AC/135)',
        'email' => $settings['email'] ?? 'info@sirajiyya-ac.lk',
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
        'settings'       => $settings,
        'programmes'     => $getKv('programmes', []),
        'books'          => $getKv('books', []),
        'masooraItems'   => $getKv('masooraItems', []),
        'news'           => $getKv('news', []),
        'applications'   => $getKv('applications', []),
        'appNicMap'      => $getKv('appNicMap', []),
        'students'       => $getKv('students', []),
        'transactions'   => $getKv('transactions', []),
        'invoices'       => $getKv('invoices', []),
        'financeEntries' => $getKv('financeEntries', []),
        'staffAccounts'  => $getKv('staffAccounts', []),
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
        'settings'       => $getKv('settings'),
        'programmes'     => $getKv('programmes', []),
        'books'          => $getKv('books', []),
        'masooraItems'   => $getKv('masooraItems', []),
        'news'           => $getKv('news', []),
        'applications'   => $getKv('applications', []),
        'appNicMap'      => $getKv('appNicMap', []),
        'students'       => $getKv('students', []),
        'transactions'   => $getKv('transactions', []),
        'invoices'       => $getKv('invoices', []),
        'financeEntries' => $getKv('financeEntries', []),
        'staffAccounts'  => $getKv('staffAccounts', []),
    ]);
});

Route::post('/admin/sync', function (Request $request) use ($getKv, $setKv) {
    $keys = [
        'settings', 'programmes', 'books', 'masooraItems', 'news',
        'applications', 'students', 'transactions', 'invoices',
        'financeEntries', 'staffAccounts', 'auditLogs'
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
    return response()->json(['ok' => true, 'syncedAt' => now()->toIso8601String()]);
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

Route::get('/{any?}', function () {
    $htmlPath = public_path('index.html');
    if (file_exists($htmlPath)) {
        return response(file_get_contents($htmlPath), 200)
            ->header('Content-Type', 'text/html; charset=UTF-8')
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    }
    return response('Sirajiyya Arabic College Portal Loading...', 200);
})->where('any', '^(?!api).*$');
WEBPHP
fi

echo "=== [2/4] Cleaning Old Build & Building Frontend Production Assets ==="
rm -rf dist
npm run build
chown -R "${SUDO_USER:-ubuntu}:${SUDO_USER:-ubuntu}" . 2>/dev/null || true

echo "=== [3/4] Deploying Built Frontend to All Active Web Roots ==="
NGINX_ROOTS=$(grep -h -E "^\s*root\s+" /etc/nginx/sites-enabled/* /etc/nginx/conf.d/* 2>/dev/null | awk '{print $2}' | tr -d ';' | sort -u || true)
ALL_TARGETS="/var/www/sirajiyya-ac.lk /var/www/html /home/ubuntu/college/public $NGINX_ROOTS"

for TARGET_DIR in $ALL_TARGETS; do
  if [ -n "$TARGET_DIR" ] && [ -d "$TARGET_DIR" ]; then
    echo " -> Syncing fresh dist/* to $TARGET_DIR"
    rm -rf "$TARGET_DIR/assets"
    cp -r dist/* "$TARGET_DIR"/
  fi
done

if [ -d "/home/ubuntu/college/resources/views" ]; then
  for BLADE_FILE in "/home/ubuntu/college/resources/views/welcome.blade.php" "/home/ubuntu/college/resources/views/app.blade.php"; do
    if [ -f "$BLADE_FILE" ]; then
      cp dist/index.html "$BLADE_FILE"
    fi
  done
fi

echo "=== [4/4] Clearing Laravel Cache & Reloading Web Services ==="
if [ -f "/home/ubuntu/college/artisan" ]; then
  php /home/ubuntu/college/artisan optimize:clear || true
  php /home/ubuntu/college/artisan view:clear || true
  php /home/ubuntu/college/artisan config:clear || true
  php /home/ubuntu/college/artisan route:clear || true
fi

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart all 2>/dev/null || true
fi

systemctl reload nginx || systemctl restart nginx || true
systemctl restart php8.3-fpm || systemctl restart php8.2-fpm || true

echo "=== SIRAJIYYA ARABIC COLLEGE SERVER UPDATED SUCCESSFULLY! ==="
