<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\URL;

class Invoice extends Model
{
    use HasUlids, StoresUtc;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'issued_at' => 'date',
            'due_at' => 'date',
            'pay_by' => 'date',
            'sent_at' => 'datetime',
            'last_reminded_at' => 'datetime',
            'paid_at' => 'datetime',
            'voided_at' => 'datetime',
            'amount_minor' => 'integer',
            'amount_paid_minor' => 'integer',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function amountDueMinor(): int
    {
        return max(0, $this->amount_minor - $this->amount_paid_minor);
    }

    /** Status as the payer sees it: an open invoice past its payment window reads as "expired". */
    public function publicStatus(): string
    {
        if ($this->status === 'open' && $this->pay_by && $this->pay_by->endOfDay()->isPast()) {
            return 'expired';
        }

        return $this->status;
    }

    public function isPayableOnline(): bool
    {
        return $this->publicStatus() === 'open' && $this->amountDueMinor() > 0;
    }

    /** Applies a confirmed payment. Idempotency is the caller's job (see PaymentReconciler). */
    public function applyPayment(int $amountMinor, $paidAt): void
    {
        $this->amount_paid_minor += $amountMinor;
        if ($this->amountDueMinor() === 0) {
            $this->status = 'paid';
            $this->paid_at = $paidAt;
        }
        $this->save();
    }

    /** Shape returned by the public invoice lookup (website `Invoice` type). Amounts in major units. */
    public function toPublic(): array
    {
        $receipt = $this->status === 'paid'
            ? URL::signedRoute('invoices.receipt', ['invoice' => $this->id])
            : null;

        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'clientName' => $this->client->name,
            'description' => $this->description,
            'currency' => $this->currency,
            'amount' => $this->amount_minor / 100,
            'amountDue' => $this->amountDueMinor() / 100,
            'issuedAt' => $this->issued_at->toDateString(),
            'dueAt' => $this->due_at->toDateString(),
            'status' => $this->publicStatus(),
            'paidAt' => $this->paid_at?->toIso8601String(),
            'receiptUrl' => $receipt,
        ];
    }
}
