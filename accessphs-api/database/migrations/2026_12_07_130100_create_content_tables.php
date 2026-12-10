<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Website content: catalogue, newsroom, simple page collections, testimonials, careers, resources. */
return new class extends Migration
{
    public function up(): void
    {
        // Small ordered lists edited in the CMS: stats, how-it-works, values, pillars, leadership, milestones.
        Schema::create('collection_items', function (Blueprint $table) {
            $table->id();
            $table->string('collection')->index();
            $table->json('fields');
            $table->unsignedInteger('sort')->default(0);
            $table->boolean('published')->default(true);
            $table->timestamps();
        });

        Schema::create('product_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->unsignedInteger('sort')->default(0);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('chip', 4);
            $table->string('name');
            $table->foreignId('product_category_id')->constrained()->restrictOnDelete();
            $table->string('deployment')->default('Cloud');
            $table->string('price')->default('Contact sales');
            $table->string('status')->default('live'); // live | beta | coming_soon
            $table->text('description');
            $table->json('features');
            $table->string('logo_url')->nullable();
            $table->string('banner_url')->nullable();
            $table->json('screenshots');
            $table->string('video_url')->nullable();
            $table->boolean('published')->default(true);
            $table->unsignedInteger('sort')->default(0);
            $table->timestamps();
        });

        Schema::create('news_articles', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('category');
            $table->string('author');
            $table->string('status')->default('DRAFT'); // DRAFT | PUBLISHED
            $table->timestamp('published_at')->nullable()->index();
            $table->longText('body');
            $table->json('tags');
            $table->string('photo_url')->nullable();
            $table->string('meta_title')->nullable();
            $table->string('meta_description', 320)->nullable();
            $table->string('og_image')->nullable();
            $table->timestamps();
        });

        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->nullable(); // never published
            $table->string('organisation')->nullable();
            $table->string('role')->nullable();
            $table->string('audience'); // PATIENT | HEALTHCARE
            $table->string('facility_type')->nullable();
            $table->text('quote');
            $table->string('status')->default('pending')->index(); // pending | approved | rejected
            $table->timestamp('consent_at')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->string('rejection_reason')->nullable();
            $table->timestamps();
        });

        Schema::create('careers', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('role');
            $table->string('department');
            $table->string('location');
            $table->string('type');
            $table->string('status')->default('OPEN'); // OPEN | CLOSED
            $table->text('description');
            $table->json('requirements');
            $table->unsignedInteger('max_applications')->nullable();
            $table->timestamp('closes_at')->nullable();
            $table->timestamps();
        });

        Schema::create('resources', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('type');
            $table->string('access')->default('GATED'); // GATED | OPEN
            $table->text('summary');
            $table->string('file_path')->nullable(); // on the private disk
            $table->string('file_url')->nullable();  // or an external URL
            $table->boolean('published')->default(true);
            $table->unsignedInteger('downloads')->default(0);
            $table->timestamps();
        });

        Schema::create('uploads', function (Blueprint $table) {
            $table->id();
            $table->string('disk');
            $table->string('path');
            $table->string('original_name');
            $table->string('mime');
            $table->unsignedBigInteger('size');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['uploads', 'resources', 'careers', 'testimonials', 'news_articles', 'products', 'product_categories', 'collection_items'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
