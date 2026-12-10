<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Local development only: an active admin for signing in to the back office on your machine.
 * Credentials come from DEV_ADMIN_EMAIL / DEV_ADMIN_PASSWORD in your local .env. Refuses to run in production.
 */
class DevAdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('DEV_ADMIN_EMAIL');
        $password = env('DEV_ADMIN_PASSWORD');
        if (app()->isProduction() || ! $email || ! $password) {
            $this->command?->warn('Skipped: set DEV_ADMIN_EMAIL and DEV_ADMIN_PASSWORD in a non-production .env.');

            return;
        }
        User::updateOrCreate(['email' => strtolower($email)], ['name' => 'Dev Admin', 'role' => 'admin', 'status' => 'active', 'password' => $password]);
        $this->command?->info("Dev admin ready: {$email}");
    }
}
