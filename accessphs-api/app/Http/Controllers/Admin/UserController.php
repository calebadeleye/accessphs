<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\SetPasswordLink;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/** Staff accounts. Admins invite people; nobody sets someone else's password. */
class UserController extends Controller
{
    use Paginates;

    private function roles(): array
    {
        return array_keys(config('access.roles'));
    }

    public function index(Request $request): JsonResponse
    {
        $query = User::query()->orderBy('name');
        $this->search($query, $request, ['name', 'email']);
        $query->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('role'), fn ($q, $r) => $q->where('role', $r));

        return $this->paged($query, $request, fn (User $u) => AuthController::profile($u));
    }

    public function stats(): JsonResponse
    {
        return response()->json(['data' => [
            'total' => User::count(),
            'byStatus' => User::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status'),
            'byRole' => User::selectRaw('role, count(*) as n')->groupBy('role')->pluck('n', 'role'),
        ]]);
    }

    public function roleList(): JsonResponse
    {
        return response()->json(['data' => collect(config('access.roles'))->map(fn ($r, $key) => ['id' => $key, ...$r])->values()]);
    }

    /** Invite: creates an inactive account and emails a set-password link (valid 72 hours). */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email:rfc|max:160|unique:users,email',
            'role' => ['required', Rule::in($this->roles())],
            'phone' => 'nullable|string|max:40',
        ]);
        $user = User::create([...$data, 'email' => strtolower($data['email']), 'password' => Str::random(48), 'status' => 'invited', 'invited_at' => now()]);
        $this->sendInvite($user);
        Audit::log('User.invited', $user, ['role' => $user->role]);

        return response()->json(['data' => AuthController::profile($user)], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $data = $request->validate(['name' => 'sometimes|string|max:120', 'phone' => 'nullable|string|max:40']);
        $user->update($data);
        Audit::log('User.updated', $user, ['fields' => array_keys($data)]);

        return response()->json(['data' => AuthController::profile($user)]);
    }

    public function changeRole(Request $request, User $user): JsonResponse
    {
        $role = $request->validate(['role' => ['required', Rule::in($this->roles())]])['role'];
        $this->guardLastAdmin($user, $role === 'admin');
        $from = $user->role;
        $user->update(['role' => $role]);
        Audit::log('User.role_changed', $user, ['from' => $from, 'to' => $role]);

        return response()->json(['data' => AuthController::profile($user)]);
    }

    public function suspend(Request $request, User $user): JsonResponse
    {
        abort_if($user->is($request->user()), 422, 'You cannot suspend yourself.');
        $this->guardLastAdmin($user, false);
        $user->update(['status' => 'suspended']);
        $user->tokens()->delete();
        Audit::log('User.suspended', $user);

        return response()->json(['data' => AuthController::profile($user)]);
    }

    public function reinstate(User $user): JsonResponse
    {
        abort_unless($user->status === 'suspended', 422, 'Only suspended users can be reinstated.');
        $user->update(['status' => 'active']);
        Audit::log('User.reinstated', $user);

        return response()->json(['data' => AuthController::profile($user)]);
    }

    /** Emails the user a reset link (or re-sends the invite if they never accepted). Signs them out everywhere. */
    public function resetPassword(User $user): JsonResponse
    {
        if ($user->status === 'invited') {
            $this->sendInvite($user);
        } else {
            Password::broker('users')->sendResetLink(['email' => $user->email]);
            $user->tokens()->delete();
        }
        Audit::log('User.password_reset_sent', $user);

        return response()->json(['data' => ['sent' => true]], 202);
    }

    /** For a lost phone: clears two-factor so the person can sign in with their password and set it up again. */
    public function resetTwoFactor(Request $request, User $user): JsonResponse
    {
        abort_if($user->is($request->user()), 422, 'Use your own profile to change your two-factor sign-in.');
        abort_unless($user->hasTwoFactor(), 422, 'Two-factor sign-in is not on for this person.');
        TwoFactorController::clear($user);
        $user->tokens()->delete();
        Audit::log('User.two_factor_reset', $user);

        return response()->json(['data' => AuthController::profile($user)]);
    }

    private function sendInvite(User $user): void
    {
        $token = Password::broker('invites')->createToken($user);
        $user->notify(new SetPasswordLink($token, invite: true));
    }

    /** There must always be at least one active admin. */
    private function guardLastAdmin(User $user, bool $staysAdmin): void
    {
        if ($user->role === 'admin' && ! $staysAdmin && User::where('role', 'admin')->where('status', 'active')->count() <= 1) {
            abort(422, 'There must be at least one active administrator.');
        }
    }
}
