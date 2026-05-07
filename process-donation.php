<?php
/**
 * process-donation.php
 * Handles the form submission from donate.html and creates a Stripe Checkout Session.
 * 
 * IMPORTANT: You must install the Stripe PHP SDK via Composer for this to work:
 * Run `composer require stripe/stripe-php` in your server/project directory.
 */

// 1. Include Stripe PHP SDK (Make sure the path to autoload.php is correct for your setup)
// require_once('vendor/autoload.php'); 

// 2. Set your Stripe Secret Key (Replace with your actual secret key, usually starts with sk_live_... or sk_test_...)
$stripeSecretKey = 'sk_test_PLACEHOLDER_KEY';

// Comment out the next two lines when deploying if you have uncommented require_once('vendor/autoload.php')
// This is just a fallback to prevent immediate 500 errors if the library isn't installed yet, but it won't work without it.
if (!class_exists('\Stripe\Stripe')) {
    die("Stripe PHP Library not found. Please install via composer: `composer require stripe/stripe-php` and uncomment the require_once('vendor/autoload.php') line.");
}

\Stripe\Stripe::setApiKey($stripeSecretKey);

// 3. Collect Data from POST Request
$amount_dollars = isset($_POST['amount']) ? (float)$_POST['amount'] : 0;
$frequency = isset($_POST['frequency']) ? $_POST['frequency'] : 'one-time'; // one-time, monthly, annually
$currency = isset($_POST['currency']) ? strtolower($_POST['currency']) : 'usd';

// Validate amount
if ($amount_dollars <= 0) {
    die("Invalid donation amount.");
}

// Convert amount to the smallest currency unit (e.g., cents for USD)
// Note: Some currencies like JPY are zero-decimal, but standard ones (USD, EUR, GBP, ZAR, NGN, KES) have 2 decimals.
$amount_cents = intval($amount_dollars * 100);

// 4. Build the Stripe Price Data
$price_data = [
    'currency' => $currency,
    'unit_amount' => $amount_cents,
    'product_data' => [
        'name' => 'IME ' . ucfirst($frequency) . ' Donation',
        'description' => 'Thank you for your generous contribution to International Medical Exchange.',
    ],
];

// If it's a recurring donation, add the recurring object
if ($frequency === 'monthly') {
    $price_data['recurring'] = [
        'interval' => 'month',
    ];
} elseif ($frequency === 'annually') {
    $price_data['recurring'] = [
        'interval' => 'year',
    ];
}

$mode = ($frequency === 'one-time') ? 'payment' : 'subscription';

// 5. Create the Checkout Session
try {
    $domain_url = 'http://' . $_SERVER['HTTP_HOST'] . dirname($_SERVER['REQUEST_URI']);
    // Ensure trailing slash logic if needed, but dirname usually returns something without trailing slash if not root
    if (substr($domain_url, -1) !== '/') {
        $domain_url .= '/';
    }

    $checkout_session = \Stripe\Checkout\Session::create([
        'payment_method_types' => ['card'],
        'line_items' => [[
            'price_data' => $price_data,
            'quantity' => 1,
        ]],
        'mode' => $mode,
        // Require billing address to collect customer email and name automatically
        'billing_address_collection' => 'required',
        // Redirect URLs
        'success_url' => $domain_url . 'donation-success.php?session_id={CHECKOUT_SESSION_ID}',
        'cancel_url' => $domain_url . 'donation-cancel.html',
    ]);

    // 6. Redirect to Stripe Checkout
    header("HTTP/1.1 303 See Other");
    header("Location: " . $checkout_session->url);
    exit;

} catch (Exception $e) {
    die("Error creating Stripe Checkout Session: " . $e->getMessage());
}
?>
