<?php
header('Content-Type: application/json');

// Check if request is POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // Recipient email requested by the user
    $to = "tolusuptol@gmail.com";
    
    // Gathers all fields submitted dynamically
    $subject = "New Form Submission";
    $body = "You have received a new form submission from the website:\n\n";
    $senderEmail = "no-reply@ime-inc.org";
    
    foreach ($_POST as $key => $value) {
        if (is_array($value)) {
            $valueStr = implode(", ", $value);
        } else {
            $valueStr = trim($value);
        }
        
        // Skip empty fields
        if ($valueStr === '') {
            continue;
        }
        
        // Clean key names for presentation (e.g. 't-fname' -> 'T Fname')
        $cleanKey = ucwords(str_replace(['-', '_'], ' ', $key));
        $body .= "$cleanKey: $valueStr\n";
        
        // If there's an email field, extract it to set as reply-to
        if (stripos($key, 'email') !== false && filter_var($valueStr, FILTER_VALIDATE_EMAIL)) {
            $senderEmail = $valueStr;
        }
        
        // Customize subject if name is present
        if (stripos($key, 'name') !== false || stripos($key, 'fname') !== false) {
            $subject = "New Form Submission from " . trim($valueStr);
        }
    }
    
    // Additional email headers
    $headers = "From: $senderEmail\r\n";
    $headers .= "Reply-To: $senderEmail\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion();
    
    if (mail($to, $subject, $body, $headers)) {
        echo json_encode(['success' => true, 'message' => 'Thank you! Your submission has been sent successfully.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to send message. Please check server mail configurations.']);
    }
    
} else {
    // Not a POST request
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method Not Allowed']);
}
?>
