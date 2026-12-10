<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Notifications\SimpleMail;
use App\Support\Reference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;

/** Contact / "Book a demo" form. Stores the lead, acknowledges the visitor and alerts sales. */
class LeadController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'organisation' => ['required', 'string', 'max:160'],
            'email' => ['required', 'email:rfc', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'interest' => ['required', 'string', 'max:80'],
            'facilityType' => ['nullable', 'string', 'max:80'],
            'message' => ['nullable', 'string', 'max:4000'],
            'consent' => ['accepted'],
            'source' => ['nullable', 'string', 'max:40'],
        ], [
            'consent.accepted' => 'We need your consent to store and reply to your enquiry.',
        ]);

        $lead = Lead::create([
            'reference' => Reference::make('ENQ', Lead::class),
            'name' => $data['name'],
            'organisation' => $data['organisation'],
            'email' => strtolower($data['email']),
            'phone' => $data['phone'] ?? null,
            'interest' => $data['interest'],
            'facility_type' => $data['facilityType'] ?? null,
            'message' => $data['message'] ?? null,
            'source' => $data['source'] ?? 'contact_form',
            'consent_at' => now(),
            'ip' => $request->ip(),
        ]);

        Notification::route('mail', $lead->email)->notify(new SimpleMail(
            subject: "We've received your enquiry ({$lead->reference})",
            greeting: "Hello {$lead->name},",
            lines: [
                'Thank you for contacting Access PHS. Our team will reply within one working day.',
                "Your reference is {$lead->reference}. Reply to this email if you'd like to add anything.",
            ],
            replyTo: config('accessphs.inboxes.sales'),
        ));
        Notification::route('mail', config('accessphs.inboxes.sales'))->notify(new SimpleMail(
            subject: "New enquiry: {$lead->organisation} ({$lead->interest})",
            lines: [
                "{$lead->name} <{$lead->email}>".($lead->phone ? ", {$lead->phone}" : ''),
                'Organisation: '.$lead->organisation.($lead->facility_type ? " ({$lead->facility_type})" : ''),
                'Interested in: '.$lead->interest,
                $lead->message ? 'Message: '.$lead->message : null,
                'Reference: '.$lead->reference,
            ],
            actionText: 'Open in back office',
            actionUrl: config('accessphs.admin_url').'/leads/'.$lead->id,
            replyTo: $lead->email,
        ));

        return response()->json(['data' => ['id' => $lead->id, 'reference' => $lead->reference]], 201);
    }
}
