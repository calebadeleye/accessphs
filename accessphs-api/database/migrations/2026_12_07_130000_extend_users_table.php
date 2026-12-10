<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Roles: admin, marketing, sales, hr, finance (see config/access.php).
            $table->string('role')->default('marketing')->after('email');
            // invited -> active <-> suspended
            $table->string('status')->default('invited')->after('role');
            $table->string('phone')->nullable()->after('status');
            $table->timestamp('invited_at')->nullable();
            $table->timestamp('last_login_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'status', 'phone', 'invited_at', 'last_login_at']);
        });
    }
};
