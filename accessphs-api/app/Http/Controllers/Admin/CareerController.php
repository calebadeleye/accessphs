<?php

namespace App\Http\Controllers\Admin;

use App\Models\Career;
use App\Services\SiteRevalidator;
use App\Support\Audit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CareerController extends CrudController
{
    protected string $model = Career::class;

    protected array $searchable = ['role', 'department', 'location'];

    protected bool $deletable = false; // close instead, so applications keep their job

    public function index(Request $request): JsonResponse
    {
        $query = Career::withCount('applications')->latest();
        $this->search($query, $request, $this->searchable);
        $query->when($request->query('status'), fn ($q, $s) => $q->where('status', $s));

        return $this->paged($query, $request);
    }

    protected function rules(Request $request, ?Model $record): array
    {
        $req = $record ? 'sometimes' : 'required';

        return [
            'slug' => [$req, 'alpha_dash:ascii', 'max:120', Rule::unique('careers')->ignore($record)],
            'role' => [$req, 'string', 'max:160'],
            'department' => [$req, 'string', 'max:80'],
            'location' => [$req, 'string', 'max:120'],
            'type' => [$req, 'string', 'max:60'],
            'status' => ['sometimes', 'in:OPEN,CLOSED'],
            'description' => [$req, 'string'],
            'requirements' => ['sometimes', 'array', 'max:30'],
            'requirements.*' => ['string', 'max:300'],
            'max_applications' => ['nullable', 'integer', 'min:1'],
            'closes_at' => ['nullable', 'date'],
        ];
    }

    protected function fill(array $data, ?Model $record): array
    {
        return $record ? $data : ['requirements' => [], ...$data];
    }

    protected function tags(Model $record): array
    {
        return ['careers', "career:{$record->slug}"];
    }

    public function close(string $id): JsonResponse
    {
        $career = $this->find($id);
        $career->update(['status' => 'CLOSED']);
        Audit::log('Career.closed', $career);
        SiteRevalidator::tags(...$this->tags($career));

        return response()->json(['data' => $career]);
    }
}
