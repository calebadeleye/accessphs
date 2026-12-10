<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Payment;
use App\Services\PaymentReconciler;
use App\Services\Paystack;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/** "Make a payment": find an invoice, pay it through Paystack, then confirm the result. */
class InvoiceController extends Controller
{
    public function lookup(Request $request): JsonResponse
    {
        $data = $request->validate([
            'reference' => ['required', 'string', 'regex:/^[A-Za-z0-9-]{4,40}$/'],
            'email' => ['nullable', 'email:rfc'],
        ]);
        $invoice = Invoice::with('client')->where('reference', strtoupper($data['reference']))->where('status', '!=', 'draft')->first();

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
