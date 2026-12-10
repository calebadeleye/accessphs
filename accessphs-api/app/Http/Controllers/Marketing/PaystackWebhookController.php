<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\PaymentReconciler;
use App\Services\Paystack;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

/**
 * Paystack webhook: the source of truth if the payer closes the tab before returning to the site.
 * The signature is checked, then the transaction is re-verified through Paystack's API before any
 * invoice changes, so a forged or replayed body can't mark an invoice paid.
 */
class PaystackWebhookController extends Controller
{
    public function __invoke(Request $request, Paystack $paystack, PaymentReconciler $reconciler): Response
    {
        if (! $paystack->validSignature($request->getContent(), $request->header('x-paystack-signature'))) {
            return response('Invalid signature', 401);
        }

        $event = $request->input('event');
        $reference = $request->input('data.reference');
        if (in_array($event, ['charge.success', 'charge.failed'], true) && $reference) {
            $payment = Payment::where('reference', $reference)->first();
            if ($payment) {
                try {
                    $reconciler->verifyAndApply($payment);
                } catch (\Throwable $e) {
                    // 500 makes Paystack retry later.
                    Log::error('Webhook reconciliation failed', ['reference' => $reference, 'error' => $e->getMessage()]);

                    return response('Retry later', 500);
                }
            } else {
                Log::info('Paystack webhook for unknown reference', ['reference' => $reference, 'event' => $event]);
            }
        }

        return response('OK', 200);
    }
}
