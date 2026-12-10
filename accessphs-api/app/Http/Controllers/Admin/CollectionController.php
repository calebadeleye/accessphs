<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CollectionItem;
use App\Services\SiteRevalidator;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Small ordered page lists. Each collection's fields and the website cache tag it feeds are below.
 * Routes: /admin/collections/{collection}[/{id}], plus PUT /admin/collections/{collection}/order.
 */
class CollectionController extends Controller
{
    public const COLLECTIONS = [
        'stats' => ['tag' => 'stats', 'fields' => ['label' => 'required|string|max:60', 'value' => 'required|string|max:20']],
        'how-it-works' => ['tag' => 'journey', 'fields' => ['title' => 'required|string|max:80', 'description' => 'required|string|max:600']],
        'values' => ['tag' => 'values', 'fields' => ['title' => 'required|string|max:80', 'description' => 'required|string|max:600']],
        'pillars' => ['tag' => 'pillars', 'fields' => ['chip' => 'required|string|max:4', 'title' => 'required|string|max:80', 'description' => 'required|string|max:600', 'status' => 'required|in:live,beta,coming_soon']],
        'leadership' => ['tag' => 'leadership', 'fields' => ['name' => 'required|string|max:120', 'role' => 'required|string|max:160', 'bio' => 'required|string|max:2000', 'photoUrl' => 'nullable|url']],
        'milestones' => ['tag' => 'milestones', 'fields' => ['year' => 'required|string|max:10', 'heading' => 'required|string|max:160', 'body' => 'required|string|max:1200']],
    ];

    private function definition(string $collection): array
    {
        abort_unless(isset(self::COLLECTIONS[$collection]), 404, 'Unknown collection.');

        return self::COLLECTIONS[$collection];
    }

    public function index(string $collection): JsonResponse
    {
        $this->definition($collection);

        return response()->json(['data' => CollectionItem::of($collection)->get()]);
    }

    public function store(Request $request, string $collection): JsonResponse
    {
        $def = $this->definition($collection);
        $fields = $request->validate($def['fields']);
        $item = CollectionItem::create([
            'collection' => $collection,
            'fields' => $fields,
            'sort' => (int) CollectionItem::where('collection', $collection)->max('sort') + 1,
            'published' => $request->boolean('published', true),
        ]);
        $this->changed('created', $item, $def);

        return response()->json(['data' => $item], 201);
    }

    public function update(Request $request, string $collection, int $id): JsonResponse
    {
        $def = $this->definition($collection);
        $item = CollectionItem::where('collection', $collection)->findOrFail($id);
        $rules = collect($def['fields'])->map(fn ($r) => 'sometimes|'.$r)->all();
        $fields = $request->validate($rules + ['published' => 'sometimes|boolean']);
        $item->update([
            'fields' => [...$item->fields, ...collect($fields)->except('published')->all()],
            'published' => $fields['published'] ?? $item->published,
        ]);
        $this->changed('updated', $item, $def);

        return response()->json(['data' => $item]);
    }

    public function destroy(string $collection, int $id): JsonResponse
    {
        $def = $this->definition($collection);
        $item = CollectionItem::where('collection', $collection)->findOrFail($id);
        $item->delete();
        $this->changed('deleted', $item, $def);

        return response()->json(null, 204);
    }

    /** Body: { ids: [3, 1, 2] } in display order. */
    public function reorder(Request $request, string $collection): JsonResponse
    {
        $def = $this->definition($collection);
        $ids = $request->validate(['ids' => 'required|array', 'ids.*' => 'integer'])['ids'];
        foreach ($ids as $i => $id) {
            CollectionItem::where('collection', $collection)->whereKey($id)->update(['sort' => $i]);
        }
        Audit::log("Collection.{$collection}.reordered");
        SiteRevalidator::tags($def['tag']);

        return $this->index($collection);
    }

    private function changed(string $verb, CollectionItem $item, array $def): void
    {
        Audit::log("Collection.{$item->collection}.{$verb}", $item);
        SiteRevalidator::tags($def['tag']);
    }
}
