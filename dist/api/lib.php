<?php
/**
 * Shared helpers for the 099 Studios API.
 *
 * Private data (config, content, inquiries, AI keys) lives in a folder OUTSIDE the web root:
 *   production:  /home/<user>/099-data        (this file is at public_html/api/lib.php)
 *   local:       <project>/099-data
 * Override with the LAB_DATA_DIR environment variable if your host differs.
 */
declare(strict_types=1);

const MAX_BODY = 300000;

function data_dir(): string
{
    static $dir = null;
    if ($dir !== null) return $dir;
    $dir = getenv('LAB_DATA_DIR') ?: dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . '099-data';
    if (!is_dir($dir)) @mkdir($dir, 0750, true);
    // belt and braces in case the folder ever ends up web-reachable
    $ht = $dir . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($ht)) @file_put_contents($ht, "Require all denied\n");
    return $dir;
}

/** Value from 099-data/config.php (see config.example.php). */
function cfg(string $key, $default = null)
{
    static $config = null;
    if ($config === null) {
        $file = data_dir() . DIRECTORY_SEPARATOR . 'config.php';
        $config = file_exists($file) ? (array) require $file : [];
    }
    $value = $config[$key] ?? null;
    return ($value === null || $value === '') ? $default : $value;
}

function db(): ?PDO
{
    static $pdo = false;
    if ($pdo !== false) return $pdo;
    $name = (string) cfg('db_name', '');
    if ($name === '') {
        $pdo = null;
        return null;
    }
    $host = (string) cfg('db_host', '127.0.0.1');
    $port = (string) cfg('db_port', '3306');
    $user = (string) cfg('db_user', 'root');
    $pass = (string) cfg('db_pass', '');
    try {
        $pdo = new PDO(
            "mysql:host=$host;port=$port;dbname=$name;charset=utf8mb4",
            $user,
            $pass,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
        $pdo->exec("CREATE TABLE IF NOT EXISTS lab_store (
            store_key VARCHAR(64) NOT NULL PRIMARY KEY,
            store_value LONGTEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    } catch (Throwable $e) {
        log_line('db-errors', $e->getMessage());
        $pdo = null;
    }
    return $pdo;
}

function read_json(string $name, $default)
{
    $pdo = db();
    if ($pdo) {
        $stmt = $pdo->prepare('SELECT store_value FROM lab_store WHERE store_key = ? LIMIT 1');
        $stmt->execute([$name]);
        $row = $stmt->fetch();
        if ($row) {
            $value = json_decode((string) $row['store_value'], true);
            return $value ?? $default;
        }
    }
    $file = data_dir() . DIRECTORY_SEPARATOR . $name . '.json';
    if (!file_exists($file)) return $default;
    $value = json_decode((string) file_get_contents($file), true);
    if ($pdo && $value !== null) {
        write_json($name, $value);
    }
    return $value ?? $default;
}

function write_json(string $name, $value): void
{
    $encoded = json_encode($value, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $pdo = db();
    if ($pdo) {
        $stmt = $pdo->prepare('INSERT INTO lab_store (store_key, store_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE store_value = VALUES(store_value)');
        $stmt->execute([$name, $encoded]);
        return;
    }
    $file = data_dir() . DIRECTORY_SEPARATOR . $name . '.json';
    $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
    file_put_contents($tmp, $encoded, LOCK_EX);
    rename($tmp, $file);
}

function log_line(string $name, string $line): void
{
    @file_put_contents(data_dir() . DIRECTORY_SEPARATOR . $name . '.log', '[' . date('c') . '] ' . $line . "\n", FILE_APPEND | LOCK_EX);
}

/** Site content: what the admin saved plus any builds shipped since, or the shipped defaults. */
function site_content(): array
{
    $saved = read_json('content', null);
    $defaults = json_decode((string) file_get_contents(__DIR__ . '/defaults.json'), true);
    $defaults = is_array($defaults) ? $defaults : [];
    return is_array($saved) ? with_shipped_builds($saved, $defaults['builds'] ?? []) : $defaults;
}

/**
 * Add builds that arrived with a deploy, and swap placeholder art (/work/*.svg) for shipped images.
 * shippedBuilds goes to the admin and comes back on Save, so a build deleted there stays deleted.
 */
function with_shipped_builds(array $saved, array $shipped): array
{
    $shipped = array_column($shipped, null, 'slug');
    $builds = $saved['builds'] ?? [];
    foreach ($builds as &$b) {
        $image = $shipped[$b['slug'] ?? '']['image'] ?? '';
        if ($image !== '' && preg_match('~^/work/.*\.svg$~', $b['image'] ?? '')) $b['image'] = $image;
    }
    unset($b);
    $known = array_merge($saved['shippedBuilds'] ?? [], array_column($builds, 'slug'));
    foreach ($shipped as $slug => $b) {
        if (!in_array($slug, $known, true)) $builds[] = $b;
    }
    $saved['builds'] = $builds;
    $saved['shippedBuilds'] = array_keys($shipped);
    return $saved;
}

function send_json($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function request_body(): array
{
    $raw = (string) file_get_contents('php://input', false, null, 0, MAX_BODY);
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== $method) send_json(['error' => 'Method not allowed'], 405);
}

function clean_text($value, int $max): string
{
    $text = is_string($value) ? $value : '';
    $text = trim(str_replace("\0", '', $text));
    return mb_substr($text, 0, $max);
}

/** Simple sliding-window limit per client IP and bucket. */
function rate_limit(string $bucket, int $max, int $windowSeconds): void
{
    $file = data_dir() . DIRECTORY_SEPARATOR . 'ratelimit.json';
    $fp = fopen($file, 'c+');
    if (!$fp) return;
    flock($fp, LOCK_EX);
    $all = json_decode(stream_get_contents($fp) ?: '{}', true) ?: [];
    $now = time();
    foreach ($all as $k => $hits) {
        if (!is_array($hits) || !$hits || max($hits) < $now - 86400) unset($all[$k]);
    }
    $key = $bucket . ':' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '0');
    $hits = array_values(array_filter($all[$key] ?? [], fn($t) => $t > $now - $windowSeconds));
    $blocked = count($hits) >= $max;
    if (!$blocked) {
        $hits[] = $now;
        $all[$key] = $hits;
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($all));
        fflush($fp);
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    if ($blocked) send_json(['error' => 'Too many requests. Please try again in a little while.'], 429);
}

/* ------------------------------------------------------------ admin session */

function start_admin_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name('lab_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
}

function is_admin(): bool
{
    start_admin_session();
    return !empty($_SESSION['admin']);
}

/** Admin writes need the session and a custom header (blocks cross-site form posts). */
function require_admin(bool $write = false): void
{
    if (!is_admin()) send_json(['error' => 'Not signed in'], 401);
    if ($write && ($_SERVER['HTTP_X_LAB_ADMIN'] ?? '') !== '1') send_json(['error' => 'Bad request'], 400);
}

/* --------------------------------------------------------------- outbound */

function http_post_json(string $url, array $payload, array $headers = [], int $timeout = 30): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
        CURLOPT_HTTPHEADER => array_merge(['Content-Type: application/json'], $headers),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => $timeout,
        CURLOPT_CONNECTTIMEOUT => 10,
    ]);
    $response = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    if ($response === false) throw new RuntimeException('Request failed: ' . $error);
    $json = json_decode((string) $response, true);
    if ($code >= 400 || !is_array($json)) {
        throw new RuntimeException('HTTP ' . $code . ': ' . mb_substr((string) $response, 0, 300));
    }
    return $json;
}

