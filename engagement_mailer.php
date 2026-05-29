<?php
header('Content-Type: application/json');

$EmailTo = "info@ime-inc.org";
$Subject = "New Engagement Inquiry from website";

$response = [
    'status' => 'error',
    'message' => 'Unknown error occurred.'
];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    $response['message'] = 'Invalid request method.';
    echo json_encode($response);
    exit;
}

$requestTime = time();
$formTime = isset($_POST['form_time']) ? (int) $_POST['form_time'] : 0;
$honeypot = trim($_POST['hp_token'] ?? '');

if ($honeypot !== '') {
    http_response_code(400);
    $response['message'] = 'Spam detected.';
    echo json_encode($response);
    exit;
}

if ($formTime === 0 || ($requestTime - $formTime) < 3) {
    http_response_code(400);
    $response['message'] = 'Submission too fast.';
    echo json_encode($response);
    exit;
}

$fullName = trim($_POST['fullName'] ?? '');
$email = trim($_POST['email'] ?? '');
$organization = trim($_POST['organization'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$engagementType = trim($_POST['engagementType'] ?? '');
$message = trim($_POST['message'] ?? '');
$timeline = trim($_POST['timeline'] ?? '');
$programsRaw = $_POST['programs'] ?? [];

$errors = [];

if ($fullName === '') {
    $errors[] = 'Full name is required.';
}

if ($email === '') {
    $errors[] = 'Email address is required.';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Please provide a valid email address.';
}

if ($engagementType === '') {
    $errors[] = "Please select what you're interested in.";
}

if ($message === '') {
    $errors[] = 'Message is required.';
}

if (!empty($errors)) {
    http_response_code(422);
    $response['message'] = implode(' ', $errors);
    echo json_encode($response);
    exit;
}

$programs = [];
if (is_array($programsRaw)) {
    foreach ($programsRaw as $program) {
        $cleanProgram = trim($program);
        if ($cleanProgram !== '') {
            $programs[] = $cleanProgram;
        }
    }
}

$Body = "<h2>New Engagement Inquiry</h2>";
$Body .= "<p><strong>Name:</strong> " . htmlspecialchars($fullName) . "</p>";
$Body .= "<p><strong>Email:</strong> " . htmlspecialchars($email) . "</p>";

if ($organization !== '') {
    $Body .= "<p><strong>Organization:</strong> " . htmlspecialchars($organization) . "</p>";
}

if ($phone !== '') {
    $Body .= "<p><strong>Phone:</strong> " . htmlspecialchars($phone) . "</p>";
}

$Body .= "<p><strong>Engagement Type:</strong> " . htmlspecialchars($engagementType) . "</p>";

if (!empty($programs)) {
    $Body .= "<p><strong>Programs of Interest:</strong> " . htmlspecialchars(implode(', ', $programs)) . "</p>";
}

if ($timeline !== '') {
    $Body .= "<p><strong>Timeline:</strong> " . htmlspecialchars($timeline) . "</p>";
}

$Body .= "<p><strong>Message:</strong><br>" . nl2br(htmlspecialchars($message)) . "</p>";

$headers = [];
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-type: text/html; charset=UTF-8';
$headers[] = 'From: ' . ($fullName !== '' ? $fullName : 'IME Website') . ' <' . $email . '>';
$headers[] = 'Reply-To: ' . $email;
$headers[] = 'X-Mailer: PHP/' . phpversion();

$success = mail($EmailTo, $Subject, $Body, implode("\r\n", $headers));

if ($success) {
    $response['status'] = 'success';
    $response['message'] = 'Message sent successfully.';
    echo json_encode($response);
    exit;
}

http_response_code(500);
$response['message'] = 'Failed to send message. Please try again later.';
echo json_encode($response);
