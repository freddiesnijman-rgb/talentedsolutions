<?php
/**
 * Talented Solutions — Contact Form Handler
 * Destination: Info@talented-solutions.co.uk
 */

// Error handling configuration
error_reporting(0);
ini_set('display_errors', '0');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    $is_ajax = (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest') ||
               (strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false);
    if ($is_ajax) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => false, 'message' => 'Method Not Allowed']);
    } else {
        header('Location: contact.html');
    }
    exit;
}

// 1. Anti-spam honeypot detection
if (!empty($_POST['_gotcha']) || !empty($_POST['website'])) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => true, 'message' => 'Thank you for your enquiry.']);
    exit;
}

// 2. Sanitize & extract inputs
$name    = isset($_POST['name']) ? trim(strip_tags($_POST['name'])) : '';
$company = isset($_POST['company']) ? trim(strip_tags($_POST['company'])) : '';
$email   = isset($_POST['email']) ? trim(filter_var($_POST['email'], FILTER_SANITIZE_EMAIL)) : '';
$message = isset($_POST['message']) ? trim(strip_tags($_POST['message'])) : '';

$is_ajax = (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest') || 
           (strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false) ||
           (isset($_POST['ajax']) && $_POST['ajax'] === 'true');

// 3. Validation
$errors = [];

if (empty($name)) {
    $errors[] = 'Full name is required.';
}

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'A valid email address is required.';
}

// Prevent header injection
if (preg_match("/[
]/", $name) || preg_match("/[
]/", $email)) {
    $errors[] = 'Invalid character sequences detected.';
}

if (empty($message)) {
    $errors[] = 'Message is required.';
}

if (!empty($errors)) {
    http_response_code(400);
    if ($is_ajax) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => false, 'message' => implode(' ', $errors)]);
    } else {
        echo '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Error</title></head><body style="font-family:sans-serif;padding:30px;">';
        echo '<h3>Form Submission Error</h3><ul>';
        foreach ($errors as $err) {
            echo '<li>' . htmlspecialchars($err) . '</li>';
        }
        echo '</ul><p><a href="contact.html">&larr; Return to contact form</a></p></body></html>';
    }
    exit;
}

// 4. Target recipient
$to_email = 'Info@talented-solutions.co.uk';
$subject  = 'New Contact Form Submission from ' . $name . (!empty($company) ? ' (' . $company . ')' : '');

// 5. HTML Email Template
$date_sent = date('d M Y, H:i (T)');

$body_html = '<!DOCTYPE html>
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
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #14144A; font-weight: 600;">' . htmlspecialchars($name) . '</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #565670; font-weight: bold;">Company:</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #2E2E36;">' . (!empty($company) ? htmlspecialchars($company) : '<em style="color:#9F9FAC;">Not provided</em>') . '</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #565670; font-weight: bold;">Email:</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3;"><a href="mailto:' . htmlspecialchars($email) . '" style="color: #0E8C8C; text-decoration: none; font-weight: 600;">' . htmlspecialchars($email) . '</a></td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #565670; font-weight: bold;">Submitted:</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #F0F0F3; color: #565670;">' . $date_sent . '</td>
        </tr>
      </table>

      <div style="background-color: #F2F4F5; border-left: 4px solid #0E8C8C; border-radius: 8px; padding: 18px 20px;">
        <h4 style="margin: 0 0 8px; color: #14144A; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Message / How Can We Help:</h4>
        <p style="margin: 0; line-height: 1.65; font-size: 14.5px; color: #2E2E36; white-space: pre-wrap;">' . htmlspecialchars($message) . '</p>
      </div>
    </div>
    <div style="background-color: #FAFBFB; padding: 16px 30px; font-size: 12px; color: #8A8A96; border-top: 1px solid #EAEAEE; text-align: center;">
      This enquiry was submitted via the contact form on <a href="https://www.talented-solutions.co.uk" style="color: #0E8C8C; text-decoration: none;">talented-solutions.co.uk</a>
    </div>
  </div>
</body>
</html>';

// 6. Headers
$headers = [];
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-Type: text/html; charset=UTF-8';
$headers[] = 'From: Talented Solutions Website <no-reply@talented-solutions.co.uk>';
$headers[] = 'Reply-To: ' . $name . ' <' . $email . '>';
$headers[] = 'X-Mailer: PHP/' . phpversion();

// 7. Dispatch email
$mail_sent = @mail($to_email, $subject, $body_html, implode("
", $headers));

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
