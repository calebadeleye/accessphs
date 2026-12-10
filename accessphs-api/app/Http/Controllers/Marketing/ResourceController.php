<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Models\Resource;
use App\Notifications\SimpleMail;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\Response;

/** Gated downloads: capture who asked, then email a time-limited signed link. */
class ResourceController extends Controller
{
    public function requestDownload(Request $request, string $slug): JsonResponse
    {
        $resource = Resource::where('slug', $slug)->where('published', true)->firstOrFail();
        $data = $request->validate([
            'email' => ['required', 'email:rfc', 'max:160'],
            'name' => ['nullable', 'string', 'max:120'],
            'organisation' => ['nullable', 'string', 'max:160'],
        ]);

        $resource->downloadRequests()->create([...$data, 'email' => strtolower($data['email']), 'ip' => $request->ip()]);
        $hours = config('accessphs.resource_link_hours');
        $link = URL::temporarySignedRoute('resources.file', now()->addHours($hours), ['resource' => $resource->slug]);

        Notification::route('mail', $data['email'])->notify(new SimpleMail(
            subject: "Your download: {$resource->title}",
            lines: ["Here is the {$resource->type} you asked for. The link works for {$hours} hours."],
            actionText: 'Download '.$resource->title,
            actionUrl: $link,
        ));

        return response()->json(['data' => ['sent' => true]], 202);
    }

    /** Serves the file: open resources directly, gated ones only through a valid signed link. */
    public function file(Request $request, string $slug): Response
    {
        $resource = Resource::where('slug', $slug)->where('published', true)->firstOrFail();
        abort_if($resource->access === 'GATED' && ! $request->hasValidSignature(), 403, 'This download link has expired. Request a new one on the website.');

        $resource->increment('downloads');
        if ($resource->file_url) {
            return redirect()->away($resource->file_url);
        }
        abort_unless($resource->file_path && Storage::disk('local')->exists($resource->file_path), 404);

        return Storage::disk('local')->download($resource->file_path, str($resource->title)->slug().'.'.pathinfo($resource->file_path, PATHINFO_EXTENSION));
    }
}
