<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Warehouse extends Model
{
    protected $fillable = ['branch_id', 'code', 'name', 'capacity_m2'];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }
}
