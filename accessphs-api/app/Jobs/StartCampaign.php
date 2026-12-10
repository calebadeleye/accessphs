<?php

namespace App\Jobs;

use App\Models\Campaign;
use App\Models\Contact;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;

/** Freezes the audience into recipient rows, then queues one send per recipient. */
class StartCampaign implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public function __construct(public int $campaignId) {}

    public function handle(): void
    {
        $campaign = DB::transaction(function () {
            $c = Campaign::lockForUpdate()->find($this->campaignId);
            if (! $c || ! in_array($c->status, ['scheduled', 'sending'], true) || $c->started_at) {
                return null; // already started, cancelled or deleted
            }
            $c->update(['status' => 'sending', 'started_at' => now()]);

            return $c;
        });
        if (! $campaign) {
            return;
        }

        $campaign->audienceQuery()->select('contacts.id', 'contacts.email')->orderBy('contacts.id')
            ->chunkById(500, function ($contacts) use ($campaign) {
                $now = now();
                DB::table('campaign_recipients')->insertOrIgnore($contacts->map(fn (Contact $c) => [
                    'campaign_id' => $campaign->id, 'contact_id' => $c->id, 'email' => $c->email,
                    'status' => 'pending', 'created_at' => $now, 'updated_at' => $now,
                ])->all());
            }, 'contacts.id', 'id');

        $count = $campaign->recipients()->count();
        $campaign->update(['recipients_count' => $count]);
        if ($count === 0) {
            $campaign->update(['status' => 'sent', 'finished_at' => now()]);

            return;
        }

        $campaign->recipients()->where('status', 'pending')->select('id')->orderBy('id')
            ->chunkById(1000, fn ($rows) => $rows->each(fn ($r) => SendCampaignEmail::dispatch($r->id)));
    }
}
