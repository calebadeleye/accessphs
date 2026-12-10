<?php

use App\Jobs\StartCampaign;
use App\Models\Campaign;
use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Schedule;

/** Creates the first administrator and prints a one-time link to set their password. */
Artisan::command('accessphs:create-admin {email} {name}', function (string $email, string $name) {
    $user = User::firstOrCreate(['email' => strtolower($email)], [
        'name' => $name, 'role' => 'admin', 'status' => 'invited', 'password' => str()->random(48), 'invited_at' => now(),
    ]);
    $user->update(['role' => 'admin']);
    $token = Password::broker('invites')->createToken($user);
    $this->info("Admin {$user->email} ready. Set the password within 72 hours at:");
    $this->line(config('accessphs.admin_url').'/accept-invite?'.http_build_query(['token' => $token, 'email' => $user->email]));
    $this->comment('Or POST /api/admin/auth/accept-invite with token, email, password, password_confirmation.');
})->purpose('Create the first back-office administrator');

/** Starts scheduled campaigns whose time has come. */
Artisan::command('campaigns:dispatch-due', function () {
    Campaign::where('status', 'scheduled')->whereNull('started_at')->where('scheduled_at', '<=', now())
        ->pluck('id')->each(fn ($id) => StartCampaign::dispatch($id));
})->purpose('Start scheduled email campaigns that are due');

Schedule::command('campaigns:dispatch-due')->everyMinute()->withoutOverlapping();
Schedule::command('sanctum:prune-expired --hours=24')->daily();
Schedule::command('auth:clear-resets')->hourly();
