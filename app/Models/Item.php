<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;

class Item extends Model
{
    use Auditable;

    protected $fillable = ['sku', 'name', 'category', 'kind', 'unit', 'unit_cost', 'sale_price', 'reorder_point'];

    protected function casts(): array
    {
        return ['unit_cost' => 'decimal:2', 'sale_price' => 'decimal:2', 'reorder_point' => 'decimal:2'];
    }
}
