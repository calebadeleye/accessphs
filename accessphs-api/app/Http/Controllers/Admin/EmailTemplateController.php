<?php

namespace App\Http\Controllers\Admin;

use App\Models\EmailTemplate;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class EmailTemplateController extends CrudController
{
    protected string $model = EmailTemplate::class;

    protected array $searchable = ['name', 'subject'];

    protected string $orderBy = 'name';

    protected string $orderDir = 'asc';

    protected function rules(Request $request, ?Model $record): array
    {
        return [
            'name' => ['required', 'string', 'max:80'],
            'subject' => ['required', 'string', 'max:150'],
            'preheader' => ['nullable', 'string', 'max:150'],
            'body' => ['required', 'string', 'max:50000'],
        ];
    }
}
