<?php

namespace App\Support;

use App\Models\Career;
use App\Models\NewsArticle;
use App\Models\Product;
use App\Models\Resource;
use App\Models\Testimonial;

/** Converts models to the exact JSON shapes the website expects (accessphs-web/src/lib/types.ts). */
class PublicShape
{
    public static function product(Product $p): array
    {
        return [
            'id' => $p->slug,
            'chip' => $p->chip,
            'name' => $p->name,
            'category' => $p->category->name,
            'categorySlug' => $p->category->slug,
            'deployment' => $p->deployment,
            'price' => $p->price,
            'status' => $p->status,
            'description' => $p->description,
            'features' => $p->features ?? [],
            'logoUrl' => $p->logo_url,
            'bannerUrl' => $p->banner_url,
            'screenshots' => $p->screenshots ?? [],
            'videoUrl' => $p->video_url,
        ];
    }

    public static function news(NewsArticle $n): array
    {
        return [
            'id' => $n->slug,
            'title' => $n->title,
            'slug' => $n->slug,
            'category' => $n->category,
            'author' => $n->author,
            'published' => $n->published_at?->toDateString(),
            'status' => $n->status,
            'body' => $n->body,
            'tags' => $n->tags ?? [],
            'photoUrl' => $n->photo_url,
            'metaTitle' => $n->meta_title,
            'metaDescription' => $n->meta_description,
            'ogImage' => $n->og_image,
            'createdAt' => $n->created_at?->toIso8601String(),
        ];
    }

    public static function testimonial(Testimonial $t): array
    {
        return [
            'id' => (string) $t->id,
            'name' => $t->name,
            'organisation' => $t->organisation,
            'role' => $t->role,
            'audience' => $t->audience,
            'facilityType' => $t->facility_type,
            'quote' => $t->quote,
            'submittedAt' => $t->created_at?->toIso8601String(),
        ];
    }

    public static function career(Career $c): array
    {
        return [
            'id' => $c->slug,
            'role' => $c->role,
            'department' => $c->department,
            'location' => $c->location,
            'type' => $c->type,
            'status' => $c->isAcceptingApplications() ? 'OPEN' : 'CLOSED',
            'description' => $c->description,
            'requirements' => $c->requirements ?? [],
        ];
    }

    public static function resource(Resource $r): array
    {
        return [
            'id' => $r->slug,
            'title' => $r->title,
            'type' => $r->type,
            'access' => $r->access,
            'summary' => $r->summary,
            // Gated files are only ever sent by email; open files link straight to a download.
            'fileUrl' => $r->access === 'OPEN' ? ($r->file_url ?: ($r->file_path ? route('resources.file', ['resource' => $r->slug]) : null)) : null,
            'updated' => $r->updated_at?->toIso8601String(),
        ];
    }
}
