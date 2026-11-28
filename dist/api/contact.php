<?php
// Project inquiry form: saves the inquiry for /admin and emails it via Gmail SMTP.
require __DIR__ . '/lib.php';
require_method('POST');

$body = request_body();

// Bots: a filled honeypot or a form sent faster than a person can type gets a fake success.
if (!empty($body['website']) || (isset($body['elapsed']) && (int) $body['elapsed'] < 2500)) {
    send_json(['ok' => true]);
}

rate_limit('contact', 5, 3600);

$types = ['Web App', 'Mobile App', 'Landing Page', 'UI Design'];
$name = clean_text($body['name'] ?? '', 100);
$reach = clean_text($body['contact'] ?? '', 150);
$type = clean_text($body['type'] ?? '', 40);
$message = clean_text($body['message'] ?? '', 4000);

$errors = [];
if (mb_strlen($name) < 2) $errors['name'] = 'Tell me your name.';
$isEmail = (bool) filter_var($reach, FILTER_VALIDATE_EMAIL);
$isPhone = (bool) preg_match('/^\+?[0-9][0-9 ()-]{6,19}$/', $reach);
if (!$isEmail && !$isPhone) $errors['contact'] = 'Enter an email or a WhatsApp number.';
if (!in_array($type, $types, true)) $errors['type'] = 'Pick a project type.';
if (mb_strlen($message) < 10) $errors['message'] = 'A sentence or two about the project, please.';
if ($errors) send_json(['error' => 'Please check the form.', 'fields' => $errors], 422);

$inquiry = [
    'id' => bin2hex(random_bytes(8)),
    'at' => date('c'),
    'name' => $name,
    'contact' => $reach,
    'channel' => $isEmail ? 'email' : 'whatsapp',
    'type' => $type,
    'message' => $message,
    'read' => false,
    'emailed' => false,
];

$text = "New project inquiry from the website\n\n"
    . "Name: $name\n"
    . ($isEmail ? "Email: $reach\n" : "WhatsApp: $reach  (https://wa.me/" . preg_replace('/\D+/', '', $reach) . ")\n")
    . "Project type: $type\n\n"
    . "$message\n";

try {
    smtp_send((string) cfg('mail_to', cfg('smtp_user', '')), "New $type inquiry — $name", $text, $isEmail ? $reach : null);
    $inquiry['emailed'] = true;
} catch (Throwable $e) {
    log_line('mail-errors', $e->getMessage());
}

if ($isEmail) {
    $replyTo = (string) cfg('mail_to', cfg('smtp_user', ''));
    $ack = "Hi $name,\n\n"
        . "Thanks for reaching out to 099 Studios! I've received your $type inquiry and will get back to you within 24 hours.\n\n"
        . "Here's a copy of what you sent:\n"
        . "----------------------------------------\n"
        . "Project type: $type\n"
        . "$message\n"
        . "----------------------------------------\n\n"
        . "Best,\n"
        . "Miguel (Oladipo Araniseoluwa)\n"
        . "099 Studios — https://099labs.name.ng\n";
    try {
        smtp_send($reach, "Got your message — 099 Studios", $ack, $replyTo !== '' ? $replyTo : null);
    } catch (Throwable $e) {
        log_line('mail-errors', 'Auto-reply failed: ' . $e->getMessage());
    }
}

$all = read_json('inquiries', []);
array_unshift($all, $inquiry);
write_json('inquiries', array_slice($all, 0, 1000));

send_json(['ok' => true]);
