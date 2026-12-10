<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\StartCampaign;
use App\Mail\CampaignMail;
use App\Models\Campaign;
use App\Models\EmailTemplate;
use App\Services\CampaignRenderer;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class CampaignController extends Controller
{
    use Paginates;

    public function index(Request $request): JsonResponse
    {
        $query = Campaign::query()->with('author:id,name')->latest('id');
        $this->search($query, $request, ['name', 'subject']);
        $query->when($request->query('status'), fn ($q, $s) => $q->where('status', $s));

        return $this->paged($query, $request, fn (Campaign $c) => $c->makeHidden('body'));
    }

    public function show(Campaign $campaign): JsonResponse
    {
        return response()->json(['data' => $this->shape($campaign)]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'template_id' => ['nullable', 'integer', 'exists:email_templates,id'],
        ]);
        $t = isset($data['template_id']) ? EmailTemplate::find($data['template_id']) : null;
        $campaign = Campaign::create([
            'name' => $data['name'], 'subject' => $t?->subject, 'preheader' => $t?->preheader, 'body' => $t?->body,
            'audience' => ['lists' => [], 'tags' => [], 'sources' => [], 'all' => false], 'created_by' => $request->user()->id,
        ]);
        Audit::log('Campaign.created', $campaign);

        return response()->json(['data' => $this->shape($campaign->fresh())], 201);
    }

    public function update(Request $request, Campaign $campaign): JsonResponse
    {
        $this->ensureDraft($campaign);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'subject' => ['sometimes', 'nullable', 'string', 'max:150'],
            'preheader' => ['sometimes', 'nullable', 'string', 'max:150'],
            'body' => ['sometimes', 'nullable', 'string', 'max:50000'],
            'audience' => ['sometimes', 'array'],
            'audience.all' => ['boolean'],
            'audience.lists' => ['array'],
            'audience.lists.*' => ['integer', 'exists:contact_lists,id'],
            'audience.tags' => ['array'],
            'audience.tags.*' => ['string', 'max:40'],
            'audience.sources' => ['array'],
            'audience.sources.*' => ['in:manual,import,website'],
        ]);
        if (isset($data['audience'])) {
            $data['audience'] = ['all' => (bool) ($data['audience']['all'] ?? false), 'lists' => array_values(array_map('intval', $data['audience']['lists'] ?? [])), 'tags' => array_values($data['audience']['tags'] ?? []), 'sources' => array_values($data['audience']['sources'] ?? [])];
        }
        $campaign->update($data);
        Audit::log('Campaign.updated', $campaign, ['fields' => array_keys($data)]);

        return response()->json(['data' => $this->shape($campaign)]);
    }

    public function destroy(Campaign $campaign): JsonResponse
    {
        abort_unless($campaign->status === 'draft', 422, 'Only drafts can be deleted.');
        Audit::log('Campaign.deleted', $campaign);
        $campaign->delete();

        return response()->json(null, 204);
    }

    public function duplicate(Request $request, Campaign $campaign): JsonResponse
    {
        $copy = Campaign::create([
            ...$campaign->only(['subject', 'preheader', 'body', 'audience']),
            'name' => mb_substr('Copy of '.$campaign->name, 0, 120), 'created_by' => $request->user()->id,
        ]);
        Audit::log('Campaign.created', $copy, ['copied_from' => $campaign->id]);

        return response()->json(['data' => $this->shape($copy->fresh())], 201);
    }

    /** How many subscribed contacts an audience reaches (without saving it). */
    public function audienceCount(Request $request): JsonResponse
    {
        $a = $request->validate(['all' => ['boolean'], 'lists' => ['array'], 'lists.*' => ['integer'], 'tags' => ['array'], 'tags.*' => ['string'], 'sources' => ['array'], 'sources.*' => ['string']]);

        return response()->json(['data' => ['count' => (new Campaign(['audience' => $a]))->audienceQuery()->count()]]);
    }

    public function preview(Campaign $campaign, CampaignRenderer $renderer): JsonResponse
    {
        $r = $renderer->render((string) $campaign->subject, $campaign->preheader, (string) $campaign->body, CampaignRenderer::sampleContact());

        return response()->json(['data' => ['subject' => $r['subject'], 'preheader' => $r['preheader'], 'html' => $r['html']]]);
    }

    public function sendTest(Request $request, Campaign $campaign, CampaignRenderer $renderer): JsonResponse
    {
        $max = config('accessphs.campaigns.test_recipients_max');
        $data = $request->validate(['emails' => ['required', 'array', 'min:1', "max:{$max}"], 'emails.*' => ['email:rfc', 'max:160']], ['emails.max' => "Send a test to at most {$max} addresses."]);
        $this->ensureSendable($campaign);
        foreach ($data['emails'] as $email) {
            $r = $renderer->render('[Test] '.$campaign->subject, $campaign->preheader, $campaign->body, CampaignRenderer::sampleContact($email));
            Mail::to($email)->send(new CampaignMail($r));
        }
        Audit::log('Campaign.test_sent', $campaign, ['count' => count($data['emails'])]);

        return response()->json(['data' => ['message' => 'Test sent to '.implode(', ', $data['emails']).'.']]);
    }

    /** Send now (no `scheduled_at`) or at a future time. */
    public function schedule(Request $request, Campaign $campaign): JsonResponse
    {
        $this->ensureDraft($campaign);
        $data = $request->validate(['scheduled_at' => ['nullable', 'date', 'after:now']], ['scheduled_at.after' => 'Pick a time in the future.']);
        $this->ensureSendable($campaign);
        $count = $campaign->audienceQuery()->count();
        if ($count === 0) {
            throw ValidationException::withMessages(['audience' => 'No subscribed contacts match this audience.']);
        }
        $campaign->update(['status' => 'scheduled', 'scheduled_at' => $data['scheduled_at'] ?? now(), 'recipients_count' => $count]);
        Audit::log(empty($data['scheduled_at']) ? 'Campaign.sent' : 'Campaign.scheduled', $campaign, ['audience' => $count]);
        if (empty($data['scheduled_at'])) {
            StartCampaign::dispatch($campaign->id);
        }

        return response()->json(['data' => $this->shape($campaign->fresh())]);
    }

    /** Scheduled → back to draft. Sending → stop: emails not yet sent are skipped. */
    public function cancel(Campaign $campaign): JsonResponse
    {
        DB::transaction(function () use ($campaign) {
            $c = Campaign::lockForUpdate()->find($campaign->id);
            if ($c->status === 'scheduled' && ! $c->started_at) {
                $c->update(['status' => 'draft', 'scheduled_at' => null]);
            } elseif (in_array($c->status, ['scheduled', 'sending'], true)) {
                $c->update(['status' => 'cancelled', 'finished_at' => now()]);
                $c->recipients()->where('status', 'pending')->update(['status' => 'skipped', 'error' => 'Campaign cancelled']);
            } else {
                abort(422, 'This campaign has already finished.');
            }
        });
        Audit::log('Campaign.cancelled', $campaign);

        return response()->json(['data' => $this->shape($campaign->fresh())]);
    }

    public function recipients(Request $request, Campaign $campaign): JsonResponse
    {
        $query = $campaign->recipients()->latest('id');
        $this->search($query, $request, ['email']);
        $query->when($request->query('status'), fn ($q, $s) => $q->where('status', $s));

        return $this->paged($query, $request);
    }

    private function shape(Campaign $c): array
    {
        $c->loadMissing('author:id,name');
        $byStatus = $c->recipients()->select('status', DB::raw('count(*) as n'))->groupBy('status')->pluck('n', 'status');

        return [...$c->toArray(), 'progress' => [
            'pending' => (int) ($byStatus['pending'] ?? 0), 'sent' => (int) ($byStatus['sent'] ?? 0),
            'failed' => (int) ($byStatus['failed'] ?? 0), 'skipped' => (int) ($byStatus['skipped'] ?? 0),
        ]];
    }

    private function ensureDraft(Campaign $c): void
    {
        abort_unless($c->status === 'draft', 422, $c->status === 'scheduled' ? 'Unschedule this campaign before changing it.' : 'This campaign has been sent and can no longer be changed. Duplicate it instead.');
    }

    private function ensureSendable(Campaign $c): void
    {
        $missing = array_filter(['subject' => blank($c->subject) ? 'Add a subject line.' : null, 'body' => blank($c->body) ? 'Write the email first.' : null]);
        if ($missing) {
            throw ValidationException::withMessages($missing);
        }
    }
}
