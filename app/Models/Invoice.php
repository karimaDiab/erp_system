<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use App\Models\Concerns\IsFinancialDocument;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    use Auditable, IsFinancialDocument;

    public const OPEN_STATUSES = ['sent'];

    protected $fillable = ['number', 'customer_id', 'issue_date', 'due_date', 'status', 'subtotal', 'tax_total', 'total', 'amount_paid', 'eta_status', 'notes', 'journal_entry_id', 'created_by'];

    protected function casts(): array
    {
        return [
            'issue_date' => 'date',
            'due_date' => 'date',
            'subtotal' => 'decimal:2',
            'tax_total' => 'decimal:2',
            'total' => 'decimal:2',
            'amount_paid' => 'decimal:2',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function lines(): HasMany
    {
        return $this->hasMany(InvoiceLine::class);
    }

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class);
    }
}
