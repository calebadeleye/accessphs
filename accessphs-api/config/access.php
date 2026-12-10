<?php

/*
 * Admin roles and the back-office areas each may manage.
 * Areas: content, leads, conversations, hiring, billing, users, audit.
 */
return [
    'roles' => [
        'admin' => ['label' => 'Administrator', 'areas' => ['*']],
        'marketing' => ['label' => 'Marketing', 'areas' => ['content', 'leads', 'conversations']],
        'sales' => ['label' => 'Sales', 'areas' => ['leads', 'conversations']],
        'hr' => ['label' => 'People & hiring', 'areas' => ['hiring']],
        'finance' => ['label' => 'Finance', 'areas' => ['billing']],
    ],
];
