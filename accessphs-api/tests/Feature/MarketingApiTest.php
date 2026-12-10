<?php

namespace Tests\Feature;

use App\Models\Career;
use App\Models\Conversation;
use App\Models\NewsArticle;
use App\Notifications\SimpleMail;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MarketingApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ContentSeeder::class);
        Notification::fake();
    }

    public function test_content_endpoints_return_the_website_shapes(): void
    {
        $this->getJson('/api/marketing/products')->assertOk()
            ->assertJsonStructure(['data' => [['id', 'chip', 'name', 'category', 'categorySlug', 'deployment', 'price', 'status', 'description', 'features', 'logoUrl', 'bannerUrl', 'screenshots', 'videoUrl']]]);
        $this->getJson('/api/marketing/products/accessemr-platform')->assertOk()->assertJsonPath('data.id', 'accessemr-platform');
        $this->getJson('/api/marketing/stats')->assertOk()->assertJsonStructure(['data' => [['id', 'label', 'value']]]);
        $this->getJson('/api/marketing/careers')->assertOk()->assertJsonMissingPath('data.0.apps');
        $this->getJson('/api/marketing/products/nope')->assertNotFound();
    }

    public function test_drafts_and_scheduled_articles_are_not_public(): void
    {
        NewsArticle::create(['slug' => 'draft', 'title' => 'D', 'category' => 'Product', 'author' => 'A', 'status' => 'DRAFT', 'body' => 'x', 'tags' => []]);
        NewsArticle::create(['slug' => 'later', 'title' => 'L', 'category' => 'Product', 'author' => 'A', 'status' => 'PUBLISHED', 'published_at' => now()->addDay(), 'body' => 'x', 'tags' => []]);

        $slugs = collect($this->getJson('/api/marketing/news')->json('data'))->pluck('slug');
        $this->assertNotContains('draft', $slugs);
        $this->assertNotContains('later', $slugs);
        $this->getJson('/api/marketing/news/draft')->assertNotFound();
    }

    public function test_lead_is_stored_acknowledged_and_sales_alerted(): void
    {
        $this->postJson('/api/marketing/leads', ['name' => 'Ada'])->assertStatus(422)->assertJsonValidationErrors(['organisation', 'email', 'interest', 'consent']);

        $res = $this->postJson('/api/marketing/leads', [
            'name' => 'Ada Obi', 'organisation' => 'Grace Hospital', 'email' => 'Ada@Example.com', 'interest' => 'AccessEMR Platform', 'consent' => true,
        ])->assertCreated();

        $this->assertMatchesRegularExpression('/^ENQ-[A-Z0-9]{6}$/', $res->json('data.reference'));
        $this->assertDatabaseHas('leads', ['email' => 'ada@example.com', 'status' => 'new']);
        Notification::assertSentOnDemand(SimpleMail::class, fn ($n, $c, $notifiable) => $notifiable->routes['mail'] === 'ada@example.com');
        Notification::assertSentOnDemand(SimpleMail::class, fn ($n, $c, $notifiable) => $notifiable->routes['mail'] === config('accessphs.inboxes.sales'));
    }

    public function test_chat_continues_only_the_visitors_own_conversation(): void
    {
        $first = $this->postJson('/api/marketing/conversations', ['topic' => 'Billing', 'message' => 'Hello there', 'email' => 'a@example.com'])->assertCreated();
        $id = $first->json('data.id');

        $this->postJson('/api/marketing/conversations', ['topic' => 'Billing', 'message' => 'More detail', 'email' => 'a@example.com', 'conversationId' => $id])->assertOk()->assertJsonPath('data.id', $id);
        $this->assertSame(2, Conversation::find($id)->messages()->count());

        // Someone else can't append to it by guessing the id.
        $other = $this->postJson('/api/marketing/conversations', ['topic' => 'Billing', 'message' => 'Hijack', 'email' => 'b@example.com', 'conversationId' => $id])->assertCreated();
        $this->assertNotSame($id, $other->json('data.id'));
        $this->assertSame(2, Conversation::find($id)->messages()->count());
    }

    public function test_testimonials_wait_for_approval(): void
    {
        $this->postJson('/api/marketing/testimonials', [
            'name' => 'Kemi', 'audience' => 'PATIENT', 'email' => 'k@example.com', 'quote' => 'The new booking flow saved me hours.', 'consent' => true,
        ])->assertCreated()->assertJsonPath('data.status', 'pending');

        $names = collect($this->getJson('/api/marketing/testimonials')->json('data'))->pluck('name');
        $this->assertNotContains('Kemi', $names);
        $this->assertArrayNotHasKey('email', $this->getJson('/api/marketing/testimonials')->json('data.0'));
    }

    public function test_job_application_stores_cv_privately_and_blocks_duplicates_and_closed_roles(): void
    {
        Storage::fake('local');
        $career = Career::where('status', 'OPEN')->first();
        $payload = fn () => ['name' => 'Tobi', 'email' => 'tobi@example.com', 'cv' => UploadedFile::fake()->create('cv.pdf', 200, 'application/pdf')];

        $this->post("/api/marketing/careers/{$career->slug}/apply", $payload(), ['Accept' => 'application/json'])->assertCreated();
        $path = $career->applications()->first()->cv_path;
        Storage::disk('local')->assertExists($path);

        $this->post("/api/marketing/careers/{$career->slug}/apply", $payload(), ['Accept' => 'application/json'])->assertStatus(422)->assertJsonValidationErrors('email');
        $this->post("/api/marketing/careers/{$career->slug}/apply", ['name' => 'X', 'email' => 'x@example.com', 'cv' => UploadedFile::fake()->create('cv.exe', 10)], ['Accept' => 'application/json'])->assertJsonValidationErrors('cv');

        $career->update(['status' => 'CLOSED']);
        $this->post("/api/marketing/careers/{$career->slug}/apply", [...$payload(), 'email' => 'new@example.com'], ['Accept' => 'application/json'])->assertStatus(410);
    }

    public function test_gated_resource_link_is_signed_and_emailed(): void
    {
        $this->postJson('/api/marketing/resources/emr-buyer-guide-fqhc/download', ['email' => 'r@example.com'])->assertStatus(202);
        $this->assertDatabaseHas('resource_downloads', ['email' => 'r@example.com']);
        $this->get('/api/marketing/resources/emr-buyer-guide-fqhc/file')->assertForbidden();
    }

    public function test_forms_are_rate_limited(): void
    {
        for ($i = 0; $i < 6; $i++) {
            $this->postJson('/api/marketing/testimonials', [])->assertStatus(422);
        }
        $this->postJson('/api/marketing/testimonials', [])->assertStatus(429);
    }
}
