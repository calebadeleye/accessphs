<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use App\Notifications\SimpleMail;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;

/** "Share your experience". Submissions wait for approval before they appear on the site. */
class TestimonialController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'organisation' => ['nullable', 'string', 'max:160'],
            'role' => ['nullable', 'string', 'max:120'],
            'audience' => ['required', 'in:PATIENT,HEALTHCARE'],
            'facilityType' => ['nullable', 'string', 'max:80'],
            'email' => ['required', 'email:rfc', 'max:160'],
            'quote' => ['required', 'string', 'min:20', 'max:1200'],
            'consent' => ['accepted'],
        ]);

        $t = Testimonial::create([
            'name' => $data['name'],
            'organisation' => $data['organisation'] ?? null,
            'role' => $data['role'] ?? null,
            'audience' => $data['audience'],
            'facility_type' => $data['facilityType'] ?? null,
            'email' => strtolower($data['email']),
            'quote' => $data['quote'],
            'consent_at' => now(),
        ]);

        Notification::route('mail', config('accessphs.inboxes.marketing'))->notify(new SimpleMail(
            subject: "Testimonial to review from {$t->name}",
            lines: ['"'.$t->quote.'"', trim("{$t->name}, {$t->role} {$t->organisation}", ', ')],
            actionText: 'Review',
            actionUrl: config('accessphs.admin_url').'/testimonials?status=pending',
        ));

        return response()->json(['data' => ['id' => (string) $t->id, 'status' => 'pending']], 201);
    }
}
