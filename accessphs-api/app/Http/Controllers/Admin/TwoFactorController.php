<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\SimpleMail;
use App\Support\Audit;
use App\Support\Totp;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Two-factor sign-in with an authenticator app, plus one-time recovery codes.
 *
 * Sign-in: when the password is right and two-factor is on, /auth/login returns a short-lived
 * encrypted challenge instead of a token; /auth/two-factor-challenge swaps it, with a code, for a token.
 */
class TwoFactorController extends Controller
{
    public const CHALLENGE_MINUTES = 5;

    public const MAX_ATTEMPTS = 5;

    /** Issued by AuthController::login when the account has two-factor on. */
    public static function challengeFor(User $user): string
    {
        Cache::forget(self::attemptsKey($user));

        return Crypt::encryptString(json_encode(['uid' => $user->id, 'exp' => now()->addMinutes(self::CHALLENGE_MINUTES)->timestamp]));
    }

    public function challenge(Request $request): JsonResponse
    {
        $data = $request->validate([
            'challenge' => 'required|string',
            'code' => 'nullable|string|max:12|required_without:recovery_code',
            'recovery_code' => 'nullable|string|max:40',
            'device' => 'nullable|string|max:80',
        ]);
        $expired = ValidationException::withMessages(['code' => 'This sign-in has expired. Please sign in again.']);

        try {
            $payload = json_decode(Crypt::decryptString($data['challenge']), true, flags: JSON_THROW_ON_ERROR);
        } catch (\Throwable) {
            throw $expired;
        }
        $user = User::find($payload['uid'] ?? null);
        if (! $user || ($payload['exp'] ?? 0) < now()->timestamp || ! $user->isActive() || ! $user->hasTwoFactor()) {
            throw $expired;
        }
        // Wrong codes are capped per challenge; after that the password must be entered again.
        if (Cache::get(self::attemptsKey($user), 0) >= self::MAX_ATTEMPTS) {
            throw $expired;
        }

        $method = null;
        if (! empty($data['code'])) {
            $step = Totp::verify($user->two_factor_secret, $data['code'], $user->two_factor_last_step);
            if ($step !== null) {
                $user->forceFill(['two_factor_last_step' => $step])->save();
                $method = 'app';
            }
        } elseif ($this->useRecoveryCode($user, $data['recovery_code'])) {
            $method = 'recovery_code';
        }

        if (! $method) {
            Cache::put(self::attemptsKey($user), Cache::get(self::attemptsKey($user), 0) + 1, now()->addMinutes(self::CHALLENGE_MINUTES));
            Audit::log('auth.two_factor_failed', $user);
            throw ValidationException::withMessages([empty($data['code']) ? 'recovery_code' : 'code' => 'That code is not valid. Check your authenticator app and try again.']);
        }

        Cache::forget(self::attemptsKey($user));

        return AuthController::issueToken($user, $data['device'] ?? null, ['two_factor' => $method]);
    }

    /** Step 1 of setup: a fresh secret, not active until confirmed with a code. */
    public function start(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_if($user->hasTwoFactor(), 422, 'Two-factor sign-in is already on. Turn it off first to move it to a new device.');
        $secret = Totp::generateSecret();
        $user->forceFill(['two_factor_secret' => $secret, 'two_factor_confirmed_at' => null, 'two_factor_recovery_codes' => null])->save();

        return response()->json(['data' => [
            'secret' => trim(chunk_split($secret, 4, ' ')),
            'uri' => Totp::uri($secret, $user->email, config('app.name', 'Access PHS')),
        ]]);
    }

    /** Step 2: prove the app is set up; returns recovery codes (shown once). */
    public function confirm(Request $request): JsonResponse
    {
        $user = $request->user();
        $code = $request->validate(['code' => 'required|string|max:12'])['code'];
        abort_if($user->hasTwoFactor(), 422, 'Two-factor sign-in is already on.');
        abort_unless($user->two_factor_secret, 422, 'Start the setup again.');

        $step = Totp::verify($user->two_factor_secret, $code);
        if ($step === null) {
            throw ValidationException::withMessages(['code' => 'That code is not valid. Check the time on your phone is set automatically, then try the newest code.']);
        }
        $codes = self::newRecoveryCodes();
        $user->forceFill(['two_factor_confirmed_at' => now(), 'two_factor_last_step' => $step, 'two_factor_recovery_codes' => array_map(self::hashCode(...), $codes)])->save();
        Audit::log('auth.two_factor_enabled', $user);
        $this->notifyChange($user, 'Two-factor sign-in was turned on for your Access PHS back-office account.');

        return response()->json(['data' => ['recoveryCodes' => $codes, 'user' => AuthController::profile($user)]]);
    }

    public function regenerateRecoveryCodes(Request $request): JsonResponse
    {
        $request->validate(['current_password' => 'required|current_password:sanctum']);
        $user = $request->user();
        abort_unless($user->hasTwoFactor(), 422, 'Two-factor sign-in is off.');
        $codes = self::newRecoveryCodes();
        $user->forceFill(['two_factor_recovery_codes' => array_map(self::hashCode(...), $codes)])->save();
        Audit::log('auth.two_factor_recovery_codes_regenerated', $user);

        return response()->json(['data' => ['recoveryCodes' => $codes]]);
    }

    public function disable(Request $request): JsonResponse
    {
        $request->validate(['current_password' => 'required|current_password:sanctum']);
        $user = $request->user();
        abort_unless($user->hasTwoFactor(), 422, 'Two-factor sign-in is already off.');
        abort_if($user->requiresTwoFactor(), 422,
            'Your role requires two-factor sign-in. To move it to a new phone, ask an administrator to reset it, then set it up again.');
        self::clear($user);
        Audit::log('auth.two_factor_disabled', $user);
        $this->notifyChange($user, 'Two-factor sign-in was turned off for your Access PHS back-office account.');

        return response()->json(['data' => AuthController::profile($user)]);
    }

    public static function clear(User $user): void
    {
        $user->forceFill(['two_factor_secret' => null, 'two_factor_recovery_codes' => null, 'two_factor_confirmed_at' => null, 'two_factor_last_step' => null])->save();
    }

    private function useRecoveryCode(User $user, ?string $code): bool
    {
        $hash = self::hashCode((string) $code);
        $remaining = $user->two_factor_recovery_codes ?? [];
        foreach ($remaining as $i => $stored) {
            if (hash_equals($stored, $hash)) {
                unset($remaining[$i]);
                $user->forceFill(['two_factor_recovery_codes' => array_values($remaining)])->save();

                return true;
            }
        }

        return false;
    }

    /** Eight codes like 7KQ2-M9XD; stored only as SHA-256 hashes of the normalised code. */
    private static function newRecoveryCodes(): array
    {
        return collect(range(1, 8))->map(function () {
            $c = Str::upper(Str::random(8));
            $c = strtr($c, ['0' => '8', 'O' => 'P', '1' => '7', 'I' => 'J', 'L' => 'M']);

            return substr($c, 0, 4).'-'.substr($c, 4);
        })->all();
    }

    private static function hashCode(string $code): string
    {
        return hash('sha256', strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $code)));
    }

    private static function attemptsKey(User $user): string
    {
        return "2fa-attempts:{$user->id}";
    }

    private function notifyChange(User $user, string $line): void
    {
        $user->notify(new SimpleMail(
            subject: 'Security change on your Access PHS account',
            greeting: "Hello {$user->name},",
            lines: [$line, 'If this wasn’t you, contact an administrator straight away.'],
        ));
    }
}
