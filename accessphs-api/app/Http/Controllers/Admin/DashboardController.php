<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Conversation;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\Payment;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** One summary call for the back-office home screen, trimmed to the areas the user can see. */
class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $u = $request->user();
        $since = now()->subDays(30);
        $data = [];

        if ($u->canManage('leads')) {
            $data['leads'] = [
                'new' => Lead::where('status', 'new')->count(),
                'last30Days' => Lead::where('created_at', '>=', $since)->count(),
                'byStatus' => Lead::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status'),
                'recent' => Lead::latest()->limit(5)->get(['id', 'reference', 'name', 'organisation', 'interest', 'status', 'created_at']),
            ];
        }
        if ($u->canManage('conversations')) {
            $data['conversations'] = ['open' => Conversation::where('status', 'open')->count()];
        }
        if ($u->canManage('content')) {
            $data['testimonials'] = ['pending' => Testimonial::where('status', 'pending')->count()];
        }
        if ($u->canManage('hiring')) {
            $data['applications'] = [
                'active' => Application::where('status', 'active')->count(),
                'last30Days' => Application::where('created_at', '>=', $since)->count(),
                'byStage' => Application::where('status', 'active')->selectRaw('stage, count(*) as n')->groupBy('stage')->pluck('n', 'stage'),
            ];
        }
        if ($u->canManage('billing')) {
            $data['billing'] = [
                'openInvoices' => Invoice::where('status', 'open')->count(),
                'overdueInvoices' => Invoice::where('status', 'open')->whereDate('due_at', '<', today())->count(),
                'collectedLast30Days' => (int) Payment::where('status', 'success')->where('paid_at', '>=', $since)->sum('amount_minor') / 100,
            ];
        }

        return response()->json(['data' => $data]);
    }
}
