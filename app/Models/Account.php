<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Account extends Model
{
    public const AR = '1200';
    public const VAT_INPUT = '1400';
    public const AP = '2000';
    public const VAT_OUTPUT = '2200';
    public const CAPITAL = '3100';
    public const SALES = '4000';

    protected $fillable = ['code', 'name', 'type', 'parent_id', 'is_postable'];

    protected function casts(): array
    {
        return ['is_postable' => 'boolean'];
    }

    public static function byCode(string $code): self
    {
        return static::where('code', $code)->firstOrFail();
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function lines(): HasMany
    {
        return $this->hasMany(JournalLine::class);
    }

    /** Debit-normal accounts grow with debits; the rest grow with credits. */
    public function isDebitNormal(): bool
    {
        return in_array($this->type, ['asset', 'expense'], true);
    }
}
