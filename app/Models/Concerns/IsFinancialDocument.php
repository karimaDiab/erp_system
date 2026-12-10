<?php

namespace App\Models\Concerns;

use App\Models\Payment;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Carbon;

/**
 * Shared behaviour of customer invoices and supplier bills.
 */
trait IsFinancialDocument
{
    public function payments(): MorphMany
    {
        return $this->morphMany(Payment::class, 'payable');
    }

    public function outstanding(): float
    {
        return round((float) $this->total - (float) $this->amount_paid, 2);
    }

    public function isOpen(): bool
    {
        return in_array($this->status, static::OPEN_STATUSES, true) && $this->outstanding() > 0;
    }

    public function daysOverdue(?Carbon $today = null): int
    {
        $today ??= Carbon::today();

        return $this->isOpen() && $this->due_date->lt($today) ? (int) $this->due_date->diffInDays($today) : 0;
    }

    /** Status shown to people: overdue is derived from the due date, not stored. */
    public function displayStatus(): string
    {
        return $this->daysOverdue() > 0 ? 'overdue' : $this->status;
    }
}
