<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\Marketing;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public website API: /api/marketing/*
|--------------------------------------------------------------------------
| Called server-side by the Next.js site (never directly from browsers), so responses
| follow accessphs-web/src/lib/types.ts exactly.
*/
Route::prefix('marketing')->group(function () {
    Route::middleware('throttle:content')->group(function () {
        Route::get('stats', [Marketing\ContentController::class, 'collection'])->defaults('collection', 'stats');
        Route::get('how-it-works', [Marketing\ContentController::class, 'collection'])->defaults('collection', 'how-it-works');
        Route::get('values', [Marketing\ContentController::class, 'collection'])->defaults('collection', 'values');
        Route::get('pillars', [Marketing\ContentController::class, 'collection'])->defaults('collection', 'pillars');
        Route::get('leadership', [Marketing\ContentController::class, 'collection'])->defaults('collection', 'leadership');
        Route::get('milestones', [Marketing\ContentController::class, 'collection'])->defaults('collection', 'milestones');
        Route::get('products', [Marketing\ContentController::class, 'products']);
        Route::get('products/categories', [Marketing\ContentController::class, 'categories']);
        Route::get('products/{slug}', [Marketing\ContentController::class, 'product']);
        Route::get('news', [Marketing\ContentController::class, 'news']);
        Route::get('news/{slug}', [Marketing\ContentController::class, 'article']);
        Route::get('testimonials', [Marketing\ContentController::class, 'testimonials']);
        Route::get('careers', [Marketing\ContentController::class, 'careers']);
        Route::get('resources', [Marketing\ContentController::class, 'resources']);
        Route::get('resources/{resource}/file', [Marketing\ResourceController::class, 'file'])->name('resources.file');
        Route::get('invoices/{invoice}/receipt', [Marketing\InvoiceController::class, 'receipt'])->name('invoices.receipt')->middleware('signed');
    });

    Route::middleware('throttle:forms')->group(function () {
        Route::post('leads', [Marketing\LeadController::class, 'store']);
        Route::post('conversations', [Marketing\ConversationController::class, 'store']);
        Route::post('testimonials', [Marketing\TestimonialController::class, 'store']);
        Route::post('careers/{slug}/apply', [Marketing\ApplicationController::class, 'store']);
        Route::post('resources/{slug}/download', [Marketing\ResourceController::class, 'requestDownload']);
        Route::get('unsubscribe/{token}', [Marketing\UnsubscribeController::class, 'show']);
        Route::post('unsubscribe/{token}', [Marketing\UnsubscribeController::class, 'unsubscribe']);
        Route::post('unsubscribe/{token}/resubscribe', [Marketing\UnsubscribeController::class, 'resubscribe']);
    });

    // Mail providers call this directly (RFC 8058 one-click unsubscribe).
    Route::post('unsubscribe/{token}/one-click', [Marketing\UnsubscribeController::class, 'oneClick'])->middleware('throttle:forms');

    Route::middleware('throttle:payments')->group(function () {
        Route::get('invoices/lookup', [Marketing\InvoiceController::class, 'lookup']);
        Route::post('invoices/email-links', [Marketing\InvoiceController::class, 'emailLinks']);
        Route::post('invoices/{id}/actions/pay', [Marketing\InvoiceController::class, 'pay']);
        Route::get('invoices/payment-status', [Marketing\InvoiceController::class, 'paymentStatus']);
    });
});

// Paystack calls this directly. Signature-checked; not rate limited.
Route::post('webhooks/paystack', Marketing\PaystackWebhookController::class);

