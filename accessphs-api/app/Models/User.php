<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use App\Notifications\SetPasswordLink;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/** An Access PHS staff member who uses the admin back office. */
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, StoresUtc;

    protected $fillable = ['name', 'email', 'password', 'role', 'status', 'phone', 'invited_at', 'last_login_at'];

    protected $hidden = ['password', 'remember_token', 'two_factor_secret', 'two_factor_recovery_codes'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'invited_at' => 'datetime',
            'last_login_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_secret' => 'encrypted',
            'two_factor_recovery_codes' => 'encrypted:array',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    public function hasTwoFactor(): bool
    {
        return $this->two_factor_confirmed_at !== null && $this->two_factor_secret !== null;
    }

    /** Whether this account must turn on two-factor before using the back office (config/access.php). */
    public function requiresTwoFactor(): bool
    {
        $required = config('access.two_factor_required', []);

        return in_array('*', $required, true) || in_array($this->role, $required, true);
    }

    public function mustSetUpTwoFactor(): bool
    {
        return $this->requiresTwoFactor() && ! $this->hasTwoFactor();
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /** Areas this user's role may manage (config/access.php). */
    public function areas(): array
    {
        return config("access.roles.{$this->role}.areas", []);
    }

    public function canManage(string $area): bool
    {
        $areas = $this->areas();

        return in_array('*', $areas, true) || in_array($area, $areas, true);
    }

    /** Sends the "set your password" link when a password reset is requested. */
    public function sendPasswordResetNotification($token): void
    {
        $this->notify(new SetPasswordLink($token, invite: false));
    }
}
