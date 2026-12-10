<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use App\Models\Concerns\IsFinancialDocument;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Bill extends Model
{
    use Auditable, IsFinancialDocument;

    public const OPEN_STATUSES = ['approved'];

    protected $fillable = ['number', 'supplier_id', 'supplier_reference', 'bill_date', 'due_date', 'status', 'subtotal', 'tax_total', 'total', 'amount_paid', 'notes', 'journal_entry_id', 'created_by'];

    protected function casts(): array
    {
        return [
            'bill_date' => 'date',
            'due_date' => 'date',
            'subtotal' => 'decimal:2',
            'tax_total' => 'decimal:2',
            'total' => 'decimal:2',
            'amount_paid' => 'decimal:2',
        ];
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function lines(): HasMany
    {
        return $this->hasMany(BillLine::class);
    }

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class);
    }
}
