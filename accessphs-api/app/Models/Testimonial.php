<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    use StoresUtc;

    protected $guarded = [];

    protected $hidden = ['email'];

    protected function casts(): array
    {
        return ['consent_at' => 'datetime', 'reviewed_at' => 'datetime'];
    }
}
