<?php

namespace Tests\Feature;

use App\Mail\CampaignMail;
use App\Models\Campaign;
use App\Models\Contact;
use App\Models\ContactList;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class EmailMarketingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        Notification::fake();
        $this->actingAs(User::factory()->create(['role' => 'marketing']), 'sanctum');
    }

    private function contact(array $attrs = []): Contact
    {
        static $n = 0;
        $n++;

        return Contact::create(['email' => "person{$n}@example.com", 'name' => "Person {$n}", 'consent_at' => now(), ...$attrs]);
    }

    public function test_other_roles_cannot_reach_campaigns(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'hr']), 'sanctum');
        $this->getJson('/api/admin/campaigns')->assertForbidden();
        $this->getJson('/api/admin/contacts')->assertForbidden();
    }

    public function test_import_creates_updates_and_never_resubscribes(): void
    {
        $list = ContactList::create(['name' => 'Expo 2026']);
        $this->contact(['email' => 'gone@example.com', 'status' => 'unsubscribed']);
        $this->contact(['email' => 'known@example.com', 'name' => null, 'tags' => ['lab']]);
        $csv = "\xEF\xBB\xBFEmail,First name,Last name,Company,Tags\n"
            ."new@example.com,Ada,Eze,Lifeline,pharmacy;lagos\n"
            ."KNOWN@example.com,Bola,,Reddington,\n"
            ."gone@example.com,Gone,,,\n"
            ."not-an-email,X,,,\n";

        $res = $this->post('/api/admin/contacts/import', [
            'file' => UploadedFile::fake()->createWithContent('contacts.csv', $csv),
            'list_id' => $list->id, 'tags' => 'expo', 'consent_note' => 'Expo sign-up sheet', 'consent_confirmed' => '1',
        ], ['Accept' => 'application/json'])->assertOk();

        $res->assertJsonPath('data.created', 1)->assertJsonPath('data.updated', 1)->assertJsonPath('data.suppressed', 1)->assertJsonPath('data.invalid', 1)->assertJsonPath('data.invalidRows', [5]);
        $new = Contact::where('email', 'new@example.com')->first();
        $this->assertSame('Ada Eze', $new->name);
        $this->assertEqualsCanonicalizing(['pharmacy', 'lagos', 'expo'], $new->tags);
        $this->assertSame('import', $new->source);
        $known = Contact::where('email', 'known@example.com')->first();
        $this->assertSame('Bola', $known->name);
        $this->assertEqualsCanonicalizing(['lab', 'expo'], $known->tags);
        $this->assertSame('unsubscribed', Contact::where('email', 'gone@example.com')->value('status'));
        $this->assertSame(2, $list->contacts()->count());
    }

    public function test_import_requires_confirmed_consent(): void
    {
        $this->post('/api/admin/contacts/import', ['file' => UploadedFile::fake()->createWithContent('c.csv', "email\na@b.co\n"), 'consent_note' => 'x list'], ['Accept' => 'application/json'])
            ->assertStatus(422)->assertJsonValidationErrors('consent_confirmed');
    }

    public function test_campaign_sends_to_matching_subscribed_contacts_with_unsubscribe_headers(): void
    {
        $list = ContactList::create(['name' => 'Clinics']);
        $a = $this->contact(['name' => '<b>Ngozi</b> Ade', 'organisation' => 'Ade Clinic']);
        $b = $this->contact(['tags' => ['pharmacy']]);
        $off = $this->contact(['status' => 'unsubscribed']);
        $other = $this->contact();
        $list->contacts()->attach([$a->id, $off->id]);

        $id = $this->postJson('/api/admin/campaigns', ['name' => 'December update'])->assertCreated()->json('data.id');
        $this->putJson("/api/admin/campaigns/{$id}", [
            'subject' => 'News for {{organisation|your facility}}',
            'body' => "## Hello {{first_name|there}}\n\nWe shipped **e-prescribing**.\n\n<script>alert(1)</script>",
            'audience' => ['lists' => [$list->id], 'tags' => ['pharmacy']],
        ])->assertOk();
        $this->postJson('/api/admin/campaigns/audience-count', ['lists' => [$list->id], 'tags' => ['pharmacy']])->assertJsonPath('data.count', 2);

        $preview = $this->getJson("/api/admin/campaigns/{$id}/preview")->assertOk()->json('data.html');
        $this->assertStringContainsString('Hello Amaka', $preview);
        $this->assertStringNotContainsString('<script>', $preview);

        // Sync queue in tests: sending runs immediately.
        $this->postJson("/api/admin/campaigns/{$id}/actions/schedule")->assertOk();

        $campaign = Campaign::find($id);
        $this->assertSame('sent', $campaign->status);
        $this->assertSame(2, $campaign->recipients_count);
        $this->assertSame(2, $campaign->sent_count);
        Mail::assertSent(CampaignMail::class, 2);
        Mail::assertNotSent(CampaignMail::class, fn ($m) => $m->hasTo($off->email) || $m->hasTo($other->email));
        Mail::assertSent(CampaignMail::class, function (CampaignMail $m) use ($a) {
            if (! $m->hasTo($a->email)) {
                return false;
            }
            $headers = $m->headers()->text;
            $this->assertSame('News for Ade Clinic', $m->rendered['subject']);
            $this->assertStringContainsString('Hello &lt;b&gt;Ngozi', $m->rendered['html']);
            $this->assertStringContainsString('&lt;b&gt;', $m->rendered['html']); // name escaped, not rendered as HTML
            $this->assertStringContainsString($a->unsubscribe_token, $m->rendered['html']);
            $this->assertSame('List-Unsubscribe=One-Click', $headers['List-Unsubscribe-Post']);
            $this->assertStringContainsString('/one-click', $headers['List-Unsubscribe']);

            return true;
        });

        // Sent campaigns are locked.
        $this->putJson("/api/admin/campaigns/{$id}", ['subject' => 'Changed'])->assertStatus(422);
        $this->postJson("/api/admin/campaigns/{$id}/actions/duplicate")->assertCreated()->assertJsonPath('data.status', 'draft');
    }

    public function test_scheduled_campaign_starts_when_due_and_can_be_unscheduled(): void
    {
        $c = $this->contact(['tags' => ['vip']]);
        $id = $this->postJson('/api/admin/campaigns', ['name' => 'Later'])->json('data.id');
        $this->putJson("/api/admin/campaigns/{$id}", ['subject' => 'Hi', 'body' => 'Hello', 'audience' => ['tags' => ['vip']]])->assertOk();

        $this->postJson("/api/admin/campaigns/{$id}/actions/schedule", ['scheduled_at' => now()->subMinute()->toIso8601String()])->assertStatus(422);
        $this->postJson("/api/admin/campaigns/{$id}/actions/schedule", ['scheduled_at' => now()->addHour()->toIso8601String()])->assertOk()->assertJsonPath('data.status', 'scheduled');
        $this->artisan('campaigns:dispatch-due');
        Mail::assertNothingSent();

        $this->postJson("/api/admin/campaigns/{$id}/actions/cancel")->assertOk()->assertJsonPath('data.status', 'draft');
        $this->postJson("/api/admin/campaigns/{$id}/actions/schedule", ['scheduled_at' => now()->addHour()->toIso8601String()])->assertOk();
        $this->travel(61)->minutes();
        $this->artisan('campaigns:dispatch-due');
        Mail::assertSent(CampaignMail::class, fn ($m) => $m->hasTo($c->email));
        $this->assertSame('sent', Campaign::find($id)->status);
    }

    public function test_empty_audience_and_missing_content_are_refused(): void
    {
        $id = $this->postJson('/api/admin/campaigns', ['name' => 'Empty'])->json('data.id');
        $this->postJson("/api/admin/campaigns/{$id}/actions/schedule")->assertStatus(422)->assertJsonValidationErrors(['subject', 'body']);
        $this->putJson("/api/admin/campaigns/{$id}", ['subject' => 'Hi', 'body' => 'Hello', 'audience' => ['tags' => ['nobody']]]);
        $this->postJson("/api/admin/campaigns/{$id}/actions/schedule")->assertStatus(422)->assertJsonValidationErrors('audience');
    }

    public function test_recipient_can_unsubscribe_and_resubscribe(): void
    {
        $c = $this->contact(['email' => 'chioma@example.com']);
        $token = $c->fresh()->unsubscribe_token;
        $this->app['auth']->forgetGuards();

        $this->getJson("/api/marketing/unsubscribe/{$token}")->assertOk()->assertJsonPath('data.email', 'ch••••@example.com')->assertJsonPath('data.subscribed', true);
        $this->postJson("/api/marketing/unsubscribe/{$token}", ['reason' => 'Too many emails'])->assertOk();
        $this->assertSame('unsubscribed', $c->fresh()->status);
        $this->assertSame('Too many emails', $c->fresh()->unsubscribe_reason);
        $this->postJson("/api/marketing/unsubscribe/{$token}/resubscribe")->assertOk();
        $this->assertSame('subscribed', $c->fresh()->status);
        $this->post("/api/marketing/unsubscribe/{$token}/one-click", ['List-Unsubscribe' => 'One-Click'])->assertNoContent();
        $this->assertSame('unsubscribed', $c->fresh()->status);
        $this->getJson('/api/marketing/unsubscribe/'.str_repeat('x', 48))->assertNotFound();
    }

    public function test_contact_form_opt_in_adds_a_website_contact(): void
    {
        $this->app['auth']->forgetGuards();
        $base = ['name' => 'Tunde Bakare', 'organisation' => 'Bakare Labs', 'interest' => 'AccessEMR', 'consent' => true];
        $this->postJson('/api/marketing/leads', [...$base, 'email' => 'no@example.com'])->assertCreated();
        $this->postJson('/api/marketing/leads', [...$base, 'email' => 'Yes@Example.com', 'marketingOptIn' => true])->assertCreated();

        $this->assertDatabaseMissing('contacts', ['email' => 'no@example.com']);
        $this->assertDatabaseHas('contacts', ['email' => 'yes@example.com', 'source' => 'website', 'status' => 'subscribed']);
    }
}
