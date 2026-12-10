<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Illuminate\Validation\ValidationException;

/** Staff sign-in with bearer tokens (Sanctum). Tokens expire (config/sanctum.php `expiration`). */
class AuthController extends Controller
{
    public static function profile(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'role' => $user->role,
            'status' => $user->status,
            'areas' => $user->areas(),
            'lastLoginAt' => $user->last_login_at?->toIso8601String(),
        ];
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => 'required|email', 'password' => 'required|string', 'device' => 'nullable|string|max:80']);
        $user = User::where('email', strtolower($data['email']))->first();

        // One message for every failure, so emails can't be probed.
        if (! $user || ! Hash::check($data['password'], $user->password) || ! $user->isActive()) {
            Audit::log('auth.login_failed', null, ['email' => strtolower($data['email'])]);
            throw ValidationException::withMessages(['email' => 'These credentials do not match an active account.']);
        }

        $user->forceFill(['last_login_at' => now()])->save();
        $token = $user->createToken($data['device'] ?? 'back-office')->plainTextToken;
        auth()->setUser($user);
        Audit::log('auth.login', $user);

        return response()->json(['data' => ['token' => $token, 'user' => self::profile($user)]]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(null, 204);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['data' => self::profile($request->user())]);
    }

    public function updateMe(Request $request): JsonResponse
    {
        $data = $request->validate(['name' => 'sometimes|string|max:120', 'phone' => 'nullable|string|max:40']);
        $request->user()->update($data);

        return $this->me($request);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => 'required|current_password:sanctum',
            'password' => ['required', 'confirmed', PasswordRule::min(10)->mixedCase()->numbers()->uncompromised()],
        ]);
        $user = $request->user();
        $user->update(['password' => $data['password']]);
        // Sign out every other device.
        $user->tokens()->where('id', '!=', $user->currentAccessToken()->id)->delete();
        Audit::log('auth.password_changed', $user);

        return response()->json(['data' => ['changed' => true]]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate(['email' => 'required|email']);
        $user = User::where('email', strtolower($request->input('email')))->where('status', 'active')->first();
        if ($user) {
            Password::broker('users')->sendResetLink(['email' => $user->email]);
        }

        // Same answer either way.
        return response()->json(['data' => ['message' => 'If that email belongs to an active account, a reset link is on its way.']], 202);
    }

    /** Completes both a password reset and an invite (invited users become active). */
    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => 'required|string',
            'email' => 'required|email',
            'password' => ['required', 'confirmed', PasswordRule::min(10)->mixedCase()->numbers()->uncompromised()],
        ]);
        $user = User::where('email', strtolower($data['email']))->first();
        $broker = $user?->status === 'invited' ? 'invites' : 'users';

        $status = Password::broker($broker)->reset(
            ['email' => strtolower($data['email']), 'token' => $data['token'], 'password' => $data['password']],
            function (User $user, string $password) {
                if ($user->status === 'suspended') {
                    return;
                }
                $user->forceFill(['password' => $password, 'status' => 'active', 'email_verified_at' => $user->email_verified_at ?? now()])->save();
                $user->tokens()->delete();
                auth()->setUser($user);
                Audit::log('auth.password_set', $user);
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['token' => 'This link is invalid or has expired. Ask for a new one.']);
        }

        return response()->json(['data' => ['reset' => true]]);
    }
}
