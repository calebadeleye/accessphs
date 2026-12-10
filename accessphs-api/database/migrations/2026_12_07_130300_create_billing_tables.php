<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Access PHS billing its client facilities (unrelated to EMR patient billing).
 * Money is stored in minor units (kobo) to avoid floating-point errors.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('billing_email');
            $table->string('contact_name')->nullable();
            $table->string('phone')->nullable();
            $table->string('address')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('invoices', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->string('reference')->unique();
            $table->foreignId('client_id')->constrained()->restrictOnDelete();
            $table->string('description');
            $table->string('currency', 3)->default('NGN');
            $table->unsignedBigInteger('amount_minor');
            $table->unsignedBigInteger('amount_paid_minor')->default(0);
            $table->string('status')->default('draft')->index(); // draft | open | paid | void
            $table->date('issued_at');
            $table->date('due_at');
            $table->date('pay_by')->nullable(); // end of the online payment window; null = no limit
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('last_reminded_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('voided_at')->nullable();
            $table->string('void_reason')->nullable();
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('invoice_id')->constrained()->restrictOnDelete();
            $table->string('provider')->default('paystack'); // paystack | manual
            $table->string('reference')->unique(); // our transaction reference, sent to Paystack
            $table->string('status')->default('pending')->index(); // pending | success | failed | abandoned
            $table->unsignedBigInteger('amount_minor');
            $table->string('currency', 3);
            $table->string('payer_email');
            $table->string('channel')->nullable();
            $table->string('gateway_response')->nullable();
            $table->string('authorization_url')->nullable();
            $table->json('raw')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action')->index();
            $table->string('subject_type')->nullable();
            $table->string('subject_id')->nullable();
            $table->json('context')->nullable();
            $table->string('ip', 45)->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
            $table->index(['subject_type', 'subject_id']);
        });
    }

    public function down(): void
    {
        foreach (['audit_logs', 'payments', 'invoices', 'clients'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
