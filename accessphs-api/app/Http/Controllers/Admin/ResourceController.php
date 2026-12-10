<?php

namespace App\Http\Controllers\Admin;

use App\Models\Resource;
use App\Services\SiteRevalidator;
use App\Support\Audit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

/** Downloadable assets. Files are stored privately and only served via ResourceController@file. */
class ResourceController extends CrudController
{
    protected string $model = Resource::class;

    protected array $searchable = ['title', 'slug'];

    public function index(Request $request): JsonResponse
    {
        $query = Resource::withCount('downloadRequests')->latest('updated_at');
        $this->search($query, $request, $this->searchable);

        return $this->paged($query, $request);
    }

    protected function rules(Request $request, ?Model $record): array
    {
        $req = $record ? 'sometimes' : 'required';

        return [
            'slug' => [$req, 'alpha_dash:ascii', 'max:120', Rule::unique('resources')->ignore($record)],
            'title' => [$req, 'string', 'max:200'],
            'type' => [$req, 'string', 'max:60'],
            'access' => [$req, 'in:GATED,OPEN'],
            'summary' => [$req, 'string', 'max:1000'],
            'file' => ['sometimes', 'file', 'max:51200', 'mimes:pdf,docx,xlsx,pptx,zip,png,jpg'],
            'file_url' => ['nullable', 'url'],
            'published' => ['sometimes', 'boolean'],
        ];
    }

    protected function fill(array $data, ?Model $record): array
    {
        if (isset($data['file'])) {
            $data['file_path'] = $data['file']->store('resources', 'local');
            unset($data['file']);
            // An uploaded file replaces any external link (the download serves the link first),
            // and the file it replaces is removed.
            $data['file_url'] = null;
            if ($record?->file_path && $record->file_path !== $data['file_path']) {
                Storage::disk('local')->delete($record->file_path);
            }
        }

        return $data;
    }

    protected function tags(Model $record): array
    {
        return ['resources'];
    }

    /** Who requested a gated resource (lead source for sales). */
    public function downloads(Request $request, string $id): JsonResponse
    {
        return $this->paged(Resource::findOrFail($id)->downloadRequests()->latest()->getQuery(), $request);
    }

    public function unpublish(string $id): JsonResponse
    {
        $r = $this->find($id);
        $r->update(['published' => false]);
        Audit::log('Resource.unpublished', $r);
        SiteRevalidator::tags('resources');

        return response()->json(['data' => $r]);
    }
}
