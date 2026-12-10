<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Totp;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class TwoFactorTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        config(['access.two_factor_required' => ['admin']]);
    }

    private function login(string $email): array
    {
        return $this->postJson('/api/admin/auth/login', ['email' => $email, 'password' => 'password'])->assertOk()->json('data');
    }

    private function enable(User $user): array
    {
        $this->actingAs($user, 'sanctum');
        $secret = str_replace(' ', '', $this->postJson('/api/admin/auth/two-factor')->assertOk()->json('data.secret'));
        $codes = $this->postJson('/api/admin/auth/two-factor/confirm', ['code' => Totp::at($secret, Totp::step())])
            ->assertOk()->assertJsonPath('data.user.twoFactorEnabled', true)->json('data.recoveryCodes');
        $this->app['auth']->forgetGuards();

        return [$secret, $codes];
    }

    public function test_required_role_is_blocked_until_two_factor_is_set_up(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $token = $this->login($admin->email)['token'];

        $this->withToken($token)->getJson('/api/admin/auth/me')->assertOk()->assertJsonPath('data.twoFactorSetupRequired', true);
        $this->withToken($token)->getJson('/api/admin/dashboard')->assertForbidden()->assertJsonPath('code', 'two_factor_setup_required');

        // Roles outside the requirement are not blocked.
        $sales = User::factory()->create(['role' => 'sales']);
        $this->withToken($this->login($sales->email)['token'])->getJson('/api/admin/dashboard')->assertOk();
    }

    public function test_sign_in_needs_a_code_once_enabled_and_codes_cannot_be_replayed(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        [$secret] = $this->enable($admin);
        $this->assertNotSame($secret, $admin->fresh()->getRawOriginal('two_factor_secret'), 'secret is encrypted at rest');

        $first = $this->login($admin->email);
        $this->assertTrue($first['twoFactor']);
        $this->assertArrayNotHasKey('token', $first);

        $this->postJson('/api/admin/auth/two-factor-challenge', ['challenge' => $first['challenge'], 'code' => '000000'])->assertStatus(422);
        $this->postJson('/api/admin/auth/two-factor-challenge', ['challenge' => 'tampered', 'code' => '123456'])->assertStatus(422);

        // The code used at confirmation can't be used again; the next step's code works.
        $this->travel(31)->seconds();
        $code = Totp::at($secret, Totp::step());
        $token = $this->postJson('/api/admin/auth/two-factor-challenge', ['challenge' => $first['challenge'], 'code' => $code])->assertOk()->json('data.token');
        $this->withToken($token)->getJson('/api/admin/dashboard')->assertOk();

        $again = $this->login($admin->email);
        $this->postJson('/api/admin/auth/two-factor-challenge', ['challenge' => $again['challenge'], 'code' => $code])->assertStatus(422);
    }

    public function test_recovery_codes_work_once_and_attempts_are_capped(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        [, $codes] = $this->enable($admin);
        $this->assertCount(8, $codes);

        $c = $this->login($admin->email)['challenge'];
        $this->postJson('/api/admin/auth/two-factor-challenge', ['challenge' => $c, 'recovery_code' => strtolower($codes[0])])->assertOk();
        $c = $this->login($admin->email)['challenge'];
        $this->postJson('/api/admin/auth/two-factor-challenge', ['challenge' => $c, 'recovery_code' => $codes[0]])->assertStatus(422);
        $this->assertCount(7, $admin->fresh()->two_factor_recovery_codes);

        $c = $this->login($admin->email)['challenge'];
        foreach (range(1, 5) as $_) {
            $this->postJson('/api/admin/auth/two-factor-challenge', ['challenge' => $c, 'code' => '000000'])->assertStatus(422);
        }
        $this->postJson('/api/admin/auth/two-factor-challenge', ['challenge' => $c, 'recovery_code' => $codes[1]])
            ->assertStatus(422)->assertJsonPath('errors.code.0', 'This sign-in has expired. Please sign in again.');
    }

    public function test_challenge_expires_and_required_roles_cannot_turn_it_off_but_an_admin_can_reset_it(): void
    {
        $finance = User::factory()->create(['role' => 'finance']);
        config(['access.two_factor_required' => ['finance']]);
        [$secret] = $this->enable($finance);

        $c = $this->login($finance->email)['challenge'];
        $this->travel(6)->minutes();
        $this->postJson('/api/admin/auth/two-factor-challenge', ['challenge' => $c, 'code' => Totp::at($secret, Totp::step())])->assertStatus(422);

        $this->actingAs($finance, 'sanctum');
        $this->deleteJson('/api/admin/auth/two-factor', ['current_password' => 'password'])->assertStatus(422);

        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin, 'sanctum');
        $this->postJson("/api/admin/users/{$finance->id}/actions/reset-two-factor")->assertOk()->assertJsonPath('data.twoFactorEnabled', false);
        $this->assertTrue($this->login($finance->email)['user']['twoFactorSetupRequired']);
    }
}
