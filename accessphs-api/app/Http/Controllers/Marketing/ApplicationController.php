<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Career;
use App\Notifications\SimpleMail;
use App\Support\Reference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

/** Job applications with a CV upload, stored on the private disk (never publicly reachable). */
class ApplicationController extends Controller
{
    public function store(Request $request, string $slug): JsonResponse
    {
        $career = Career::where('slug', $slug)->firstOrFail();
        if (! $career->isAcceptingApplications()) {
            return response()->json(['message' => 'This role is no longer accepting applications.'], 410);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'linkedin' => ['nullable', 'url', 'max:255'],
            'coverLetter' => ['nullable', 'string', 'max:6000'],
            'cv' => ['required', 'file', 'mimes:pdf,doc,docx', 'max:'.config('accessphs.cv_max_kb')],
        ]);
        $email = strtolower($data['email']);

        if ($career->applications()->where('email', $email)->exists()) {
            throw ValidationException::withMessages(['email' => 'You have already applied for this role with this email.']);
        }

        $file = $request->file('cv');
        $path = $file->store("cvs/{$career->id}", 'local');

        $application = $career->applications()->create([
            'reference' => Reference::make('APP', Application::class),
            'name' => $data['name'],
            'email' => $email,
            'phone' => $data['phone'] ?? null,
            'linkedin' => $data['linkedin'] ?? null,
            'cover_letter' => $data['coverLetter'] ?? null,
            'cv_path' => $path,
            'cv_original_name' => str($file->getClientOriginalName())->limit(150, ''),
            'consent_at' => now(),
        ]);

        Notification::route('mail', $email)->notify(new SimpleMail(
            subject: "Application received: {$career->role}",
            greeting: "Hello {$application->name},",
            lines: [
                "Thank you for applying for {$career->role} at Access PHS. Your reference is {$application->reference}.",
                'We review every application and will contact you about next steps.',
            ],
            replyTo: config('accessphs.inboxes.hr'),
        ));
        Notification::route('mail', config('accessphs.inboxes.hr'))->notify(new SimpleMail(
            subject: "New application: {$career->role}",
            lines: ["{$application->name} <{$email}> applied ({$application->reference})."],
            actionText: 'Review application',
            actionUrl: config('accessphs.admin_url').'/applications/'.$application->id,
        ));

        return response()->json(['data' => ['id' => $application->id, 'reference' => $application->reference]], 201);
    }
}
