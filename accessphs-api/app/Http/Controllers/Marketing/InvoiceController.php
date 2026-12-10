<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Payment;
use App\Notifications\SimpleMail;
use App\Services\PaymentReconciler;
use App\Services\Paystack;
use App\Support\Reference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

/** "Make a payment": find an invoice, pay it through Paystack, then confirm the result. */
class InvoiceController extends Controller
{
    /**
     * "Don't have the number?": emails the client's billing address a list of its open invoices with
     * pay links. The response is the same whether or not the address is known, and nothing is shown on
     * screen, so it reveals nothing to someone who isn't the client.
     */
    public function emailLinks(Request $request): JsonResponse
    {
        $email = strtolower($request->validate(['email' => ['required', 'email:rfc', 'max:160']])['email']);
        $invoices = Invoice::with('client')->whereHas('client', fn ($q) => $q->whereRaw('lower(billing_email) = ?', [$email]))
            ->where('status', 'open')->orderBy('due_at')->limit(20)->get()
            ->filter(fn (Invoice $i) => $i->isPayableOnline());

        if ($invoices->isNotEmpty()) {
            $lines = $invoices->map(fn (Invoice $i) => sprintf('%s: %s %s due %s. Pay: %s',
                $i->reference, $i->currency, number_format($i->amountDueMinor() / 100, 2), $i->due_at->format('j M Y'),
                config('accessphs.site_url').'/make-payment?invoice='.urlencode($i->reference)))->values()->all();
            Notification::route('mail', $email)->notify(new SimpleMail(
                subject: $invoices->count() === 1 ? 'Your Access PHS invoice' : "Your {$invoices->count()} open Access PHS invoices",
                lines: ['You asked for the invoices billed to this address. Open the link next to an invoice to pay it online.', ...$lines, 'Didn’t ask for this? You can ignore this email.'],
                replyTo: config('accessphs.inboxes.billing'),
            ));
        }

        return response()->json(['data' => ['message' => 'If that address has open invoices, we’ve emailed the list to it. Check your inbox in a minute.']], 202);
    }

    public function lookup(Request $request): JsonResponse
    {
        $data = $request->validate([
            'reference' => ['required', 'string', 'max:40'],
            'email' => ['nullable', 'email:rfc'],
        ]);
        $ref = Reference::parseInvoice($data['reference']);
        $invoice = null;
        if ($ref['exact'] || $ref['like']) {
            $matches = Invoice::with('client')->where('status', '!=', 'draft')
                ->where(fn ($q) => $ref['like'] ? $q->where('reference', 'like', $ref['like']) : $q->whereIn('reference', $ref['exact']))
                ->limit(2)->get();
            // Without the year, two invoices could share number and ending: then ask for the full number.
            $invoice = $matches->count() === 1 ? $matches->first() : null;
        }

        // The same 404 whether the number or the email is wrong, so neither can be probed.
        if (! $invoice || (isset($data['email']) && strcasecmp($invoice->client->billing_email, $data['email']) !== 0)) {
            return response()->json(['message' => 'Invoice not found.'], 404);
        }

        return response()->json(['data' => $invoice->toPublic()]);
    }

    public function pay(Request $request, Paystack $paystack, string $id): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email:rfc', 'max:160'],
            'callbackUrl' => ['required', 'url'],
        ]);
        // Only ever send payers back to our own website.
        if (! Str::startsWith($data['callbackUrl'], config('accessphs.site_url').'/')) {
            return response()->json(['message' => 'Invalid callback URL.', 'errors' => ['callbackUrl' => ['Invalid callback URL.']]], 422);
        }

        $invoice = Invoice::with('client')->where('status', '!=', 'draft')->findOrFail($id);
        $status = $invoice->publicStatus();
        if ($status === 'paid') {
            return response()->json(['message' => 'This invoice has already been paid.'], 409);
        }
        if (! $invoice->isPayableOnline()) {
            return response()->json(['message' => "This invoice can't be paid online (status: {$status})."], 422);
        }
        if (! $paystack->configured()) {
            return response()->json(['message' => 'Online payment is temporarily unavailable.'], 503);
        }

        $payment = $invoice->payments()->create([
            'reference' => 'PAY-'.Str::upper(Str::ulid()),
            'amount_minor' => $invoice->amountDueMinor(),
            'currency' => $invoice->currency,
            'payer_email' => strtolower($data['email']),
        ]);

        try {
            $checkout = $paystack->initialize(
                email: $payment->payer_email,
                amountMinor: $payment->amount_minor,
                currency: $payment->currency,
                reference: $payment->reference,
                callbackUrl: $data['callbackUrl'],
                metadata: ['invoice_id' => $invoice->id, 'invoice_reference' => $invoice->reference, 'client' => $invoice->client->name],
            );
        } catch (\Throwable $e) {
            Log::error('Paystack initialize failed', ['invoice' => $invoice->id, 'error' => $e->getMessage()]);
            $payment->update(['status' => 'failed', 'gateway_response' => 'Could not start checkout']);

            return response()->json(['message' => 'Online payment is temporarily unavailable.'], 503);
        }

        $payment->update(['authorization_url' => $checkout['authorization_url']]);

        return response()->json(['data' => ['authorizationUrl' => $checkout['authorization_url'], 'reference' => $payment->reference]]);
    }

    /** Called by the website's callback page. Always verifies with Paystack, never trusts the query string. */
    public function paymentStatus(Request $request, PaymentReconciler $reconciler): JsonResponse
    {
        $ref = $request->query('trxref') ?: $request->query('reference');
        $payment = $ref ? Payment::with('invoice.client')->where('reference', $ref)->first() : null;
        if (! $payment) {
            return response()->json(['data' => ['status' => 'unknown']]);
        }

        try {
            $payment = $reconciler->verifyAndApply($payment)->load('invoice.client');
        } catch (\Throwable $e) {
            Log::warning('Payment verification failed', ['payment' => $payment->id, 'error' => $e->getMessage()]);
        }

        $status = match ($payment->status) {
            'success' => 'success',
            'failed', 'abandoned' => 'failed',
            default => 'pending',
        };
        $invoice = $payment->invoice->toPublic();

        return response()->json(['data' => [
            'status' => $status,
            'amountPaid' => $payment->status === 'success' ? $payment->amount_minor / 100 : null,
            'paidAt' => $payment->paid_at?->toIso8601String(),
            'receiptUrl' => $invoice['receiptUrl'],
            'channel' => $payment->channel,
            'invoice' => $invoice,
        ]]);
    }

    /** Printable receipt, reachable only through a signed link (emailed and shown after payment). */
    public function receipt(string $invoice)
    {
        $invoice = Invoice::with(['client', 'payments' => fn ($q) => $q->where('status', 'success')])->findOrFail($invoice);
        abort_unless($invoice->status === 'paid', 404);

        return response()->view('receipt', ['invoice' => $invoice]);
    }
}
