<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** People who contact Access PHS: leads, chat conversations, job applicants, resource downloads. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->string('reference')->unique();
            $table->string('name');
            $table->string('organisation');
            $table->string('email')->index();
            $table->string('phone')->nullable();
            $table->string('interest');
            $table->string('facility_type')->nullable();
            $table->text('message')->nullable();
            $table->string('source')->default('contact_form');
            $table->string('status')->default('new')->index(); // new | contacted | qualified | adopted | closed
            $table->foreignId('owner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamp('consent_at');
            $table->string('ip', 45)->nullable();
            $table->timestamp('status_changed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('conversations', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->string('reference')->unique();
            $table->string('name')->nullable();
            $table->string('email')->index();
            $table->string('topic');
            $table->string('status')->default('open')->index(); // open | closed
            $table->foreignId('assignee_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('last_message_at')->nullable();
            $table->timestamps();
        });

        Schema::create('conversation_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignUlid('conversation_id')->constrained()->cascadeOnDelete();
            $table->string('sender'); // visitor | staff
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->text('body');
            $table->timestamps();
        });

        Schema::create('applications', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->string('reference')->unique();
            $table->foreignId('career_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('linkedin')->nullable();
            $table->text('cover_letter')->nullable();
            $table->string('cv_path');
            $table->string('cv_original_name');
            $table->string('stage')->default('applied'); // applied | screening | interview | offer | hired
            $table->string('status')->default('active'); // active | rejected
            $table->timestamp('interview_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('consent_at');
            $table->timestamps();
            $table->unique(['career_id', 'email']);
        });

        Schema::create('resource_downloads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('resource_id')->constrained()->cascadeOnDelete();
            $table->string('email');
            $table->string('name')->nullable();
            $table->string('organisation')->nullable();
            $table->string('ip', 45)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['resource_downloads', 'applications', 'conversation_messages', 'conversations', 'leads'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
