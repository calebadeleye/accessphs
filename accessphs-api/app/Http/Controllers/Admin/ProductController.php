<?php

namespace App\Http\Controllers\Admin;

use App\Models\Product;
use App\Services\SiteRevalidator;
use App\Support\Audit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductController extends CrudController
{
    protected string $model = Product::class;

    protected array $searchable = ['name', 'slug'];

    protected array $with = ['category'];

    protected string $orderBy = 'sort';

    protected string $orderDir = 'asc';

    protected function rules(Request $request, ?Model $record): array
    {
        $req = $record ? 'sometimes' : 'required';

        return [
            'slug' => [$req, 'alpha_dash:ascii', 'max:80', Rule::unique('products')->ignore($record)],
            'chip' => [$req, 'string', 'max:4'],
            'name' => [$req, 'string', 'max:120'],
            'product_category_id' => [$req, 'exists:product_categories,id'],
            'deployment' => ['sometimes', 'string', 'max:80'],
            'price' => ['sometimes', 'string', 'max:80'],
            'status' => [$req, 'in:live,beta,coming_soon'],
            'description' => [$req, 'string', 'max:2000'],
            'features' => ['sometimes', 'array', 'max:20'],
            'features.*' => ['string', 'max:160'],
            'logo_url' => ['nullable', 'url'],
            'banner_url' => ['nullable', 'url'],
            'screenshots' => ['sometimes', 'array', 'max:12'],
            'screenshots.*' => ['url'],
            'video_url' => ['nullable', 'url'],
            'published' => ['sometimes', 'boolean'],
            'sort' => ['sometimes', 'integer', 'min:0'],
        ];
    }

    protected function fill(array $data, ?Model $record): array
    {
        return $record ? $data : ['features' => [], 'screenshots' => [], ...$data];
    }

    protected function tags(Model $record): array
    {
        return ['products', "product:{$record->slug}"];
    }

    public function unpublish(string $id): JsonResponse
    {
        $p = $this->find($id);
        $p->update(['published' => false]);
        Audit::log('Product.unpublished', $p);
        SiteRevalidator::tags(...$this->tags($p));

        return response()->json(['data' => $p]);
    }
}
