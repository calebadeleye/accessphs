<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/** Recipients managing their own subscription from the link in every campaign email. */
class UnsubscribeController extends Controller
{
    private function contact(string $token): Contact
    {
        abort_unless(strlen($token) === 48, 404);

        return Contact::where('unsubscribe_token', $token)->firstOrFail();
    }

    /** Masked so a forwarded link doesn't reveal the full address. */
    public function show(string $token): JsonResponse
    {
        $c = $this->contact($token);
        [$user, $domain] = explode('@', $c->email, 2);

        return response()->json(['data' => [
            'email' => mb_substr($user, 0, 2).str_repeat('•', max(1, min(6, mb_strlen($user) - 2))).'@'.$domain,
            'subscribed' => $c->status === 'subscribed',
        ]]);
    }

    public function unsubscribe(Request $request, string $token): JsonResponse
    {
        $reason = $request->validate(['reason' => ['nullable', 'string', 'max:250']])['reason'] ?? null;
        $this->contact($token)->unsubscribe($reason);

        return response()->json(['data' => ['subscribed' => false]]);
    }

    /** RFC 8058: mail providers POST here when the recipient clicks "Unsubscribe" in their inbox. */
    public function oneClick(string $token): Response
    {
        $this->contact($token)->unsubscribe('One-click unsubscribe from inbox');

        return response()->noContent();
    }

    /** Only the recipient (holding the link) can undo an unsubscribe; bounced addresses stay suppressed. */
    public function resubscribe(string $token): JsonResponse
    {
        $c = $this->contact($token);
        abort_if($c->status === 'bounced', 422, 'This address could not receive email, so it can’t be re-subscribed.');
        $c->update(['status' => 'subscribed', 'unsubscribed_at' => null, 'unsubscribe_reason' => null, 'consent_at' => now(), 'consent_note' => 'Re-subscribed from the unsubscribe page']);

        return response()->json(['data' => ['subscribed' => true]]);
    }
}
