<?php
// Public site content (builds, Vendl, about, testimonials, CTA). Edited from /admin.
require __DIR__ . '/lib.php';
require_method('GET');

$content = site_content();
// unpublished testimonials stay private
if (isset($content['testimonials']) && is_array($content['testimonials'])) {
    $content['testimonials'] = array_values(array_filter($content['testimonials'], fn($t) => !empty($t['published'])));
}
$settings = read_json('settings', []);
$content['chat'] = [
    'enabled' => !empty($settings['enabled']) && (!empty($settings['openrouterKey']) || !empty($settings['geminiKey'])),
    'botName' => $settings['botName'] ?? '099 Assistant',
];
send_json($content);