/*
|--------------------------------------------------------------------------
| Admin back office API: /api/admin/*  (Bearer token)
|--------------------------------------------------------------------------
*/
Route::prefix('admin')->group(function () {
    Route::middleware('throttle:login')->group(function () {
        Route::post('auth/login', [Admin\AuthController::class, 'login']);
        Route::post('auth/forgot-password', [Admin\AuthController::class, 'forgotPassword']);
        Route::post('auth/reset-password', [Admin\AuthController::class, 'resetPassword']);
        Route::post('auth/accept-invite', [Admin\AuthController::class, 'resetPassword']);
    });
    Route::post('auth/two-factor-challenge', [Admin\TwoFactorController::class, 'challenge'])->middleware('throttle:two-factor');

    Route::middleware(['auth:sanctum', 'active', 'throttle:admin'])->group(function () {
        Route::post('auth/logout', [Admin\AuthController::class, 'logout']);
        Route::get('auth/me', [Admin\AuthController::class, 'me']);
        Route::put('auth/me', [Admin\AuthController::class, 'updateMe']);
        Route::post('auth/change-password', [Admin\AuthController::class, 'changePassword']);
        Route::post('auth/two-factor', [Admin\TwoFactorController::class, 'start']);
        Route::post('auth/two-factor/confirm', [Admin\TwoFactorController::class, 'confirm']);
        Route::post('auth/two-factor/recovery-codes', [Admin\TwoFactorController::class, 'regenerateRecoveryCodes']);
        Route::delete('auth/two-factor', [Admin\TwoFactorController::class, 'disable']);
    });

    // Everything else also requires two-factor to be set up when the user's role demands it.
    Route::middleware(['auth:sanctum', 'active', 'two-factor', 'throttle:admin'])->group(function () {
        Route::get('dashboard', Admin\DashboardController::class);
        Route::get('roles', [Admin\UserController::class, 'roleList']);

        Route::middleware('area:content')->group(function () {
            Route::get('collections/{collection}', [Admin\CollectionController::class, 'index']);
            Route::post('collections/{collection}', [Admin\CollectionController::class, 'store']);
            Route::put('collections/{collection}/order', [Admin\CollectionController::class, 'reorder']);
            Route::put('collections/{collection}/{id}', [Admin\CollectionController::class, 'update'])->whereNumber('id');
            Route::delete('collections/{collection}/{id}', [Admin\CollectionController::class, 'destroy'])->whereNumber('id');

            Route::apiResource('products', Admin\ProductController::class);
            Route::post('products/{id}/actions/unpublish', [Admin\ProductController::class, 'unpublish']);
            Route::apiResource('categories', Admin\ProductCategoryController::class);
            Route::apiResource('news', Admin\NewsController::class);
            Route::apiResource('resources', Admin\ResourceController::class);
            Route::get('resources/{id}/downloads', [Admin\ResourceController::class, 'downloads']);
            Route::post('resources/{id}/actions/unpublish', [Admin\ResourceController::class, 'unpublish']);

            Route::get('testimonials', [Admin\TestimonialController::class, 'index']);
            Route::post('testimonials/{testimonial}/actions/approve', [Admin\TestimonialController::class, 'approve']);
            Route::post('testimonials/{testimonial}/actions/reject', [Admin\TestimonialController::class, 'reject']);

            Route::post('uploads', [Admin\UploadController::class, 'store']);
        });

        Route::middleware('area:leads')->group(function () {
            Route::get('leads', [Admin\LeadController::class, 'index']);
            Route::post('leads', [Admin\LeadController::class, 'store']);
            Route::get('leads/{lead}', [Admin\LeadController::class, 'show']);
            Route::put('leads/{lead}', [Admin\LeadController::class, 'update']);
            Route::post('leads/{lead}/actions/assign-owner', [Admin\LeadController::class, 'assignOwner']);
            foreach (['contacted', 'qualified', 'adopted', 'closed'] as $status) {
                Route::post("leads/{lead}/actions/mark-{$status}", [Admin\LeadController::class, 'transition'])->defaults('status', $status);
            }
        });

        Route::middleware('area:conversations')->group(function () {
            Route::get('conversations', [Admin\ConversationController::class, 'index']);
            Route::get('conversations/{conversation}', [Admin\ConversationController::class, 'show']);
            Route::post('conversations/{conversation}/actions/reply', [Admin\ConversationController::class, 'reply']);
            Route::post('conversations/{conversation}/actions/close', [Admin\ConversationController::class, 'close']);
            Route::post('conversations/{conversation}/actions/assign', [Admin\ConversationController::class, 'assign']);
        });

        Route::middleware('area:campaigns')->group(function () {
            Route::get('contacts/stats', [Admin\ContactController::class, 'stats']);
            Route::post('contacts/import', [Admin\ContactController::class, 'import']);
            Route::get('contacts', [Admin\ContactController::class, 'index']);
            Route::post('contacts', [Admin\ContactController::class, 'store']);
            Route::put('contacts/{contact}', [Admin\ContactController::class, 'update']);
            Route::delete('contacts/{contact}', [Admin\ContactController::class, 'destroy']);
            Route::post('contacts/{contact}/actions/unsubscribe', [Admin\ContactController::class, 'unsubscribe']);
            Route::apiResource('contact-lists', Admin\ContactListController::class)->except('show');
            Route::apiResource('email-templates', Admin\EmailTemplateController::class);

            Route::post('campaigns/audience-count', [Admin\CampaignController::class, 'audienceCount']);
            Route::apiResource('campaigns', Admin\CampaignController::class);
            Route::get('campaigns/{campaign}/preview', [Admin\CampaignController::class, 'preview']);
            Route::get('campaigns/{campaign}/recipients', [Admin\CampaignController::class, 'recipients']);
            Route::post('campaigns/{campaign}/actions/send-test', [Admin\CampaignController::class, 'sendTest'])->middleware('throttle:6,1');
            Route::post('campaigns/{campaign}/actions/schedule', [Admin\CampaignController::class, 'schedule']);
            Route::post('campaigns/{campaign}/actions/cancel', [Admin\CampaignController::class, 'cancel']);
            Route::post('campaigns/{campaign}/actions/duplicate', [Admin\CampaignController::class, 'duplicate']);
        });

        Route::middleware('area:hiring')->group(function () {
            Route::apiResource('careers', Admin\CareerController::class)->except('destroy');
            Route::post('careers/{id}/actions/close', [Admin\CareerController::class, 'close']);
            Route::get('applications', [Admin\ApplicationController::class, 'index']);
            Route::get('applications/{application}', [Admin\ApplicationController::class, 'show']);
            Route::get('applications/{application}/cv', [Admin\ApplicationController::class, 'cv']);
            Route::post('applications/{application}/actions/advance-stage', [Admin\ApplicationController::class, 'advanceStage']);
            Route::post('applications/{application}/actions/schedule-interview', [Admin\ApplicationController::class, 'scheduleInterview']);
            Route::post('applications/{application}/actions/reject', [Admin\ApplicationController::class, 'reject']);
        });

        Route::middleware('area:billing')->group(function () {
            Route::apiResource('clients', Admin\ClientController::class)->except('destroy');
            Route::get('invoices/stats', [Admin\InvoiceController::class, 'stats']);
            Route::apiResource('invoices', Admin\InvoiceController::class)->except('destroy');
            Route::post('invoices/{invoice}/actions/send', [Admin\InvoiceController::class, 'send']);
            Route::post('invoices/{invoice}/actions/send-reminder', [Admin\InvoiceController::class, 'sendReminder']);
            Route::post('invoices/{invoice}/actions/mark-paid', [Admin\InvoiceController::class, 'markPaid']);
            Route::post('invoices/{invoice}/actions/void', [Admin\InvoiceController::class, 'void']);
            Route::get('payments', [Admin\PaymentController::class, 'index']);
            Route::post('payments/{payment}/actions/re-reconcile', [Admin\PaymentController::class, 'reReconcile']);
        });

        Route::middleware('area:users')->group(function () {
            Route::get('users/stats', [Admin\UserController::class, 'stats']);
            Route::get('users', [Admin\UserController::class, 'index']);
            Route::post('users', [Admin\UserController::class, 'store']);
            Route::put('users/{user}', [Admin\UserController::class, 'update']);
            Route::post('users/{user}/actions/change-role', [Admin\UserController::class, 'changeRole']);
            Route::post('users/{user}/actions/suspend', [Admin\UserController::class, 'suspend']);
            Route::post('users/{user}/actions/reinstate', [Admin\UserController::class, 'reinstate']);
            Route::post('users/{user}/actions/reset-password', [Admin\UserController::class, 'resetPassword']);
            Route::post('users/{user}/actions/reset-two-factor', [Admin\UserController::class, 'resetTwoFactor']);
        });

        Route::get('audit-logs', [Admin\AuditLogController::class, 'index'])->middleware('area:audit');
    });
});
