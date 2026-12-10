<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\AuditLog;
use App\Models\Career;
use App\Models\Resource;
use App\Models\User;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

/** Resource uploads and CV downloads, end to end through the API. */
class FilesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Notification::fake();
    }

    public function test_uploaded_resource_is_private_and_served_by_access_rules(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'marketing']), 'sanctum');
        $id = $this->post('/api/admin/resources', [
            'title' => 'EMR Brochure', 'slug' => 'emr-brochure', 'type' => 'Brochure', 'access' => 'OPEN', 'summary' => 'All about the EMR.', 'published' => '1',
            'file_url' => 'https://example.com/old.pdf',
            'file' => UploadedFile::fake()->createWithContent('brochure.pdf', '%PDF-1.4 first'),
        ], ['Accept' => 'application/json'])->assertCreated()->json('data.id');

        $r = Resource::find($id);
        $this->assertNull($r->file_url, 'An uploaded file replaces the external link');
        Storage::disk('local')->assertExists($r->file_path);
        $this->assertStringStartsWith('resources/', $r->file_path);

        $this->app['auth']->forgetGuards();
        $res = $this->get('/api/marketing/resources/emr-brochure/file')->assertOk();
        $this->assertStringContainsString('emr-brochure.pdf', $res->headers->get('content-disposition'));
        $this->assertSame('%PDF-1.4 first', $res->streamedContent());

        // Replace the file (multipart update, as the back office sends it) and gate it.
        $this->actingAs(User::factory()->create(['role' => 'marketing']), 'sanctum');
        $old = $r->file_path;
        $this->post("/api/admin/resources/{$id}", ['_method' => 'PUT', 'access' => 'GATED', 'file' => UploadedFile::fake()->createWithContent('v2.pdf', '%PDF-1.4 second')], ['Accept' => 'application/json'])->assertOk();
        Storage::disk('local')->assertMissing($old);

        $this->app['auth']->forgetGuards();
        $this->get('/api/marketing/resources/emr-brochure/file')->assertForbidden();
        $signed = URL::temporarySignedRoute('resources.file', now()->addHour(), ['resource' => 'emr-brochure']);
        $this->assertSame('%PDF-1.4 second', $this->get($signed)->assertOk()->streamedContent());
        $this->assertSame(2, Resource::find($id)->downloads);
    }

    public function test_cv_download_is_restricted_logged_and_keeps_the_original_name(): void
    {
        $this->seed(ContentSeeder::class);
        $career = Career::where('status', 'OPEN')->firstOrFail();
        $this->post("/api/marketing/careers/{$career->slug}/apply", [
            'name' => 'Tobi Ade', 'email' => 'tobi@example.com', 'cv' => UploadedFile::fake()->createWithContent('Tobi Ade CV.pdf', '%PDF-1.4 cv'),
        ], ['Accept' => 'application/json'])->assertCreated();
        $app = Application::first();

        $this->actingAs(User::factory()->create(['role' => 'sales']), 'sanctum');
        $this->get("/api/admin/applications/{$app->id}/cv", ['Accept' => 'application/json'])->assertForbidden();

        $this->actingAs(User::factory()->create(['role' => 'hr']), 'sanctum');
        $res = $this->get("/api/admin/applications/{$app->id}/cv")->assertOk();
        $this->assertStringContainsString('Tobi Ade CV.pdf', $res->headers->get('content-disposition'));
        $this->assertSame('%PDF-1.4 cv', $res->streamedContent());
        $this->assertTrue(AuditLog::where('action', 'Application.cv_downloaded')->where('subject_id', $app->id)->exists());
    }
}
