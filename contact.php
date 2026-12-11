<?php
/**
 * Talented Solutions — Contact Form Handler
 * Destination: Info@talented-solutions.co.uk
 *
 * Baseline anti-spam & abuse protections:
 *  1. Off-screen honeypot field (company_url / website / _gotcha) -> silent drop
 *  2. Submission timing check (HMAC-signed server render token) -> rejects < 2.5s
 *  3. Server-side per-IP rate limiting (5 requests per 15 minutes) -> HTTP 429
 */

// Error handling configuration
error_reporting(0);
ini_set('display_errors', '0');

// Anti-spam & rate-limit settings
const MIN_SUBMIT_SECONDS        = 2.5;
const MAX_TOKEN_AGE_SECONDS     = 86400; // 24 hours
const RATE_LIMIT_MAX_REQUESTS   = 5;
const RATE_LIMIT_WINDOW_SECONDS = 900;   // 15 minutes

/**
 * Resolve or initialize a persistent HMAC secret for signing form timing tokens.
 */
function get_form_secret(): string {
    $env_secret = getenv('CONTACT_FORM_SECRET');
    if ($env_secret !== false && strlen($env_secret) >= 16) {
        return $env_secret;
    }

    $dir = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'ts_contact_guard';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }

    $secret_file = $dir . DIRECTORY_SEPARATOR . 'hmac.key';
    if (is_readable($secret_file)) {
        $stored = @file_get_contents($secret_file);
        if (is_string($stored) && strlen($stored) >= 32) {
            return trim($stored);
        }
    }

    try {
        $generated = bin2hex(random_bytes(32));
    } catch (Throwable $e) {
        $generated = hash('sha256', __FILE__ . '|' . php_uname() . '|' . microtime(true));
    }

    if (is_dir($dir) && is_writable($dir)) {
        @file_put_contents($secret_file, $generated, LOCK_EX);
        @chmod($secret_file, 0600);
    }

    return $generated;
}

/**
 * Create a server-signed timestamp token for the form render timing check.
 */
function create_form_token(): string {
    $ts = sprintf('%.3F', microtime(true));
    $sig = hash_hmac('sha256', $ts, get_form_secret());
    return $ts . '.' . $sig;
}

/**
 * Verify a server-signed timestamp token and return the issued timestamp, or null if invalid.
 */
function verify_form_token(string $token): ?float {
    $parts = explode('.', $token);
    // Format is "<seconds>.<millis>.<hmac>" (3 parts)
    if (count($parts) !== 3) {
        return null;
    }

    $ts = $parts[0] . '.' . $parts[1];
    $sig = $parts[2];

    if (!preg_match('/^\d{10,}\.\d{3}$/', $ts)) {
        return null;
    }

    $expected = hash_hmac('sha256', $ts, get_form_secret());
    if (!hash_equals($expected, $sig)) {
        return null;
    }

    return (float) $ts;
}

/**
 * Determine client IP address for rate limiting.
 * Uses REMOTE_ADDR by default to prevent spoofed X-Forwarded-For bypasses.
 */
function get_client_ip(): string {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return filter_var($ip, FILTER_VALIDATE_IP) ? $ip : '0.0.0.0';
}

/**
 * Sliding-window per-IP rate limiter backed by locked temp files.
 * Returns ['allowed' => bool, 'retry_after' => int].
 */
function check_rate_limit(string $ip, int $max_requests, int $window_seconds): array {
    $dir = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'ts_contact_ratelimit';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }

    if (!is_dir($dir) || !is_writable($dir)) {
        // Fail open if host temp dir is unexpectedly unavailable
        return ['allowed' => true, 'retry_after' => 0];
    }

    // Occasional lightweight cleanup of expired IP buckets
    if (mt_rand(1, 50) === 1) {
        $cutoff = time() - $window_seconds;
        foreach (@glob($dir . DIRECTORY_SEPARATOR . '*.json') ?: [] as $stale_file) {
            if (@filemtime($stale_file) < $cutoff) {
                @unlink($stale_file);
            }
        }
    }

    $bucket_file = $dir . DIRECTORY_SEPARATOR . hash('sha256', $ip) . '.json';
    $fp = @fopen($bucket_file, 'c+');
    if (!$fp) {
        return ['allowed' => true, 'retry_after' => 0];
    }

    $allowed = true;
    $retry_after = 0;

    if (flock($fp, LOCK_EX)) {
        $raw = stream_get_contents($fp);
        $timestamps = is_string($raw) && $raw !== '' ? json_decode($raw, true) : [];
        if (!is_array($timestamps)) {
            $timestamps = [];
        }

        $now = time();
        $window_start = $now - $window_seconds;
        $timestamps = array_values(array_filter($timestamps, static function ($t) use ($window_start) {
            return is_int($t) && $t > $window_start;
        }));

        if (count($timestamps) >= $max_requests) {
            $allowed = false;
            $oldest = min($timestamps);
            $retry_after = max(1, ($oldest + $window_seconds) - $now);
        } else {
            $timestamps[] = $now;
            ftruncate($fp, 0);
            rewind($fp);
            fwrite($fp, json_encode($timestamps));
            fflush($fp);
        }

        flock($fp, LOCK_UN);
    }

    fclose($fp);

    return ['allowed' => $allowed, 'retry_after' => $retry_after];
}

