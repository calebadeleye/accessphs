<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PaymentsTest extends TestCase
{
    use RefreshDatabase;

    private Invoice $invoice;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        config(['services.paystack.secret_key' => 'sk_test_x', 'accessphs.site_url' => 'https://accessphs.test']);
        $client = Client::create(['name' => 'Grace Hospital', 'billing_email' => 'billing@grace.test']);
        $this->invoice = Invoice::create([
            'reference' => 'INV-2026-0001-ABCD', 'client_id' => $client->id, 'description' => 'EMR Q1', 'currency' => 'NGN',
            'amount_minor' => 185000000, 'status' => 'open', 'issued_at' => today(), 'due_at' => today()->addDays(30), 'pay_by' => today()->addDays(60),
        ]);
    }

    private function fakePaystack(array $verify): void
    {
        Http::fake([
            'api.paystack.co/transaction/initialize' => Http::response(['status' => true, 'data' => ['authorization_url' => 'https://checkout.paystack.com/abc', 'access_code' => 'abc', 'reference' => 'r']]),
            'api.paystack.co/transaction/verify/*' => Http::response(['status' => true, 'data' => $verify]),
        ]);
    }

    private function startPayment(): string
    {
        return $this->postJson("/api/marketing/invoices/{$this->invoice->id}/actions/pay", ['email' => 'payer@grace.test', 'callbackUrl' => 'https://accessphs.test/make-payment/callback'])
            ->assertOk()->assertJsonPath('data.authorizationUrl', 'https://checkout.paystack.com/abc')->json('data.reference');
    }

    public function test_lookup_requires_matching_email_when_given(): void
    {
        $this->getJson('/api/marketing/invoices/lookup?reference=inv-2026-0001-abcd')->assertOk()
            ->assertJsonPath('data.status', 'open')->assertJsonPath('data.amountDue', 1850000)->assertJsonPath('data.clientName', 'Grace Hospital');
        $this->getJson('/api/marketing/invoices/lookup?reference=INV-2026-0001-ABCD&email=billing@grace.test')->assertOk();
        $this->getJson('/api/marketing/invoices/lookup?reference=INV-2026-0001-ABCD&email=other@x.test')->assertNotFound();
        $this->getJson('/api/marketing/invoices/lookup?reference=NOPE-1')->assertNotFound();
    }

    public function test_past_payment_window_reads_as_expired_and_cannot_be_paid(): void
    {
        $this->invoice->update(['pay_by' => today()->subDay()]);
        $this->getJson('/api/marketing/invoices/lookup?reference=INV-2026-0001-ABCD')->assertJsonPath('data.status', 'expired');
        $this->postJson("/api/marketing/invoices/{$this->invoice->id}/actions/pay", ['email' => 'p@x.test', 'callbackUrl' => 'https://accessphs.test/make-payment/callback'])->assertStatus(422);
    }

    public function test_callback_must_point_to_our_site(): void
    {
        $this->postJson("/api/marketing/invoices/{$this->invoice->id}/actions/pay", ['email' => 'p@x.test', 'callbackUrl' => 'https://evil.test/steal'])->assertStatus(422);
    }

    public function test_successful_payment_marks_invoice_paid_exactly_once(): void
    {
        $this->fakePaystack(['status' => 'success', 'amount' => 185000000, 'currency' => 'NGN', 'channel' => 'card', 'paid_at' => now()->toIso8601String()]);
        $ref = $this->startPayment();

        $this->getJson("/api/marketing/invoices/payment-status?reference={$ref}&trxref={$ref}")->assertOk()
            ->assertJsonPath('data.status', 'success')->assertJsonPath('data.amountPaid', 1850000)->assertJsonPath('data.invoice.status', 'paid');
        // Calling again (refresh, webhook) changes nothing.
        $this->getJson("/api/marketing/invoices/payment-status?reference={$ref}")->assertJsonPath('data.status', 'success');

        $this->invoice->refresh();
        $this->assertSame('paid', $this->invoice->status);
        $this->assertSame(185000000, $this->invoice->amount_paid_minor);
        $this->assertNotNull($this->invoice->toPublic()['receiptUrl']);
        $this->get($this->invoice->toPublic()['receiptUrl'])->assertOk()->assertSee('INV-2026-0001-ABCD');

        $this->postJson("/api/marketing/invoices/{$this->invoice->id}/actions/pay", ['email' => 'p@x.test', 'callbackUrl' => 'https://accessphs.test/make-payment/callback'])->assertStatus(409);
    }

    public function test_amount_mismatch_never_marks_paid(): void
    {
        $this->fakePaystack(['status' => 'success', 'amount' => 100, 'currency' => 'NGN']);
        $ref = $this->startPayment();
        $this->getJson("/api/marketing/invoices/payment-status?reference={$ref}")->assertJsonPath('data.status', 'failed');
        $this->assertSame('open', $this->invoice->refresh()->status);
    }

    public function test_webhook_checks_signature_and_reverifies(): void
    {
        $this->fakePaystack(['status' => 'success', 'amount' => 185000000, 'currency' => 'NGN', 'channel' => 'bank_transfer']);
        $ref = $this->startPayment();
        $body = json_encode(['event' => 'charge.success', 'data' => ['reference' => $ref, 'amount' => 185000000]]);

        $this->call('POST', '/api/webhooks/paystack', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_PAYSTACK_SIGNATURE' => 'bad'], $body)->assertStatus(401);
        $this->assertSame('open', $this->invoice->refresh()->status);

        $sig = hash_hmac('sha512', $body, 'sk_test_x');
        $this->call('POST', '/api/webhooks/paystack', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_PAYSTACK_SIGNATURE' => $sig], $body)->assertOk();
        $this->assertSame('paid', $this->invoice->refresh()->status);
        $this->assertSame('bank_transfer', Payment::where('reference', $ref)->value('channel'));
        Http::assertSent(fn ($r) => str_contains($r->url(), '/transaction/verify/'.$ref));
    }

    public function test_paystack_outage_is_a_clean_503(): void
    {
        config(['services.paystack.secret_key' => null]);
        $this->postJson("/api/marketing/invoices/{$this->invoice->id}/actions/pay", ['email' => 'p@x.test', 'callbackUrl' => 'https://accessphs.test/make-payment/callback'])->assertStatus(503);
    }
}
