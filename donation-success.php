<?php
/**
 * donation-success.php
 * Handles the successful return from Stripe Checkout, sends a thank you email, 
 * and displays a success message to the donor.
 */

// 1. Include Stripe PHP SDK (Make sure the path to autoload.php is correct for your setup)
// require_once('vendor/autoload.php'); 

$stripeSecretKey = 'sk_test_PLACEHOLDER_KEY';
$adminEmail = 'info@ime-inc.org'; // The "From" email and notification email

$donorEmail = '';
$donorName = '';
$amountTotal = 0;
$currency = '';

// Check if Stripe library is loaded before attempting to use it
if (class_exists('\Stripe\Stripe') && isset($_GET['session_id'])) {
    \Stripe\Stripe::setApiKey($stripeSecretKey);
    
    try {
        $session = \Stripe\Checkout\Session::retrieve($_GET['session_id']);
        
        // Get donor details
        if (isset($session->customer_details)) {
            $donorEmail = $session->customer_details->email;
            $donorName = $session->customer_details->name;
        }
        
        $amountTotal = $session->amount_total / 100; // Convert cents back to main unit
        $currency = strtoupper($session->currency);
        
        // Send Thank You Email to Donor
        if ($donorEmail) {
            $to = $donorEmail;
            $subject = "Thank you for your donation to IME!";
            $message = "Dear " . ($donorName ?: "Supporter") . ",\n\n";
            $message .= "Thank you so much for your generous donation of $amountTotal $currency to the International Medical Exchange (IME).\n\n";
            $message .= "Your contribution will enable us to expand access to quality healthcare and strengthen medical training in underserved communities. Every dollar makes a difference, and we are deeply grateful for your support.\n\n";
            $message .= "This email serves as your receipt. For any questions, please contact us at $adminEmail.\n\n";
            $message .= "Sincerely,\nThe IME Team\nhttps://ime-inc.org";
            
            $headers = "From: International Medical Exchange <$adminEmail>\r\n";
            $headers .= "Reply-To: $adminEmail\r\n";
            
            // mail() might fail on local environments or without proper SMTP configuration
            @mail($to, $subject, $message, $headers);
            
            // Optional: Send notification to admin
            $adminSubject = "New Donation Received!";
            $adminMessage = "A new donation of $amountTotal $currency was just made by " . ($donorName ?: "Someone") . " ($donorEmail).";
            @mail($adminEmail, $adminSubject, $adminMessage, $headers);
        }
        
    } catch (Exception $e) {
        // If there's an error retrieving the session (e.g., invalid session_id), 
        // we can log it or ignore, the UI will still say "Thank you".
        $error = $e->getMessage();
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Donation Successful - International Medical Exchange</title>
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>
    <link rel="stylesheet" href="style.css">
    <style>
        .success-section {
            padding: 8rem 0;
            text-align: center;
            background-color: #f9fafb;
            min-height: 60vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .success-card {
            background: white;
            padding: 4rem 2rem;
            border-radius: 1rem;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
            max-width: 600px;
            width: 100%;
            margin: 0 auto;
        }
        .success-icon {
            width: 80px;
            height: 80px;
            background-color: #d1fae5;
            color: #059669;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1.5rem;
        }
        .success-icon i {
            width: 40px;
            height: 40px;
        }
        .success-card h1 {
            color: var(--primary-navy, #001f54);
            margin-bottom: 1rem;
        }
        .success-card p {
            color: var(--text-main, #4b5563);
            margin-bottom: 2rem;
            line-height: 1.6;
        }
    </style>
</head>
<body>
    <!-- Navbar (Simplified for success page) -->
    <nav class="navbar scrolled" style="background: white;">
        <div class="container nav-container">
            <a href="index.html" class="logo">
                <img src="image/Home/IME_logo_web_header.png" alt="IME Logo" class="logo-img">
            </a>
            <div class="nav-links">
                <a href="index.html">Home</a>
                <a href="donate.html" class="btn btn-yellow" style="color:var(--primary-navy)">Back to Donate</a>
            </div>
        </div>
    </nav>

    <section class="success-section">
        <div class="container">
            <div class="success-card">
                <div class="success-icon"><i data-lucide="check-circle"></i></div>
                <h1>Thank You!</h1>
                <?php if ($donorName && $amountTotal): ?>
                    <p>Dear <?php echo htmlspecialchars($donorName); ?>, thank you so much for your generous donation of <strong><?php echo $amountTotal . ' ' . $currency; ?></strong>.</p>
                <?php else: ?>
                    <p>Thank you so much for your generous donation.</p>
                <?php endif; ?>
                <p>Your contribution helps us expand access to quality healthcare and strengthen medical training across underserved communities. A receipt has been sent to your email address.</p>
                <a href="index.html" class="btn btn-yellow">Return to Homepage <span class="circle-icon-blue"><i data-lucide="chevron-right"></i></span></a>
            </div>
        </div>
    </section>

    <!-- Footer (Simplified) -->
    <footer class="footer" style="padding-top: 3rem;">
        <div class="container center text-white">
            <p>Copyright &copy; 2026 International Medical Exchange, Inc. All rights reserved.</p>
        </div>
    </footer>

    <script>lucide.createIcons();</script>
</body>
</html>
