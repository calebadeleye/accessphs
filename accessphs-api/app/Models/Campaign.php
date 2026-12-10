<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Campaign extends Model
{
    use StoresUtc;

    protected $fillable = ['name', 'subject', 'preheader', 'body', 'audience', 'status', 'scheduled_at', 'started_at', 'finished_at', 'recipients_count', 'sent_count', 'failed_count', 'created_by'];

    protected function casts(): array
    {
        return ['audience' => 'array', 'scheduled_at' => 'datetime', 'started_at' => 'datetime', 'finished_at' => 'datetime'];
    }

    public function recipients(): HasMany
    {
        return $this->hasMany(CampaignRecipient::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function isEditable(): bool
    {
        return in_array($this->status, ['draft', 'scheduled'], true);
    }

    /** Subscribed contacts matching the audience: in any chosen list OR with any chosen tag, then limited to the chosen sources. */
    public function audienceQuery(): Builder
    {
        $a = $this->audience ?? [];
        $lists = array_filter($a['lists'] ?? []);
        $tags = array_filter($a['tags'] ?? []);
        $sources = array_filter($a['sources'] ?? []);
        $all = (bool) ($a['all'] ?? false);

        $q = Contact::query()->subscribed();
        if (! $all) {
            if (! $lists && ! $tags) {
                return $q->whereRaw('1 = 0');
            }
            $q->where(function (Builder $w) use ($lists, $tags) {
                if ($lists) {
                    $w->orWhereHas('lists', fn ($l) => $l->whereIn('contact_lists.id', $lists));
                }
                foreach ($tags as $tag) {
                    $w->orWhereJsonContains('tags', $tag);
                }
            });
        }
        if ($sources) {
            $q->whereIn('source', $sources);
        }

        return $q;
    }
}
