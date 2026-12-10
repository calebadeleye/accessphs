<?php

namespace App\Jobs;

use App\Mail\CampaignMail;
use App\Models\Campaign;
use App\Models\CampaignRecipient;
use App\Services\CampaignRenderer;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Middleware\RateLimited;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

class SendCampaignEmail implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $maxExceptions = 3;

    public function __construct(public int $recipientId) {}

    public function middleware(): array
    {
        return [new RateLimited('campaign-mail')];
    }

    public function backoff(): array
    {
        return [60, 300];
    }

    public function handle(CampaignRenderer $renderer): void
    {
        $r = CampaignRecipient::with(['campaign', 'contact'])->find($this->recipientId);
        if (! $r || $r->status !== 'pending') {
            return;
        }
        $campaign = $r->campaign;
        if ($campaign->status !== 'sending') {
            $r->update(['status' => 'skipped', 'error' => 'Campaign cancelled']);
            $this->finishIfDone($campaign);

            return;
        }
        // Checked at send time: someone may have unsubscribed after the campaign started.
        if (! $r->contact || $r->contact->status !== 'subscribed') {
            $r->update(['status' => 'skipped', 'error' => 'No longer subscribed']);
            $this->finishIfDone($campaign);

            return;
        }

        $rendered = $renderer->render($campaign->subject, $campaign->preheader, $campaign->body, $r->contact);
        Mail::to($r->contact->email, $r->contact->name)->send(new CampaignMail($rendered, $r->contact->unsubscribeUrl(), $r->contact->oneClickUrl(), $campaign->id));

        $r->update(['status' => 'sent', 'sent_at' => now(), 'error' => null]);
        Campaign::whereKey($campaign->id)->increment('sent_count');
        $this->finishIfDone($campaign);
    }

    public function failed(Throwable $e): void
    {
        $r = CampaignRecipient::with('campaign')->find($this->recipientId);
        if (! $r || $r->status !== 'pending') {
            return;
        }
        $r->update(['status' => 'failed', 'error' => Str::limit($e->getMessage(), 250)]);
        Campaign::whereKey($r->campaign_id)->increment('failed_count');
        $this->finishIfDone($r->campaign);
    }

    private function finishIfDone(Campaign $campaign): void
    {
        if (! $campaign->recipients()->where('status', 'pending')->exists()) {
            DB::table('campaigns')->where('id', $campaign->id)->where('status', 'sending')
                ->update(['status' => 'sent', 'finished_at' => now(), 'updated_at' => now()]);
        }
    }
}
