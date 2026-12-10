<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\PaymentReconciler;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    use Paginates;

    public function index(Request $request): JsonResponse
    {
        $query = Payment::with('invoice:id,reference,client_id', 'invoice.client:id,name')->latest();
        $this->search($query, $request, ['reference', 'payer_email']);
        $query->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('invoice'), fn ($q, $i) => $q->where('invoice_id', $i));

        return $this->paged($query, $request);
    }

    /** Asks Paystack again, e.g. when a payer says they paid but the invoice still shows open. */
    public function reReconcile(Payment $payment, PaymentReconciler $reconciler): JsonResponse
    {
        abort_unless($payment->provider === 'paystack', 422, 'Only Paystack payments can be re-checked.');
        try {
            $payment = $reconciler->verifyAndApply($payment);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Paystack could not be reached: '.$e->getMessage()], 502);
        }
        Audit::log('Payment.reconciled', $payment, ['status' => $payment->status]);

        return response()->json(['data' => $payment->load('invoice')]);
    }
}
