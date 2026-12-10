<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Models\Career;
use App\Models\CollectionItem;
use App\Models\NewsArticle;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Resource;
use App\Models\Testimonial;
use App\Support\PublicShape;
use Illuminate\Http\JsonResponse;

/** Read-only website content. Responses are `{ data }`, cacheable for a few minutes at the edge. */
class ContentController extends Controller
{
    private function ok(mixed $data, int $maxAge = 300): JsonResponse
    {
        return response()->json(['data' => $data])->header('Cache-Control', "public, max-age=60, s-maxage={$maxAge}");
    }

    public function collection(string $collection): JsonResponse
    {
        $items = CollectionItem::of($collection)->where('published', true)->get()->map->toPublic();

        return $this->ok($items);
    }

    public function products(): JsonResponse
    {
        $products = Product::with('category')->where('published', true)->orderBy('sort')->orderBy('id')->get();

        return $this->ok($products->map(fn ($p) => PublicShape::product($p)));
    }

    public function product(string $slug): JsonResponse
    {
        $product = Product::with('category')->where('published', true)->where('slug', $slug)->firstOrFail();

        return $this->ok(PublicShape::product($product));
    }

    public function categories(): JsonResponse
    {
        $cats = ProductCategory::withCount(['products' => fn ($q) => $q->where('published', true)])->orderBy('sort')->get();

        return $this->ok($cats->map(fn ($c) => ['id' => $c->slug, 'name' => $c->name, 'slug' => $c->slug, 'productCount' => $c->products_count]));
    }

    public function news(): JsonResponse
    {
        return $this->ok(NewsArticle::live()->orderByDesc('published_at')->get()->map(fn ($n) => PublicShape::news($n)));
    }

    public function article(string $slug): JsonResponse
    {
        return $this->ok(PublicShape::news(NewsArticle::live()->where('slug', $slug)->firstOrFail()));
    }

    public function testimonials(): JsonResponse
    {
        $items = Testimonial::where('status', 'approved')->latest()->limit(30)->get();

        return $this->ok($items->map(fn ($t) => PublicShape::testimonial($t)));
    }

    public function careers(): JsonResponse
    {
        // Closed roles stay listed (as CLOSED) so old links still resolve; the site shows them as closed.
        $careers = Career::withCount('applications')->orderByRaw("case when status = 'OPEN' then 0 else 1 end")->latest()->get();

        return $this->ok($careers->map(fn ($c) => PublicShape::career($c)));
    }

    public function resources(): JsonResponse
    {
        return $this->ok(Resource::where('published', true)->latest('updated_at')->get()->map(fn ($r) => PublicShape::resource($r)));
    }
}
