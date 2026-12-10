<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Supplier extends Model
{
    use Auditable;

    protected $fillable = ['code', 'name', 'category', 'city', 'tax_id', 'email', 'phone', 'payment_terms_days'];

    public function bills(): HasMany
    {
        return $this->hasMany(Bill::class);
    }
}
