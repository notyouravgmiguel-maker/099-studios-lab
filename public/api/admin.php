<?php
// Admin API for /admin. Actions: session, login, logout, data, content, settings, knowledge, inquiry.
require __DIR__ . '/lib.php';

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($action) {
    case 'session':
        send_json(['admin' => is_admin(), 'configured' => (string) cfg('admin_password_hash', '') !== '']);

    case 'login':
        require_method('POST');
        rate_limit('login', 8, 900);
        $hash = (string) cfg('admin_password_hash', '');
        if ($hash === '') send_json(['error' => 'Set admin_password_hash in 099-data/config.php first.'], 503);
        $password = (string) (request_body()['password'] ?? '');
        if (!password_verify($password, $hash)) {
            usleep(400000);
            send_json(['error' => 'Wrong password.'], 401);
        }
        start_admin_session();
        session_regenerate_id(true);
        $_SESSION['admin'] = true;
        send_json(['ok' => true]);

    case 'logout':
        require_method('POST');
        start_admin_session();
        $_SESSION = [];
        session_destroy();
        send_json(['ok' => true]);

    case 'data':
        require_admin();
        $knowledgeFile = data_dir() . DIRECTORY_SEPARATOR . 'knowledge.md';
        send_json([
            'content' => site_content(),
            'inquiries' => read_json('inquiries', []),
            'settings' => public_settings(),
            'knowledge' => file_exists($knowledgeFile) ? (string) file_get_contents($knowledgeFile) : '',
            'stats' => read_json('stats', []),
            'mail' => [
                'configured' => cfg('smtp_user', '') !== '' && cfg('smtp_pass', '') !== '',
                'to' => (string) cfg('mail_to', cfg('smtp_user', '')),
            ],
        ]);

    case 'content':
        require_method('POST');
        require_admin(true);
        $content = request_body()['content'] ?? null;
        if (!is_array($content)) send_json(['error' => 'Invalid content'], 422);
        foreach (['profile', 'links', 'vendl', 'builds', 'testimonials', 'cta'] as $key) {
            if (!array_key_exists($key, $content)) send_json(['error' => "Missing $key"], 422);
        }
        write_json('content', $content);
        send_json(['ok' => true, 'content' => $content]);

    case 'settings':
        require_method('POST');
        require_admin(true);
        $in = request_body();
        $settings = read_json('settings', []);
        $settings['enabled'] = !empty($in['enabled']);
        $settings['botName'] = clean_text($in['botName'] ?? '099 Assistant', 60) ?: '099 Assistant';
        $settings['openrouterModel'] = clean_text($in['openrouterModel'] ?? '', 120) ?: 'openai/gpt-4o-mini';
        $settings['geminiModel'] = clean_text($in['geminiModel'] ?? '', 80) ?: 'gemini-2.5-flash';
        // keys: a new value replaces, an empty value keeps the saved one, clear* removes it
        foreach (['openrouterKey', 'geminiKey'] as $key) {
            $value = clean_text($in[$key] ?? '', 300);
            if ($value !== '') $settings[$key] = $value;
            if (!empty($in['clear' . ucfirst($key)])) unset($settings[$key]);
        }
        write_json('settings', $settings);
        send_json(['ok' => true, 'settings' => public_settings()]);

    case 'knowledge':
        require_method('POST');
        require_admin(true);
        $text = (string) (request_body()['text'] ?? '');
        file_put_contents(data_dir() . DIRECTORY_SEPARATOR . 'knowledge.md', mb_substr($text, 0, 60000), LOCK_EX);
        send_json(['ok' => true]);

    case 'inquiry':
        require_method('POST');
        require_admin(true);
        $in = request_body();
        $id = (string) ($in['id'] ?? '');
        $all = read_json('inquiries', []);
        $next = [];
        foreach ($all as $item) {
            if (($item['id'] ?? '') === $id) {
                if (!empty($in['delete'])) continue;
                if (array_key_exists('read', $in)) $item['read'] = (bool) $in['read'];
            }
            $next[] = $item;
        }
        write_json('inquiries', $next);
        send_json(['ok' => true, 'inquiries' => $next]);

    case 'upload':
        require_method('POST');
        require_admin(true);
        $file = $_FILES['file'] ?? null;
        if (!is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            send_json(['error' => 'No file uploaded or upload failed.'], 400);
        }
        if (($file['size'] ?? 0) > 5 * 1024 * 1024) {
            send_json(['error' => 'Image must be 5MB or smaller.'], 422);
        }
        $ext = strtolower(pathinfo((string) ($file['name'] ?? ''), PATHINFO_EXTENSION));
        $allowed = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'];
        if (!in_array($ext, $allowed, true)) {
            send_json(['error' => 'Allowed formats: PNG, JPG, WebP, GIF, SVG.'], 422);
        }
        if ($ext !== 'svg' && @getimagesize((string) $file['tmp_name']) === false) {
            send_json(['error' => 'File is not a valid image.'], 422);
        }
        $uploadDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'uploads';
        if (!is_dir($uploadDir) && !@mkdir($uploadDir, 0755, true)) {
            send_json(['error' => 'Could not create uploads folder.'], 500);
        }
        $filename = 'img_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
        $dest = $uploadDir . DIRECTORY_SEPARATOR . $filename;
        if (!@move_uploaded_file((string) $file['tmp_name'], $dest)) {
            send_json(['error' => 'Failed to save uploaded image.'], 500);
        }
        send_json(['ok' => true, 'url' => '/uploads/' . $filename]);

    default:
        send_json(['error' => 'Unknown action'], 404);
}

/** Settings with the keys masked: the admin UI only ever sees the last 4 characters. */
function public_settings(): array
{
    $s = read_json('settings', []);
    $mask = fn($k) => empty($s[$k]) ? '' : '••••' . substr((string) $s[$k], -4);
    return [
        'enabled' => !empty($s['enabled']),
        'botName' => $s['botName'] ?? '099 Assistant',
        'openrouterModel' => $s['openrouterModel'] ?? 'openai/gpt-4o-mini',
        'geminiModel' => $s['geminiModel'] ?? 'gemini-2.5-flash',
        'openrouterKey' => $mask('openrouterKey'),
        'geminiKey' => $mask('geminiKey'),
    ];
}
