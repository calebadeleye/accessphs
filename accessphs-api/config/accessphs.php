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
];
