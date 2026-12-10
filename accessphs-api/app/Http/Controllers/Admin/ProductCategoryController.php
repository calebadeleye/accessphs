<?php

namespace App\Http\Controllers\Admin;

use App\Models\ProductCategory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductCategoryController extends CrudController
{
    protected string $model = ProductCategory::class;

    protected array $searchable = ['name'];

    protected string $orderBy = 'sort';

    protected string $orderDir = 'asc';

    protected function rules(Request $request, ?Model $record): array
    {
        $req = $record ? 'sometimes' : 'required';

        return [
            'name' => [$req, 'string', 'max:80'],
            'slug' => [$req, 'alpha_dash:ascii', 'max:80', Rule::unique('product_categories')->ignore($record)],
            'sort' => ['sometimes', 'integer', 'min:0'],
        ];
    }

    protected function tags(Model $record): array
    {
        return ['products'];
    }

    public function destroy(string $id): JsonResponse
    {
        abort_if(ProductCategory::findOrFail($id)->products()->exists(), 409, 'Move or delete the products in this category first.');

        return parent::destroy($id);
    }
}