/**
 * Helper to detect AJAX / JSON requests.
 */
function is_ajax_request(): bool {
    return (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest') ||
           (strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false) ||
           (isset($_POST['ajax']) && $_POST['ajax'] === 'true');
}

/**
 * Helper to send an error response (JSON for AJAX, HTML for standard POST).
 */
function send_error_response(int $status_code, array $messages, bool $is_ajax, string $title = 'Form Submission Error'): void {
    http_response_code($status_code);
    if ($is_ajax) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => false, 'message' => implode(' ', $messages)]);
    } else {
        echo '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' . htmlspecialchars($title) . '</title></head><body style="font-family:sans-serif;padding:30px;">';
        echo '<h3>' . htmlspecialchars($title) . '</h3><ul>';
        foreach ($messages as $err) {
            echo '<li>' . htmlspecialchars($err) . '</li>';
        }
        echo '</ul><p><a href="contact.html">&larr; Return to contact form</a></p></body></html>';
    }
    exit;
}

// Handle GET ?init=1 to issue a server-signed form render timing token
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['init']) && $_GET['init'] === '1') {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    echo json_encode(['token' => create_form_token()]);
    exit;
}

// Only allow POST requests for form submission
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    if (is_ajax_request()) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => false, 'message' => 'Method Not Allowed']);
    } else {
        header('Location: contact.html');
    }
    exit;
}

$is_ajax = is_ajax_request();

// 1. Server-side per-IP rate limiting (5 requests per 15 minutes)
$client_ip = get_client_ip();
$rate_check = check_rate_limit($client_ip, RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_SECONDS);
if (!$rate_check['allowed']) {
    header('Retry-After: ' . $rate_check['retry_after']);
    send_error_response(
        429,
        ['Too many submissions from your network. Please wait a few minutes and try again, or email us directly at Info@talented-solutions.co.uk.'],
        $is_ajax,
        'Too Many Requests'
    );
}

// 2. Anti-spam honeypot detection — silently drop any submission where a honeypot field is filled
if (!empty($_POST['company_url']) || !empty($_POST['website']) || !empty($_POST['_gotcha'])) {
    if ($is_ajax) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => true,
            'message' => 'Thank you for getting in touch! We have received your enquiry and a member of our team will be in touch shortly.'
        ]);
    } else {
        header('Location: contact.html?status=success#formSuccessMessage');
    }
    exit;
}

// 3. Submission timing check — reject submissions sent faster than 2.5 seconds after form render
$form_token = isset($_POST['_form_token']) ? trim((string) $_POST['_form_token']) : '';
$issued_at = $form_token !== '' ? verify_form_token($form_token) : null;

if ($issued_at === null) {
    send_error_response(
        400,
        ['Your form session could not be verified. Please reload the page and try again, or email us directly at Info@talented-solutions.co.uk.'],
        $is_ajax
    );
}

$elapsed_seconds = microtime(true) - $issued_at;
if ($elapsed_seconds < MIN_SUBMIT_SECONDS) {
    send_error_response(
        400,
        ['Submission was received too quickly. Please wait a few seconds and try again.'],
        $is_ajax
    );
}

if ($elapsed_seconds > MAX_TOKEN_AGE_SECONDS) {
    send_error_response(
        400,
        ['Your form session has expired. Please reload the page and try again.'],
        $is_ajax
    );
}

// 4. Sanitize & extract inputs
$name    = isset($_POST['name']) ? trim(strip_tags($_POST['name'])) : '';
$company = isset($_POST['company']) ? trim(strip_tags($_POST['company'])) : '';
$email   = isset($_POST['email']) ? trim(filter_var($_POST['email'], FILTER_SANITIZE_EMAIL)) : '';
$message = isset($_POST['message']) ? trim(strip_tags($_POST['message'])) : '';

// 5. Validation
$errors = [];

if (empty($name)) {
    $errors[] = 'Full name is required.';
}

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'A valid email address is required.';
}

