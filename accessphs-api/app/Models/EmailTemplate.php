<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Model;

class EmailTemplate extends Model
{
    use StoresUtc;

    protected $fillable = ['name', 'subject', 'preheader', 'body'];
}
