<?php

namespace App\Http\Controllers\Admin;

use App\Models\Client;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Facilities Access PHS invoices. */
class ClientController extends CrudController
{
    protected string $model = Client::class;

    protected array $searchable = ['name', 'billing_email', 'contact_name'];

    protected bool $deletable = false;

    public function index(Request $request): JsonResponse
    {
        $query = Client::withCount('invoices')->orderBy('name');
        $this->search($query, $request, $this->searchable);

        return $this->paged($query, $request);
    }

    protected function rules(Request $request, ?Model $record): array
    {
        $req = $record ? 'sometimes' : 'required';

        return [
            'name' => [$req, 'string', 'max:160'],
            'billing_email' => [$req, 'email:rfc', 'max:160'],
            'contact_name' => ['nullable', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:40'],
            'address' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:4000'],
        ];
    }
}
