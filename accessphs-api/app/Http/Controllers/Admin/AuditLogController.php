<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    use Paginates;

    public function index(Request $request): JsonResponse
    {
        $query = AuditLog::with('user:id,name,email')->latest('created_at')->latest('id');
        $query->when($request->query('user'), fn ($q, $u) => $q->where('user_id', $u))
            ->when($request->query('action'), fn ($q, $a) => $q->where('action', 'like', $a.'%'))
            ->when($request->query('subject_type'), fn ($q, $t) => $q->where('subject_type', $t))
            ->when($request->query('subject_id'), fn ($q, $i) => $q->where('subject_id', $i));

        return $this->paged($query, $request);
    }
}
