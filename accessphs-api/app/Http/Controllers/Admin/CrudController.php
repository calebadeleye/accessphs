<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\SiteRevalidator;
use App\Support\Audit;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Shared list / show / create / update / delete for simple back-office records.
 * Subclasses declare the model, validation rules, search columns and the website cache tags to refresh.
 */
abstract class CrudController extends Controller
{
    use Paginates;

    /** @var class-string<Model> */
    protected string $model;

    protected array $searchable = [];

    protected array $with = [];

    protected string $orderBy = 'id';

    protected string $orderDir = 'desc';

    protected bool $deletable = true;

    abstract protected function rules(Request $request, ?Model $record): array;

    /** Website cache tags affected by a change to this record. */
    protected function tags(Model $record): array
    {
        return [];
    }

    /** Map validated input to columns (override to rename camelCase fields etc.). */
    protected function fill(array $data, ?Model $record): array
    {
        return $data;
    }

    protected function filter(Builder $query, Request $request): void {}

    protected function find(string $id): Model
    {
        return $this->model::with($this->with)->findOrFail($id);
    }

    public function index(Request $request): JsonResponse
    {
        $query = $this->model::query()->with($this->with)->orderBy($this->orderBy, $this->orderDir);
        $this->search($query, $request, $this->searchable);
        $this->filter($query, $request);

        return $this->paged($query, $request);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(['data' => $this->find($id)]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules($request, null));
        $record = $this->model::create($this->fill($data, null));
        $this->changed('created', $record);

        return response()->json(['data' => $record->fresh($this->with)], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $record = $this->find($id);
        $before = $this->tags($record);
        $data = $request->validate($this->rules($request, $record));
        $record->update($this->fill($data, $record));
        $this->changed('updated', $record, array_keys($data), $before);

        return response()->json(['data' => $record->fresh($this->with)]);
    }

    public function destroy(string $id): JsonResponse
    {
        abort_unless($this->deletable, 405, 'This record cannot be deleted.');
        $record = $this->find($id);
        $tags = $this->tags($record);
        $record->delete();
        Audit::log(class_basename($record).'.deleted', $record);
        SiteRevalidator::tags(...$tags);

        return response()->json(null, 204);
    }

    protected function changed(string $verb, Model $record, array $fields = [], array $extraTags = []): void
    {
        Audit::log(class_basename($record).'.'.$verb, $record, $fields ? ['fields' => $fields] : []);
        SiteRevalidator::tags(...array_unique([...$extraTags, ...$this->tags($record)]));
    }
}
