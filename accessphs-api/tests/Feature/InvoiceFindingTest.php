<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Invoice;
use App\Notifications\SimpleMail;
use App\Support\Reference;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class InvoiceFindingTest extends TestCase
{
    use RefreshDatabase;

    private function invoice(string $ref, string $email = 'billing@grace.test', string $status = 'open'): Invoice
    {
        $client = Client::firstOrCreate(['billing_email' => $email], ['name' => 'Grace Hospital']);

        return Invoice::create([
            'reference' => $ref, 'client_id' => $client->id, 'description' => 'EMR Q1', 'currency' => 'NGN',
            'amount_minor' => 185000000, 'status' => $status, 'issued_at' => today(), 'due_at' => today()->addDays(30), 'pay_by' => today()->addDays(60),
        ]);
    }

    public function test_invoice_numbers_are_read_the_way_people_type_them(): void
    {
        foreach (['INV-2026-0001-K7Q2', 'inv-2026-0001-k7q2', '2026 0001 k7q2', 'inv20260001k7q2', ' 2026-1-K7Q2 '] as $typed) {
            $this->assertSame(['exact' => ['INV-2026-0001-K7Q2'], 'like' => null], Reference::parseInvoice($typed), $typed);
        }
        $this->assertSame('INV-____-0001-K7Q2', Reference::parseInvoice('0001-K7Q2')['like']);
        $this->assertSame('INV-____-0001-K7Q2', Reference::parseInvoice('1 k7q2')['like']);
        // The random ending is required: a bare number finds nothing.
        $this->assertSame(['exact' => [], 'like' => null], Reference::parseInvoice('INV-2026-0001'));
        $this->assertSame(['exact' => [], 'like' => null], Reference::parseInvoice('hello'));
    }

    public function test_lookup_accepts_loose_input_but_never_partial_numbers(): void
    {
        $this->invoice('INV-2026-0001-K7Q2');
        $this->getJson('/api/marketing/invoices/lookup?reference='.urlencode('2026 0001 k7q2'))->assertOk()->assertJsonPath('data.reference', 'INV-2026-0001-K7Q2');
        $this->getJson('/api/marketing/invoices/lookup?reference=0001K7Q2')->assertOk();
        $this->getJson('/api/marketing/invoices/lookup?reference=INV-2026-0001')->assertNotFound();

        // Same number and ending in two years: without the year it is ambiguous, so not found.
        $this->invoice('INV-2027-0001-K7Q2');
        $this->getJson('/api/marketing/invoices/lookup?reference=0001K7Q2')->assertNotFound();
        $this->getJson('/api/marketing/invoices/lookup?reference=2027-0001-K7Q2')->assertOk()->assertJsonPath('data.reference', 'INV-2027-0001-K7Q2');
    }

    public function test_email_links_go_only_to_the_billing_address_and_reveal_nothing(): void
    {
        Notification::fake();
        $this->invoice('INV-2026-0001-K7Q2');
        $this->invoice('INV-2026-0002-M3PX');
        $this->invoice('INV-2026-0003-PAID', status: 'paid');
        $this->invoice('INV-2026-0004-OTHR', email: 'someone@else.test');

        $known = $this->postJson('/api/marketing/invoices/email-links', ['email' => 'Billing@Grace.test'])->assertStatus(202)->json('data.message');
        $unknown = $this->postJson('/api/marketing/invoices/email-links', ['email' => 'nobody@example.com'])->assertStatus(202)->json('data.message');
        $this->assertSame($known, $unknown);

        Notification::assertSentOnDemandTimes(SimpleMail::class, 1);
        Notification::assertSentOnDemand(SimpleMail::class, function (SimpleMail $n, array $channels, AnonymousNotifiable $to) {
            $text = implode("\n", $n->lines);

            return $to->routes['mail'] === 'billing@grace.test'
                && str_contains($text, 'INV-2026-0001-K7Q2') && str_contains($text, 'INV-2026-0002-M3PX')
                && ! str_contains($text, 'PAID') && ! str_contains($text, 'OTHR');
        });
    }
}
