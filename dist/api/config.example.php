<?php
/**
 * Copy this file to the private data folder as `config.php`:
 *   production:  /home/<cpanel-user>/099-data/config.php   (one level ABOVE public_html)
 *   local:       <project>/099-data/config.php
 *
 * Admin password hash — generate one with:
 *   php -r "echo password_hash('your-password', PASSWORD_DEFAULT), PHP_EOL;"
 *
 * Gmail SMTP: turn on 2-Step Verification, then create an App Password at
 * https://myaccount.google.com/apppasswords and paste the 16 characters below.
 *
 * The OpenRouter and Gemini keys are NOT set here — add them from /admin → AI.
 */
return [
    'admin_password_hash' => '',

    // MySQL database (optional — leave db_name empty to use JSON files in 099-data/)
    'db_host' => '127.0.0.1',
    'db_port' => '3306',
    'db_name' => '',
    'db_user' => '',
    'db_pass' => '',

    'smtp_user' => 'you@gmail.com',      // the Gmail account that sends
    'smtp_pass' => '',                   // its App Password (not your normal password)
    'smtp_host' => 'smtp.gmail.com',
    'smtp_port' => 465,
    'mail_to' => 'you@gmail.com',        // where inquiries arrive
    'mail_from_name' => '099 Studios website',
];
