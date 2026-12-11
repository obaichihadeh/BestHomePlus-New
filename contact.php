<?php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer/src/PHPMailer.php';
require 'PHPMailer/src/SMTP.php';
require 'PHPMailer/src/Exception.php';

$mail = new PHPMailer(true); // Passing `true` Enables Exceptions

try {
  // Server settings: the company mailbox on the website's own mail server.
  // The password lives only on the server, in mail-config.php (never on GitHub).
  $config = is_file(__DIR__ . '/mail-config.php') ? require __DIR__ . '/mail-config.php' : array();
  $mailbox = 'info@besthomeplus.net';
  $mail->isSMTP();
  $mail->CharSet = 'UTF-8'; // Arabic names and messages arrive correctly
  $mail->Host = $config['host'] ?? 'mail.besthomeplus.net';
  $mail->SMTPAuth = true;
  $mail->Username = $mailbox;
  $mail->Password = $config['password'] ?? '';
  $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS; // SSL on port 465
  $mail->Port = (int)($config['port'] ?? 465);

  // Get Form Data For The Meeting Form
  // Clean the form data so nothing typed in the form can run as code in the email
  $clean = function ($v) { return htmlspecialchars(trim((string)$v), ENT_QUOTES, 'UTF-8'); };
  $name = $clean($_POST['name'] ?? '');
  $email = $clean($_POST['email'] ?? '');
  $subject = "BestHomePlus - " . str_replace(array("\r", "\n"), ' ', $clean($_POST['subject'] ?? ''));
  $message = nl2br($clean($_POST['message'] ?? ''));

  //Recipients
  // Sent from the company mailbox, showing the visitor's name, to the company inbox
  $fromName = str_replace(array("\r", "\n"), ' ', trim((string)($_POST['name'] ?? '')));
  $mail->setFrom($mailbox, $fromName !== '' ? $fromName . ' (website)' : 'BestHomePlus website');
  $mail->addAddress($mailbox);
  // Pressing Reply in the inbox answers the visitor directly
  if (filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL)) {
    $mail->addReplyTo($_POST['email'], $name);
  }

  // Content
  $mail->isHTML(true); // Set Email Format To HTML
  $mail->Subject = $subject;

  // Styling for the email content
  $email_content = '<div style="font-family: Arial, sans-serif; background-color: #f9f9f9; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); padding: 20px;">';
  $email_content .= '<h2 style="color: #333; border-bottom: 2px solid #ddd; padding-bottom: 10px;">Message Details</h2>';
  $email_content .= '<ul style="list-style-type: none; padding: 0;">';
  $email_content .= "<li style='margin-bottom: 10px;'><strong>Name:</strong> $name</li>";
  $email_content .= "<li style='margin-bottom: 10px;'><strong>Email:</strong> $email</li>";
  $email_content .= "<li style='margin-bottom: 10px;'><strong>Subject:</strong> $subject</li>";
  $email_content .= "<li style='margin-bottom: 10px;'><strong>Message:</strong> $message</li>";

  $email_content .= '</ul>';
  $email_content .= '</div>';

  $mail->Body = $email_content;

  // Attempt To Send Email
  $mail->send();
  echo "<script>
    alert('Your Message Has Been Successfully Sent.');
    window.location.replace('Home');</script>";
} catch (Exception $e) {
  echo "<script>    alert('Sorry, There Was an Error While Sending Your Message. Please Try Again Later.');
  window.location.replace('Home');</script>";
}
