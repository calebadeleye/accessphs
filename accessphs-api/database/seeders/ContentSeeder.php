<?php

namespace Database\Seeders;

use App\Models\Career;
use App\Models\CollectionItem;
use App\Models\NewsArticle;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Resource;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * Imports the website's current content (exported from the old API into
 * database/seeders/data/*.json) so the new backend starts with everything live today.
 * Idempotent: re-running updates rows in place.
 */
class ContentSeeder extends Seeder
{
    private function json(string $name): array
    {
        return json_decode(file_get_contents(__DIR__."/data/{$name}.json"), true);
    }

    public function run(): void
    {
        $collections = [
            'stats' => ['label', 'value'],
            'how-it-works' => ['title', 'description'],
            'values' => ['title', 'description'],
            'pillars' => ['chip', 'title', 'description', 'status'],
            'leadership' => ['name', 'role', 'bio', 'photoUrl'],
            'milestones' => ['year', 'heading', 'body'],
        ];
        foreach ($collections as $collection => $keys) {
            CollectionItem::where('collection', $collection)->delete();
            foreach ($this->json($collection) as $i => $row) {
                CollectionItem::create(['collection' => $collection, 'fields' => collect($row)->only($keys)->all(), 'sort' => $i]);
            }
        }

        foreach ($this->json('products_categories') as $i => $c) {
            ProductCategory::updateOrCreate(['slug' => $c['slug']], ['name' => $c['name'], 'sort' => $i]);
        }
        foreach ($this->json('products') as $i => $p) {
            $cat = ProductCategory::firstOrCreate(['slug' => $p['categorySlug']], ['name' => $p['category']]);
            Product::updateOrCreate(['slug' => $p['id']], [
                'chip' => $p['chip'], 'name' => $p['name'], 'product_category_id' => $cat->id,
                'deployment' => $p['deployment'], 'price' => $p['price'], 'status' => $p['status'],
                'description' => $p['description'], 'features' => $p['features'], 'logo_url' => $p['logoUrl'],
                'banner_url' => $p['bannerUrl'], 'screenshots' => $p['screenshots'], 'video_url' => $p['videoUrl'], 'sort' => $i,
            ]);
        }

        foreach ($this->json('news') as $n) {
            NewsArticle::updateOrCreate(['slug' => $n['slug']], [
                'title' => $n['title'], 'category' => $n['category'], 'author' => $n['author'],
                'status' => strtoupper($n['status']) === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
                'published_at' => $n['published'] ? Carbon::parse($n['published']) : null,
                'body' => $n['body'], 'tags' => $n['tags'] ?? [], 'photo_url' => $n['photoUrl'],
                'meta_title' => $n['metaTitle'], 'meta_description' => $n['metaDescription'], 'og_image' => $n['ogImage'],
                'created_at' => Carbon::parse($n['createdAt']),
            ]);
        }

        foreach ($this->json('testimonials') as $t) {
            Testimonial::updateOrCreate(['name' => $t['name'], 'quote' => $t['quote']], [
                'organisation' => $t['organisation'], 'role' => $t['role'], 'audience' => $t['audience'],
                'facility_type' => $t['facilityType'], 'status' => 'approved',
                'created_at' => Carbon::parse($t['submittedAt']), 'reviewed_at' => now(),
            ]);
        }

        foreach ($this->json('careers') as $c) {
            Career::updateOrCreate(['slug' => $c['id']], [
                'role' => $c['role'], 'department' => $c['department'], 'location' => $c['location'], 'type' => $c['type'],
                'status' => $c['status'], 'description' => $c['description'], 'requirements' => $c['requirements'] ?? [],
                'max_applications' => $c['maxApplications'] ?? null,
            ]);
        }

        foreach ($this->json('resources') as $r) {
            Resource::updateOrCreate(['slug' => $r['id']], [
                'title' => $r['title'], 'type' => $r['type'], 'access' => $r['access'], 'summary' => $r['summary'],
                'file_url' => $r['fileUrl'] ?? null, 'downloads' => $r['downloads'] ?? 0,
                'updated_at' => Carbon::parse($r['updated']),
            ]);
        }
    }
}
