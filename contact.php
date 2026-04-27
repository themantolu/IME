<?php
header('Content-Type: application/json');

// Check if request is POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // Sanitize and validate inputs
    $fname = filter_var(trim($_POST["fname"]), FILTER_SANITIZE_STRING);
    $lname = filter_var(trim($_POST["lname"]), FILTER_SANITIZE_STRING);
    $email = filter_var(trim($_POST["email"]), FILTER_SANITIZE_EMAIL);
    $message = filter_var(trim($_POST["message"]), FILTER_SANITIZE_STRING);
    
    // Basic validation
    if (empty($fname) || empty($lname) || empty($email) || empty($message)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required.']);
        exit;
    }
    
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Invalid email format.']);
        exit;
    }
    
    // Email Logic configured as the mailer
    $to = "contact@impa-global.org"; // Replace with your receiving email address
    $subject = "New Contact Form Submission from $fname $lname";
    $body = "Name: $fname $lname\nEmail: $email\n\nMessage:\n$message";
    $headers = "From: $email";
    
    if(mail($to, $subject, $body, $headers)) {
        echo json_encode(['success' => true, 'message' => 'Thank you for contacting us!']);
    } else {
        // Fallback or error tracking
        echo json_encode(['success' => false, 'message' => 'Failed to send message. Please check server mail configurations.']);
    }
    
} else {
    // Not a POST request
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method Not Allowed']);
}
?>
