<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Str;

/** Someone who agreed to receive Access PHS marketing email. */
class Contact extends Model
{
    use StoresUtc;

    protected $fillable = ['email', 'name', 'organisation', 'tags', 'status', 'source', 'consent_at', 'consent_note', 'unsubscribed_at', 'unsubscribe_reason'];

    protected $hidden = ['unsubscribe_token'];

    protected function casts(): array
    {
        return ['tags' => 'array', 'consent_at' => 'datetime', 'unsubscribed_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::creating(function (Contact $c) {
            $c->email = strtolower(trim($c->email));
            $c->unsubscribe_token ??= Str::random(48);
        });
    }

    public function lists(): BelongsToMany
    {
        return $this->belongsToMany(ContactList::class);
    }

    public function scopeSubscribed(Builder $q): Builder
    {
        return $q->where('status', 'subscribed');
    }

    public function firstName(): string
    {
        return $this->name ? Str::before(trim($this->name), ' ') : '';
    }

    public function unsubscribe(?string $reason = null): void
    {
        if ($this->status !== 'unsubscribed') {
            $this->update(['status' => 'unsubscribed', 'unsubscribed_at' => now(), 'unsubscribe_reason' => $reason ? Str::limit($reason, 250) : null]);
        }
    }

    /** The website page where a recipient confirms they want no more email. */
    public function unsubscribeUrl(): string
    {
        return config('accessphs.site_url').'/unsubscribe?token='.$this->unsubscribe_token;
    }

    /** RFC 8058 one-click endpoint, called by mail providers (Gmail, Yahoo, Outlook) directly. */
    public function oneClickUrl(): string
    {
        return url('/api/marketing/unsubscribe/'.$this->unsubscribe_token.'/one-click');
    }
}