// Prevent header injection
if (preg_match("/[\r\n]/", $name) || preg_match("/[\r\n]/", $email)) {
    $errors[] = 'Invalid character sequences detected.';
}

if (empty($message)) {
    $errors[] = 'Message is required.';
}

if (!empty($errors)) {
    send_error_response(400, $errors, $is_ajax);
}

// 6. Target recipient
$to_email = 'Info@talented-solutions.co.uk';
$subject  = 'New Contact Form Submission from ' . $name . (!empty($company) ? ' (' . $company . ')' : '');

// 7. HTML Email Template
$date_sent = date('d M Y, H:i (T)');
$safe_name = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
$safe_company = !empty($company) ? htmlspecialchars($company, ENT_QUOTES, 'UTF-8') : '<em style="color:#9F9FAC;">Not provided</em>';
$safe_email = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
$safe_message = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');

$body_html = <<<HTML
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>New Website Enquiry</title>
</head>
<body style="font-family: 'Nunito Sans', Arial, sans-serif; background-color: #F2F4F5; margin: 0; padding: 30px 15px; color: #2E2E36;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 16px rgba(20,20,74,0.08); border: 1px solid #E5E5EA;">
    <div style="background-color: #14144A; padding: 24px 30px; border-bottom: 3px solid #0E8C8C;">
      <h2 style="color: #ffffff; margin: 0; font-family: 'Montserrat', Arial, sans-serif; font-size: 20px;">Talented <span style="color: #0E8C8C;">Solutions</span></h2>
      <p style="color: #0E8C8C; font-size: 11px; margin: 4px 0 0; text-transform: uppercase; letter-spacing: 1px; font-weight: bold;">South African EOR Made Simple</p>
    </div>
    <div style="padding: 30px;">
      <h3 style="color: #14144A; font-family: 'Montserrat', Arial, sans-serif; margin-top: 0; font-size: 18px; border-bottom: 1px solid #EAEAEE; padding-bottom: 10px;">New Contact Form Submission</h3>
      
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14.5px;">
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; width: 140px; color: #565670; font-weight: bold;">Full Name:</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #14144A; font-weight: 600;">{$safe_name}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #565670; font-weight: bold;">Company:</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #2E2E36;">{$safe_company}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #565670; font-weight: bold;">Email:</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3;"><a href="mailto:{$safe_email}" style="color: #0E8C8C; text-decoration: none; font-weight: 600;">{$safe_email}</a></td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #565670; font-weight: bold;">Submitted:</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #565670;">{$date_sent}</td>
        </tr>
      </table>

      <div style="background-color: #F2F4F5; border-left: 4px solid #0E8C8C; border-radius: 8px; padding: 18px 20px;">
        <h4 style="margin: 0 0 8px; color: #14144A; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Message / How Can We Help:</h4>
        <p style="margin: 0; line-height: 1.65; font-size: 14.5px; color: #2E2E36; white-space: pre-wrap;">{$safe_message}</p>
      </div>
    </div>
    <div style="background-color: #FAFBFB; padding: 16px 30px; font-size: 12px; color: #8A8A96; border-top: 1px solid #EAEAEE; text-align: center;">
      This enquiry was submitted via the contact form on <a href="https://www.talented-solutions.co.uk" style="color: #0E8C8C; text-decoration: none;">talented-solutions.co.uk</a>
    </div>
  </div>
</body>
</html>
HTML;

// 8. Headers
$headers = [];
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-Type: text/html; charset=UTF-8';
$headers[] = 'From: Talented Solutions Website <no-reply@talented-solutions.co.uk>';
$headers[] = 'Reply-To: ' . $name . ' <' . $email . '>';
$headers[] = 'X-Mailer: PHP/' . phpversion();

// 9. Dispatch email
$mail_sent = @mail($to_email, $subject, $body_html, implode("\r\n", $headers));

if ($mail_sent) {
    if ($is_ajax) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => true,
            'message' => 'Thank you for getting in touch! We have received your enquiry and a member of our team will be in touch shortly.'
        ]);
    } else {
        header('Location: contact.html?status=success#formSuccessMessage');
    }
} else {
    // If mail server failed, provide friendly message
    http_response_code(500);
    if ($is_ajax) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => false,
            'message' => 'There was a technical issue delivering your email. Please contact us directly at Info@talented-solutions.co.uk.'
        ]);
    } else {
        echo '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Error</title></head><body style="font-family:sans-serif;padding:30px;">';
        echo '<h3>Delivery Notice</h3><p>Your message could not be sent automatically. Please email us directly at <a href="mailto:Info@talented-solutions.co.uk">Info@talented-solutions.co.uk</a>.</p><p><a href="contact.html">&larr; Return to website</a></p></body></html>';
    }
}
exit;
