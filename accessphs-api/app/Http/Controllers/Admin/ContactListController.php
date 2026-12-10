<?php

namespace App\Http\Controllers\Admin;

use App\Models\ContactList;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactListController extends CrudController
{
    protected string $model = ContactList::class;

    protected array $searchable = ['name'];

    protected string $orderBy = 'name';

    protected string $orderDir = 'asc';

    protected function rules(Request $request, ?Model $record): array
    {
        return ['name' => ['required', 'string', 'max:80'], 'description' => ['nullable', 'string', 'max:200']];
    }

    protected function filter(Builder $query, Request $request): void
    {
        $query->withCount(['contacts', 'contacts as subscribed_count' => fn ($q) => $q->where('status', 'subscribed')]);
    }

    public function index(Request $request): JsonResponse
    {
        if ($request->boolean('all')) {
            return response()->json(['data' => ContactList::orderBy('name')->withCount(['contacts as subscribed_count' => fn ($q) => $q->where('status', 'subscribed')])->get()]);
        }

        return parent::index($request);
    }
}