/**
 * Send a plain-text email through Gmail SMTP over implicit TLS (port 465).
 * Needs smtp_user + smtp_pass (a Google App Password) in config.php.
 */
function smtp_send(string $to, string $subject, string $text, ?string $replyTo = null): void
{
    $user = (string) cfg('smtp_user', '');
    $pass = (string) cfg('smtp_pass', '');
    if ($user === '' || $pass === '') throw new RuntimeException('Email is not configured (smtp_user / smtp_pass)');
    $host = (string) cfg('smtp_host', 'smtp.gmail.com');
    $port = (int) cfg('smtp_port', 465);

    $context = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true]]);
    $fp = @stream_socket_client("ssl://$host:$port", $errno, $errstr, 20, STREAM_CLIENT_CONNECT, $context);
    if (!$fp) throw new RuntimeException("SMTP connection failed: $errstr ($errno)");
    stream_set_timeout($fp, 20);

    $read = function () use ($fp): string {
        $out = '';
        while (($line = fgets($fp, 1024)) !== false) {
            $out .= $line;
            if (strlen($line) < 4 || $line[3] === ' ') break;
        }
        return $out;
    };
    $command = function (string $line, array $ok) use ($fp, $read): string {
        if ($line !== '') fwrite($fp, $line . "\r\n");
        $reply = $read();
        if (!in_array((int) substr($reply, 0, 3), $ok, true)) {
            throw new RuntimeException('SMTP said: ' . trim($reply));
        }
        return $reply;
    };

    try {
        $command('', [220]);
        $command('EHLO ' . (gethostname() ?: 'localhost'), [250]);
        $command('AUTH LOGIN', [334]);
        $command(base64_encode($user), [334]);
        $command(base64_encode($pass), [235]);
        $command("MAIL FROM:<$user>", [250]);
        $command("RCPT TO:<$to>", [250, 251]);
        $command('DATA', [354]);

        $domain = explode('@', $user)[1] ?? 'localhost';
        $fromName = (string) cfg('mail_from_name', '099 Studios website');
        $headers = [
            'Date: ' . date('r'),
            'From: =?UTF-8?B?' . base64_encode($fromName) . "?= <$user>",
            "To: <$to>",
            'Subject: =?UTF-8?B?' . base64_encode($subject) . '?=',
            'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . $domain . '>',
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
        ];
        if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) $headers[] = "Reply-To: <$replyTo>";
        // a base64 body never starts a line with ".", so no dot-stuffing is needed
        $command(implode("\r\n", $headers) . "\r\n\r\n" . chunk_split(base64_encode($text)) . '.', [250]);
        try { $command('QUIT', [221]); } catch (Throwable $e) { /* some servers just hang up */ }
    } finally {
        fclose($fp);
    }
}
