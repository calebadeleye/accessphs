<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Model;

class Upload extends Model
{
    use StoresUtc;

    protected $guarded = [];
}
