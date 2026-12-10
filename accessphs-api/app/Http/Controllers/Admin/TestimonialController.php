<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use App\Services\SiteRevalidator;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Moderation queue: nothing visitors submit is published until approved. */
class TestimonialController extends Controller
{
    use Paginates;

    public function index(Request $request): JsonResponse
    {
        $query = Testimonial::latest();
        $this->search($query, $request, ['name', 'organisation', 'quote']);
        $query->when($request->query('status', 'pending'), fn ($q, $s) => $s === 'all' ? $q : $q->where('status', $s));

        // Moderators may see the submitter's email to verify them.
        return $this->paged($query, $request, fn (Testimonial $t) => $t->makeVisible('email'));
    }

    public function approve(Request $request, Testimonial $testimonial): JsonResponse
    {
        // Light edits (typos, trimming) are allowed when approving.
        $edits = $request->validate(['quote' => 'sometimes|string|min:20|max:1200', 'name' => 'sometimes|string|max:120', 'organisation' => 'nullable|string|max:160', 'role' => 'nullable|string|max:120']);
        $testimonial->update([...$edits, 'status' => 'approved', 'reviewed_by' => $request->user()->id, 'reviewed_at' => now(), 'rejection_reason' => null]);
        Audit::log('Testimonial.approved', $testimonial, $edits ? ['edited' => array_keys($edits)] : []);
        SiteRevalidator::tags('testimonials');

        return response()->json(['data' => $testimonial]);
    }

    public function reject(Request $request, Testimonial $testimonial): JsonResponse
    {
        $reason = $request->validate(['reason' => 'nullable|string|max:255'])['reason'] ?? null;
        $wasLive = $testimonial->status === 'approved';
        $testimonial->update(['status' => 'rejected', 'reviewed_by' => $request->user()->id, 'reviewed_at' => now(), 'rejection_reason' => $reason]);
        Audit::log('Testimonial.rejected', $testimonial);
        if ($wasLive) {
            SiteRevalidator::tags('testimonials');
        }

        return response()->json(['data' => $testimonial]);
    }
}
