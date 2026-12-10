<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Notifications\SimpleMail;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Hiring pipeline: applied -> screening -> interview -> offer -> hired, or rejected. */
class ApplicationController extends Controller
{
    use Paginates;

    public function index(Request $request): JsonResponse
    {
        $query = Application::with('career:id,role,slug')->latest();
        $this->search($query, $request, ['name', 'email', 'reference']);
        $query->when($request->query('career'), fn ($q, $c) => $q->where('career_id', $c))
            ->when($request->query('stage'), fn ($q, $s) => $q->where('stage', $s))
            ->when($request->query('status', 'active'), fn ($q, $s) => $s === 'all' ? $q : $q->where('status', $s));

        return $this->paged($query, $request);
    }

    public function show(Application $application): JsonResponse
    {
        return response()->json(['data' => $application->load('career:id,role,slug')]);
    }

    public function cv(Application $application): StreamedResponse
    {
        abort_unless(Storage::disk('local')->exists($application->cv_path), 404);
        Audit::log('Application.cv_downloaded', $application);

        return Storage::disk('local')->download($application->cv_path, $application->cv_original_name);
    }

    public function advanceStage(Request $request, Application $application): JsonResponse
    {
        abort_if($application->status === 'rejected', 422, 'This application was rejected.');
        $stages = Application::STAGES;
        $current = array_search($application->stage, $stages, true);
        $to = $request->validate(['stage' => 'nullable|in:'.implode(',', $stages)])['stage'] ?? ($stages[$current + 1] ?? null);
        abort_unless($to && array_search($to, $stages, true) > $current, 422, 'Applications can only move forward.');
        $application->update(['stage' => $to]);
        Audit::log('Application.stage_changed', $application, ['to' => $to]);

        return response()->json(['data' => $application]);
    }

    public function scheduleInterview(Request $request, Application $application): JsonResponse
    {
        $data = $request->validate(['interview_at' => 'required|date|after:now', 'details' => 'nullable|string|max:2000', 'notify' => 'sometimes|boolean']);
        $at = Carbon::parse($data['interview_at']);
        $application->update(['interview_at' => $at, 'stage' => 'interview']);

        if ($request->boolean('notify', true)) {
            $role = $application->career->role;
            Notification::route('mail', $application->email)->notify(new SimpleMail(
                subject: "Interview for {$role} at Access PHS",
                greeting: "Hello {$application->name},",
                lines: [
                    "We'd like to invite you to interview for {$role}.",
                    'When: '.$at->timezone('Africa/Lagos')->format('l j F Y, g:ia').' (West Africa Time)',
                    $data['details'] ?? null,
                    'Reply to this email if you need a different time.',
                ],
                replyTo: config('accessphs.inboxes.hr'),
            ));
        }
        Audit::log('Application.interview_scheduled', $application, ['at' => $at->toIso8601String()]);

        return response()->json(['data' => $application]);
    }

    public function reject(Request $request, Application $application): JsonResponse
    {
        $data = $request->validate(['reason' => 'nullable|string|max:1000', 'notify' => 'sometimes|boolean']);
        $application->update(['status' => 'rejected', 'notes' => trim(($application->notes ?? '')."\nRejected: ".($data['reason'] ?? ''))]);
        if ($request->boolean('notify', true)) {
            Notification::route('mail', $application->email)->notify(new SimpleMail(
                subject: "Your application for {$application->career->role}",
                greeting: "Hello {$application->name},",
                lines: [
                    "Thank you for your interest in Access PHS and for the time you put into your application for {$application->career->role}.",
                    "After careful review we won't be moving forward this time. We'll keep your details on file and encourage you to apply for future roles.",
                ],
            ));
        }
        Audit::log('Application.rejected', $application);

        return response()->json(['data' => $application]);
    }
}
