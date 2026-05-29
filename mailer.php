<?php

$EmailTo = "info@ime-inc.org";
$Subject = "New Message Received from IME website";

$errorMSG = "";
$name = $email = $message = $subjects = null;

header('Content-Type: application/json');

$requestTime = time();
$formTime = isset($_POST['form_time']) ? (int) $_POST['form_time'] : 0;
$honeypot = trim($_POST['hp_token'] ?? '');

if ($honeypot !== '') {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'Spam detected.'
    ]);
    exit;
}

if ($formTime === 0 || ($requestTime - $formTime) < 3) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'Submission too fast.'
    ]);
    exit;
}

// NAME
if(isset($_POST["name"])) {
    if (empty($_POST["name"])) {
    	$errorMSG .= "Name is required ";
    } else {
    	$name = $_POST["name"];
    }
}

// EMAIL
if(isset($_POST["email"])) {
    if (empty($_POST["email"])) {
	    $errorMSG .= "Email is required ";
    } else {
    	$email = $_POST["email"];
    }   
}

// subjects

if(isset($_POST["subjects"])) {
    if (empty($_POST["subjects"])) {
		$errorMSG .= "subjects is required ";
    } else {
    	$subjects = $_POST["subjects"];
    
    }
}

// MESSAGE

if(isset($_POST["message"])) {
    if (empty($_POST["message"])) {
		$errorMSG .= "Message is required ";
    } else {
		$message = $_POST["message"];
    }
}

// Prepare Email Body Text
$Body = null;

if($name) {
    $Body .= "<p><b>Name:</b> {$name}</p>";
}
if($email) {
    $Body .= "<p><b>Email:</b> {$email}</p>";
}
if($subjects) {
    $Body .= "<p><b>subjects:</b> {$subjects}</p>";
}
if($message) {
    $Body .= "<p><b>Message:</b> {$message}</p>";
}

// Send Email
$headers = 'MIME-Version: 1.0' . "\r\n";
$headers .= 'Content-type: text/html; charset=iso-8859-1' . "\r\n";
$headers .= 'From:  ' . $name . ' <' . $email .'>' . " \r\n" .
			'X-Mailer: PHP/' . phpversion();

if($name || $email || $subjects || $message ){
    $success = mail($EmailTo, $Subject, $Body, $headers);
} else {
	$success = false;
}


if ($success && $errorMSG == "") {
   echo json_encode([
        'status' => 'success',
        'message' => 'Thank you! We will be in touch soon.'
   ]);
} else {
	if($errorMSG == ""){
		http_response_code(500);
		echo json_encode([
		    'status' => 'error',
		    'message' => 'Something went wrong :('
		]);
	} else {
		http_response_code(422);
		echo json_encode([
		    'status' => 'error',
		    'message' => trim($errorMSG)
		]);
	}
}