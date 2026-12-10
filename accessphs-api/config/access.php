<?php

/*
 * Admin roles and the back-office areas each may manage.
 * Areas: content, leads, conversations, campaigns, hiring, billing, users, audit.
 */
return [
    'roles' => [
        'admin' => ['label' => 'Administrator', 'areas' => ['*']],
        'marketing' => ['label' => 'Marketing', 'areas' => ['content', 'leads', 'conversations', 'campaigns']],
        'sales' => ['label' => 'Sales', 'areas' => ['leads', 'conversations']],
        'hr' => ['label' => 'People & hiring', 'areas' => ['hiring']],
        'finance' => ['label' => 'Finance', 'areas' => ['billing']],
    ],

    /*
     * Roles that must turn on two-factor sign-in (authenticator app) before they can use the back
     * office. Comma-separated role keys, or * for everyone. Admin and finance handle the team and money.
     */
    'two_factor_required' => array_values(array_filter(array_map('trim', explode(',', (string) env('TWO_FACTOR_REQUIRED_ROLES', 'admin,finance'))))),
];
