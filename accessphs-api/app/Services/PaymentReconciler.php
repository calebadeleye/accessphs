<?php

namespace App\Services;

use App\Models\Payment;
use App\Notifications\SimpleMail;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;

/**
 * Applies Paystack's verdict to our payment and invoice. Safe to call any number of times, from the
 * callback page, the webhook or an admin "re-reconcile": a payment is only ever applied once, and only
 * if the amount and currency Paystack confirms match what we asked for.
 */
class PaymentReconciler
{
    public function __construct(private Paystack $paystack) {}

    /** Verifies with Paystack, then applies. */
    public function verifyAndApply(Payment $payment): Payment
    {
        if ($payment->status === 'success' || $payment->provider !== 'paystack') {
            return $payment;
        }

        return $this->apply($payment, $this->paystack->verify($payment->reference));
    }

    /** @param array $data Paystack transaction data (from verify, never trusted straight from a webhook body) */
    public function apply(Payment $payment, array $data): Payment
    {
        $receiptTo = null;

        $result = DB::transaction(function () use ($payment, $data, &$receiptTo) {
            /** @var Payment $locked */
            $locked = Payment::whereKey($payment->getKey())->lockForUpdate()->firstOrFail();
            if ($locked->status === 'success') {
                return $locked;
            }

            $status = $data['status'] ?? 'pending';
            $locked->fill([
                'channel' => $data['channel'] ?? $locked->channel,
                'gateway_response' => $data['gateway_response'] ?? null,
                'raw' => collect($data)->only(['id', 'status', 'reference', 'amount', 'currency', 'channel', 'paid_at', 'gateway_response'])->all(),
                'verified_at' => now(),
            ]);

            if ($status === 'success') {
                $amountOk = (int) ($data['amount'] ?? -1) === $locked->amount_minor;
                $currencyOk = strtoupper($data['currency'] ?? '') === $locked->currency;
                if (! $amountOk || ! $currencyOk) {
                    // Never mark an invoice paid on a mismatched amount; flag it for finance.
                    Log::warning('Payment amount/currency mismatch', ['payment' => $locked->id, 'paystack' => $data['amount'] ?? null]);
                    $locked->status = 'failed';
                    $locked->gateway_response = 'Amount or currency mismatch: held for review';
                    $locked->save();

                    return $locked;
                }

                $locked->status = 'success';
                $locked->paid_at = isset($data['paid_at']) ? Carbon::parse($data['paid_at']) : now();
                $locked->save();

                $invoice = $locked->invoice()->lockForUpdate()->first();
                $invoice->applyPayment($locked->amount_minor, $locked->paid_at);
                $receiptTo = $locked;

                return $locked;
            }

            $locked->status = in_array($status, ['failed', 'abandoned', 'reversed'], true) ? ($status === 'reversed' ? 'failed' : $status) : 'pending';
            $locked->save();

            return $locked;
        });

        if ($receiptTo) {
            $this->sendReceipt($receiptTo);
        }

        return $result;
    }

    private function sendReceipt(Payment $payment): void
    {
        $invoice = $payment->invoice->load('client');
        $amount = number_format($payment->amount_minor / 100, 2);
        $mail = new SimpleMail(
            subject: "Payment received for {$invoice->reference}",
            lines: [
                "Thank you. We've received {$payment->currency} {$amount} for invoice {$invoice->reference} ({$invoice->description}).",
                'Payment reference: '.$payment->reference,
                $invoice->status === 'paid' ? 'This invoice is now fully paid.' : 'Balance remaining: '.$invoice->currency.' '.number_format($invoice->amountDueMinor() / 100, 2),
            ],
            actionText: 'View receipt',
            actionUrl: $invoice->toPublic()['receiptUrl'] ?? null,
        );
        Notification::route('mail', array_unique([$payment->payer_email, $invoice->client->billing_email]))->notify($mail);
        Notification::route('mail', config('accessphs.inboxes.billing'))->notify(new SimpleMail(
            subject: "Paid: {$invoice->reference} ({$payment->currency} {$amount})",
            lines: ["{$invoice->client->name} paid {$payment->currency} {$amount} by {$payment->channel} via Paystack.", 'Reference: '.$payment->reference],
        ));
    }
}
