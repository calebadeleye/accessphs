<?php

namespace App\Http\Controllers\Admin;

use App\Models\NewsArticle;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class NewsController extends CrudController
{
    protected string $model = NewsArticle::class;

    protected array $searchable = ['title', 'slug', 'author'];

    protected string $orderBy = 'created_at';

    protected function rules(Request $request, ?Model $record): array
    {
        $req = $record ? 'sometimes' : 'required';

        return [
            'slug' => [$req, 'alpha_dash:ascii', 'max:120', Rule::unique('news_articles')->ignore($record)],
            'title' => [$req, 'string', 'max:200'],
            'category' => [$req, 'string', 'max:60'],
            'author' => [$req, 'string', 'max:120'],
            'status' => ['sometimes', 'in:DRAFT,PUBLISHED'],
            // Set a future date to schedule; defaults to now when published.
            'published_at' => ['nullable', 'date'],
            'body' => [$req, 'string'],
            'tags' => ['sometimes', 'array', 'max:12'],
            'tags.*' => ['string', 'max:40'],
            'photo_url' => ['nullable', 'url'],
            'meta_title' => ['nullable', 'string', 'max:70'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'og_image' => ['nullable', 'url'],
        ];
    }

    protected function fill(array $data, ?Model $record): array
    {
        $status = $data['status'] ?? $record?->status ?? 'DRAFT';
        if ($status === 'PUBLISHED' && empty($data['published_at']) && ! $record?->published_at) {
            $data['published_at'] = now();
        }

        return $record ? $data : ['tags' => [], ...$data];
    }

    protected function filter(Builder $query, Request $request): void
    {
        $query->when($request->query('status'), fn ($q, $s) => $q->where('status', $s));
    }

    protected function tags(Model $record): array
    {
        return ['news', "news:{$record->slug}"];
    }
}
