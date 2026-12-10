<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    use Auditable;

    protected $fillable = ['code', 'name', 'city', 'tax_id', 'email', 'phone', 'payment_terms_days'];

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }
}
