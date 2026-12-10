<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\NewsArticle;
use App\Models\Testimonial;
use App\Models\User;
use App\Notifications\SetPasswordLink;
use App\Notifications\SimpleMail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
    }

    private function as(string $role): User
    {
        $user = User::factory()->create(['role' => $role]);
        $this->actingAs($user, 'sanctum');

        return $user;
    }

    public function test_login_issues_a_token_and_rejects_bad_or_inactive_accounts(): void
    {
        $user = User::factory()->create(['email' => 'ops@accessphs.test']);
        $token = $this->postJson('/api/admin/auth/login', ['email' => 'OPS@accessphs.test', 'password' => 'password'])->assertOk()->json('data.token');
        $this->withToken($token)->getJson('/api/admin/auth/me')->assertOk()->assertJsonPath('data.areas', ['*']);

        $this->postJson('/api/admin/auth/login', ['email' => 'ops@accessphs.test', 'password' => 'wrong'])->assertStatus(422);
        $user->update(['status' => 'suspended']);
        $this->postJson('/api/admin/auth/login', ['email' => 'ops@accessphs.test', 'password' => 'password'])->assertStatus(422);
        $this->assertDatabaseHas('audit_logs', ['action' => 'auth.login_failed']);
    }

    public function test_suspended_user_token_stops_working(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('t')->plainTextToken;
        $user->update(['status' => 'suspended']);
        $this->withToken($token)->getJson('/api/admin/auth/me')->assertUnauthorized();
    }

    public function test_roles_are_limited_to_their_areas(): void
    {
        $this->as('finance');
        $this->getJson('/api/admin/leads')->assertForbidden();
        $this->getJson('/api/admin/invoices')->assertOk();
        $this->getJson('/api/admin/users')->assertForbidden();
        $this->getJson('/api/admin/dashboard')->assertOk()->assertJsonMissingPath('data.leads')->assertJsonStructure(['data' => ['billing']]);
    }

    public function test_lead_pipeline_enforces_order(): void
    {
        $this->as('sales');
        $lead = Lead::create(['reference' => 'ENQ-AAAAAA', 'name' => 'A', 'organisation' => 'O', 'email' => 'a@x.test', 'interest' => 'EMR', 'consent_at' => now()]);
        $this->postJson("/api/admin/leads/{$lead->id}/actions/mark-adopted")->assertStatus(422);
        $this->postJson("/api/admin/leads/{$lead->id}/actions/mark-contacted", ['note' => 'Called'])->assertOk()->assertJsonPath('data.status', 'contacted');
        $this->postJson("/api/admin/leads/{$lead->id}/actions/mark-qualified")->assertOk();
        $this->assertDatabaseHas('audit_logs', ['action' => 'Lead.status_changed', 'subject_id' => $lead->id]);
    }

    public function test_invite_then_accept_activates_the_account(): void
    {
        $this->as('admin');
        $this->postJson('/api/admin/users', ['name' => 'New Person', 'email' => 'new@accessphs.test', 'role' => 'hr'])->assertCreated()->assertJsonPath('data.status', 'invited');
        $invitee = User::where('email', 'new@accessphs.test')->first();

        $token = null;
        Notification::assertSentTo($invitee, SetPasswordLink::class, function ($n) use (&$token) {
            $token = $n->token;

            return $n->invite;
        });

        $this->postJson('/api/admin/auth/accept-invite', ['email' => 'new@accessphs.test', 'token' => 'wrong', 'password' => 'Str0ngPassw0rd!', 'password_confirmation' => 'Str0ngPassw0rd!'])->assertStatus(422);
        $this->postJson('/api/admin/auth/accept-invite', ['email' => 'new@accessphs.test', 'token' => $token, 'password' => 'Str0ngPassw0rd!x', 'password_confirmation' => 'Str0ngPassw0rd!x'])->assertOk();
        $this->assertSame('active', $invitee->refresh()->status);
    }

    public function test_last_admin_cannot_be_demoted(): void
    {
        $admin = $this->as('admin');
        $this->postJson("/api/admin/users/{$admin->id}/actions/change-role", ['role' => 'hr'])->assertStatus(422);
    }

    public function test_approving_a_testimonial_publishes_it(): void
    {
        $this->as('marketing');
        $t = Testimonial::create(['name' => 'Kemi', 'audience' => 'PATIENT', 'quote' => 'Great experience overall with the team.', 'email' => 'k@x.test']);
        $this->getJson('/api/admin/testimonials')->assertOk()->assertJsonPath('data.0.email', 'k@x.test');
        $this->postJson("/api/admin/testimonials/{$t->id}/actions/approve")->assertOk();
        $this->getJson('/api/marketing/testimonials')->assertJsonPath('data.0.name', 'Kemi');
    }

    public function test_invoice_lifecycle(): void
    {
        $this->as('finance');
        $client = Client::create(['name' => 'Grace', 'billing_email' => 'b@grace.test']);
        $inv = $this->postJson('/api/admin/invoices', ['client_id' => $client->id, 'description' => 'EMR Q1', 'amount' => 1850000.50, 'due_at' => today()->addDays(30)->toDateString()])
            ->assertCreated()->assertJsonPath('data.status', 'draft')->assertJsonPath('data.amount', 1850000.5)->json('data');
        $this->assertMatchesRegularExpression('/^INV-\d{4}-0001-[A-Z0-9]{4}$/', $inv['reference']);

        // Drafts aren't visible to payers.
        $this->getJson('/api/marketing/invoices/lookup?reference='.$inv['reference'])->assertNotFound();

        $this->postJson("/api/admin/invoices/{$inv['id']}/actions/send")->assertOk()->assertJsonPath('data.status', 'open');
        Notification::assertSentOnDemand(SimpleMail::class, fn ($n, $c, $to) => $to->routes['mail'] === 'b@grace.test' && str_contains($n->actionUrl, 'make-payment?invoice='));

        $this->putJson("/api/admin/invoices/{$inv['id']}", ['amount' => 1])->assertOk()->assertJsonPath('data.amount', 1850000.5); // amount locked once sent
        $this->postJson("/api/admin/invoices/{$inv['id']}/actions/mark-paid", ['method' => 'bank_transfer', 'amount' => 850000.50])->assertOk()->assertJsonPath('data.status', 'open')->assertJsonPath('data.amountDue', 1000000);
        $this->postJson("/api/admin/invoices/{$inv['id']}/actions/void", ['reason' => 'x'])->assertStatus(422);
        $this->postJson("/api/admin/invoices/{$inv['id']}/actions/mark-paid", ['method' => 'bank_transfer'])->assertOk()->assertJsonPath('data.status', 'paid');
        $this->getJson('/api/admin/invoices/stats')->assertOk()->assertJsonPath('data.outstanding', 0);
    }

    public function test_times_with_an_offset_are_stored_as_utc_and_dates_keep_their_day(): void
    {
        $this->as('admin');
        $this->postJson('/api/admin/news', [
            'title' => 'Lagos launch', 'slug' => 'lagos-launch', 'category' => 'Company', 'author' => 'Comms',
            'status' => 'PUBLISHED', 'body' => 'Body', 'published_at' => '2026-12-07T12:00:00+01:00',
        ])->assertCreated();
        $this->assertSame('2026-12-07 11:00:00', NewsArticle::firstWhere('slug', 'lagos-launch')->getRawOriginal('published_at'));

        $client = Client::create(['name' => 'Grace', 'billing_email' => 'b@grace.test']);
        $id = $this->postJson('/api/admin/invoices', ['client_id' => $client->id, 'description' => 'EMR', 'amount' => 100, 'due_at' => '2026-12-31'])->assertCreated()->json('data.id');
        $this->postJson("/api/admin/invoices/{$id}/actions/send")->assertOk();
        $this->postJson("/api/admin/invoices/{$id}/actions/mark-paid", ['method' => 'bank_transfer', 'paid_at' => now()->subDay()->setTime(9, 30)->format('Y-m-d\\TH:i:s').'+01:00'])->assertOk();

        $invoice = Invoice::find($id);
        $this->assertSame('2026-12-31', $invoice->due_at->toDateString());
        $this->assertSame(now()->subDay()->setTime(8, 30)->toDateTimeString(), $invoice->payments()->first()->getRawOriginal('paid_at'));
    }

    public function test_collections_crud_and_reorder(): void
    {
        $this->as('marketing');
        $a = $this->postJson('/api/admin/collections/stats', ['label' => 'Uptime', 'value' => '99.9%'])->assertCreated()->json('data.id');
        $b = $this->postJson('/api/admin/collections/stats', ['label' => 'Facilities', 'value' => '50+'])->assertCreated()->json('data.id');
        $this->postJson('/api/admin/collections/stats', ['label' => 'x'])->assertJsonValidationErrors('value');
        $this->putJson('/api/admin/collections/stats/order', ['ids' => [$b, $a]])->assertOk();
        $this->getJson('/api/marketing/stats')->assertJsonPath('data.0.label', 'Facilities');
        $this->getJson('/api/admin/collections/unknown')->assertNotFound();
    }
}
