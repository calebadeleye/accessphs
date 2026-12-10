<?php

return [
    // Public website (Next.js). Used for links in emails and on-demand cache revalidation.
    'site_url' => rtrim(env('SITE_URL', 'http://localhost:3100'), '/'),
    'revalidate_secret' => env('SITE_REVALIDATE_SECRET'),

    // Admin back office URL, for invite and password links.
    'admin_url' => rtrim(env('ADMIN_URL', 'http://localhost:3200'), '/'),

    // Team inboxes that receive alerts.
    'inboxes' => [
        'sales' => env('INBOX_SALES', 'sales@accessphs.com'),
        'support' => env('INBOX_SUPPORT', 'support@accessphs.com'),
        'hr' => env('INBOX_HR', 'careers@accessphs.com'),
        'marketing' => env('INBOX_MARKETING', 'marketing@accessphs.com'),
        'billing' => env('INBOX_BILLING', 'billing@accessphs.com'),
    ],

    // Days after the due date an invoice can still be paid online (null = no limit).
    'invoice_pay_window_days' => env('INVOICE_PAY_WINDOW_DAYS', 30),

    // How long emailed gated-resource links stay valid.
    'resource_link_hours' => 72,

    'cv_max_kb' => 5120,

    // Email marketing. Campaigns are sent from this address; replies go to the marketing inbox.
    'campaigns' => [
        'from_address' => env('CAMPAIGN_FROM_ADDRESS', env('MAIL_FROM_ADDRESS')),
        'from_name' => env('CAMPAIGN_FROM_NAME', 'Access PHS'),
        // Postal address in every campaign footer (required by anti-spam rules such as CAN-SPAM).
        'postal_address' => env('COMPANY_POSTAL_ADDRESS', 'Access Providence Healthcare Systems, Victoria Island, Lagos, Nigeria'),
        // Sending pace, so a large list doesn't trip the mail provider's limits.
        'per_minute' => (int) env('CAMPAIGN_SEND_PER_MINUTE', 120),
        'test_recipients_max' => 5,
    ],
];
