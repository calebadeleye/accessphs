<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\User;
use App\Support\Audit;
use App\Support\Reference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Sales pipeline: new -> contacted -> qualified -> adopted, or closed at any point. */
class LeadController extends Controller
{
    use Paginates;

    public function index(Request $request): JsonResponse
    {
        $query = Lead::with('owner:id,name')->latest();
        $this->search($query, $request, ['name', 'organisation', 'email', 'reference']);
        $query->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('owner'), fn ($q, $o) => $q->where('owner_id', $o === 'me' ? $request->user()->id : $o));

        return $this->paged($query, $request);
    }

    public function show(Lead $lead): JsonResponse
    {
        return response()->json(['data' => $lead->load('owner:id,name')]);
    }

    /** Manual entry, e.g. a lead from a phone call or event. */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'organisation' => 'required|string|max:160',
            'email' => 'required|email:rfc|max:160',
            'phone' => 'nullable|string|max:40',
            'interest' => 'required|string|max:80',
            'facility_type' => 'nullable|string|max:80',
            'message' => 'nullable|string|max:4000',
            'source' => 'nullable|string|max:40',
        ]);
        $lead = Lead::create([...$data, 'reference' => Reference::make('ENQ', Lead::class), 'source' => $data['source'] ?? 'manual', 'consent_at' => now(), 'owner_id' => $request->user()->id]);
        Audit::log('Lead.created', $lead);

        return response()->json(['data' => $lead], 201);
    }

    public function update(Request $request, Lead $lead): JsonResponse
    {
        $lead->update($request->validate(['notes' => 'nullable|string|max:10000', 'phone' => 'nullable|string|max:40', 'interest' => 'sometimes|string|max:80']));
        Audit::log('Lead.updated', $lead);

        return response()->json(['data' => $lead]);
    }

    public function assignOwner(Request $request, Lead $lead): JsonResponse
    {
        $ownerId = $request->validate(['owner_id' => 'nullable|exists:users,id'])['owner_id'] ?? null;
        if ($ownerId) {
            abort_unless(User::find($ownerId)->canManage('leads'), 422, 'That person cannot manage leads.');
        }
        $lead->update(['owner_id' => $ownerId]);
        Audit::log('Lead.owner_assigned', $lead, ['owner_id' => $ownerId]);

        return response()->json(['data' => $lead->load('owner:id,name')]);
    }

    public function transition(Request $request, Lead $lead, string $status): JsonResponse
    {
        abort_unless($lead->canMoveTo($status), 422, "A {$lead->status} lead can't be marked {$status}.");
        $note = $request->validate(['note' => 'nullable|string|max:2000'])['note'] ?? null;
        $from = $lead->status;
        $lead->update([
            'status' => $status,
            'status_changed_at' => now(),
            'owner_id' => $lead->owner_id ?? $request->user()->id,
            'notes' => $note ? trim(($lead->notes ? $lead->notes."\n\n" : '').now()->format('Y-m-d').": {$note}") : $lead->notes,
        ]);
        Audit::log('Lead.status_changed', $lead, ['from' => $from, 'to' => $status]);

        return response()->json(['data' => $lead]);
    }
}
