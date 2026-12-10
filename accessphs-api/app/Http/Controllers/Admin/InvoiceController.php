<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Payment;
use App\Notifications\SimpleMail;
use App\Support\Audit;
use App\Support\Reference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

/**
 * Client invoices. Amounts are accepted and returned in major units (naira) as `amount`,
 * stored in kobo. Lifecycle: draft -> open (sent) -> paid, or void.
 */
class InvoiceController extends Controller
{
    use Paginates;

    public static function shape(Invoice $i): array
    {
        return [
            ...$i->only(['id', 'reference', 'client_id', 'description', 'currency', 'status', 'void_reason']),
            'displayStatus' => $i->publicStatus(),
            'amount' => $i->amount_minor / 100,
            'amountPaid' => $i->amount_paid_minor / 100,
            'amountDue' => $i->amountDueMinor() / 100,
            'issuedAt' => $i->issued_at?->toDateString(),
            'dueAt' => $i->due_at?->toDateString(),
            'payBy' => $i->pay_by?->toDateString(),
            'sentAt' => $i->sent_at?->toIso8601String(),
            'lastRemindedAt' => $i->last_reminded_at?->toIso8601String(),
            'paidAt' => $i->paid_at?->toIso8601String(),
            'client' => $i->relationLoaded('client') ? $i->client?->only(['id', 'name', 'billing_email']) : null,
            'payLink' => self::payLink($i),
        ];
    }

    private static function payLink(Invoice $i): string
    {
        return config('accessphs.site_url').'/make-payment?invoice='.urlencode($i->reference);
    }

    public function index(Request $request): JsonResponse
    {
        $query = Invoice::with('client:id,name,billing_email')->latest('issued_at')->latest('created_at');
        $this->search($query, $request, ['reference', 'description']);
        $query->when($request->query('status'), fn ($q, $s) => $s === 'overdue'
            ? $q->where('status', 'open')->whereDate('due_at', '<', today())
            : $q->where('status', $s))
            ->when($request->query('client'), fn ($q, $c) => $q->where('client_id', $c));

        return $this->paged($query, $request, fn (Invoice $i) => self::shape($i));
    }

    public function show(Invoice $invoice): JsonResponse
    {
        $invoice->load(['client', 'payments' => fn ($q) => $q->latest()]);

        return response()->json(['data' => [...self::shape($invoice), 'payments' => $invoice->payments]]);
    }

    public function stats(): JsonResponse
    {
        $sum = fn ($q) => (int) $q->sum(DB::raw('amount_minor - amount_paid_minor')) / 100;

        return response()->json(['data' => [
            'outstanding' => $sum(Invoice::where('status', 'open')),
            'overdue' => $sum(Invoice::where('status', 'open')->whereDate('due_at', '<', today())),
            'collectedThisMonth' => (int) Payment::where('status', 'success')->where('paid_at', '>=', now()->startOfMonth())->sum('amount_minor') / 100,
            'counts' => Invoice::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status'),
        ]]);
    }

    private function rules(bool $creating): array
    {
        $req = $creating ? 'required' : 'sometimes';

        return [
            'client_id' => [$req, 'exists:clients,id'],
            'description' => [$req, 'string', 'max:255'],
            'currency' => ['sometimes', 'in:NGN,USD,GHS,KES,ZAR'],
            'amount' => [$req, 'numeric', 'min:1', 'max:10000000000', 'decimal:0,2'],
            'issued_at' => ['sometimes', 'date'],
            'due_at' => [$req, 'date'],
            'pay_by' => ['nullable', 'date'],
        ];
    }

    private function columns(array $data): array
    {
        if (isset($data['amount'])) {
            $data['amount_minor'] = (int) round($data['amount'] * 100);
            unset($data['amount']);
        }

        return $data;
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->columns($request->validate($this->rules(true)));
        $window = config('accessphs.invoice_pay_window_days');
        $invoice = Invoice::create([
            'reference' => Reference::invoice(),
            'issued_at' => today(),
            'pay_by' => $window === null ? null : Carbon::parse($data['due_at'])->addDays((int) $window),
            ...$data,
            'status' => 'draft',
        ]);
        Audit::log('Invoice.created', $invoice, ['amount_minor' => $invoice->amount_minor]);

        return response()->json(['data' => self::shape($invoice->load('client'))], 201);
    }

    /** Drafts can change freely; once sent only dates and description can (amounts are fixed). */
    public function update(Request $request, Invoice $invoice): JsonResponse
    {
        abort_if(in_array($invoice->status, ['paid', 'void'], true), 422, "A {$invoice->status} invoice can't be edited.");
        $rules = $this->rules(false);
        if ($invoice->status !== 'draft') {
            unset($rules['amount'], $rules['client_id'], $rules['currency']);
        }
        $data = $this->columns($request->validate($rules));
        $invoice->update($data);
        Audit::log('Invoice.updated', $invoice, ['fields' => array_keys($data)]);

        return response()->json(['data' => self::shape($invoice->load('client'))]);
    }

    public function send(Invoice $invoice): JsonResponse
    {
        abort_unless(in_array($invoice->status, ['draft', 'open'], true), 422, "A {$invoice->status} invoice can't be sent.");
        $invoice->update(['status' => 'open', 'sent_at' => now()]);
        $this->email($invoice, reminder: false);
        Audit::log('Invoice.sent', $invoice);

        return response()->json(['data' => self::shape($invoice->load('client'))]);
    }

    public function sendReminder(Invoice $invoice): JsonResponse
    {
        abort_unless($invoice->status === 'open', 422, 'Only open invoices can be reminded.');
        abort_if($invoice->last_reminded_at?->gt(now()->subDay()), 429, 'A reminder was already sent in the last 24 hours.');
        $invoice->update(['last_reminded_at' => now()]);
        $this->email($invoice, reminder: true);
        Audit::log('Invoice.reminder_sent', $invoice);

        return response()->json(['data' => self::shape($invoice->load('client'))]);
    }

    /** Record a payment received outside Paystack (bank transfer, cheque). */
    public function markPaid(Request $request, Invoice $invoice): JsonResponse
    {
        abort_unless($invoice->status === 'open', 422, 'Only open invoices can be marked paid.');
        $data = $request->validate([
            'amount' => ['nullable', 'numeric', 'min:0.01', 'decimal:0,2'],
            'paid_at' => ['nullable', 'date', 'before_or_equal:now'],
            'method' => ['required', 'string', 'max:40'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);
        $amount = isset($data['amount']) ? (int) round($data['amount'] * 100) : $invoice->amountDueMinor();
        abort_if($amount > $invoice->amountDueMinor(), 422, 'That is more than the amount due.');

        DB::transaction(function () use ($invoice, $data, $amount, $request) {
            $paidAt = $data['paid_at'] ?? now();
            $invoice->payments()->create([
                'provider' => 'manual',
                'reference' => 'MAN-'.Str::upper(Str::ulid()),
                'status' => 'success',
                'amount_minor' => $amount,
                'currency' => $invoice->currency,
                'payer_email' => $invoice->client->billing_email,
                'channel' => $data['method'],
                'gateway_response' => $data['note'] ?? null,
                'paid_at' => $paidAt,
                'recorded_by' => $request->user()->id,
            ]);
            $invoice->applyPayment($amount, $paidAt);
        });
        Audit::log('Invoice.marked_paid', $invoice, ['amount_minor' => $amount, 'method' => $data['method']]);

        return response()->json(['data' => self::shape($invoice->refresh()->load('client'))]);
    }

    public function void(Request $request, Invoice $invoice): JsonResponse
    {
        abort_unless(in_array($invoice->status, ['draft', 'open'], true), 422, "A {$invoice->status} invoice can't be voided.");
        abort_if($invoice->amount_paid_minor > 0, 422, 'This invoice has payments against it; refund them first.');
        $reason = $request->validate(['reason' => 'required|string|max:255'])['reason'];
        $invoice->update(['status' => 'void', 'voided_at' => now(), 'void_reason' => $reason]);
        Audit::log('Invoice.voided', $invoice, ['reason' => $reason]);

        return response()->json(['data' => self::shape($invoice->load('client'))]);
    }

    private function email(Invoice $invoice, bool $reminder): void
    {
        $invoice->loadMissing('client');
        $amount = $invoice->currency.' '.number_format($invoice->amountDueMinor() / 100, 2);
        Notification::route('mail', $invoice->client->billing_email)->notify(new SimpleMail(
            subject: ($reminder ? 'Reminder: ' : '')."Invoice {$invoice->reference} from Access PHS ({$amount})",
            greeting: 'Hello '.($invoice->client->contact_name ?: $invoice->client->name).',',
            lines: [
                $reminder ? "This is a reminder that invoice {$invoice->reference} is awaiting payment." : "Here is invoice {$invoice->reference} for {$invoice->description}.",
                "Amount due: {$amount}. Due date: ".$invoice->due_at->format('j F Y').'.',
                'You can pay securely online by card, bank transfer or USSD through Paystack.',
            ],
            actionText: 'Pay invoice',
            actionUrl: self::payLink($invoice),
            replyTo: config('accessphs.inboxes.billing'),
        ));
    }
}
