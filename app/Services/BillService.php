<?php

namespace App\Services;

use App\Models\Account;
use App\Models\AuditLog;
use App\Models\BankAccount;
use App\Models\Bill;
use App\Models\Payment;
use App\Support\DocumentNumber;
use App\Support\Money;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BillService
{
    public function __construct(private LedgerService $ledger) {}

    /**
     * @param  array{supplier_id:int, supplier_reference?:?string, bill_date:string, due_date:string, notes?:?string, lines: array<int, array{account_id:int, description:string, quantity:float|string, unit_price:float|string, tax_rate?:float|string}>}  $data
     */
    public function createDraft(array $data): Bill
    {
        return DB::transaction(function () use ($data) {
            $lines = [];
            $subtotal = 0;
            $tax = 0;
            foreach ($data['lines'] as $line) {
                $rate = $line['tax_rate'] ?? 14;
                $base = (int) round(((float) $line['quantity']) * Money::toCents($line['unit_price']));
                $subtotal += $base;
                $tax += Money::taxCents($base, $rate);
                $lines[] = [
                    'account_id' => $line['account_id'],
                    'description' => $line['description'],
                    'quantity' => $line['quantity'],
                    'unit_price' => $line['unit_price'],
                    'tax_rate' => $rate,
                    'line_total' => Money::fromCents($base),
                ];
            }

            $bill = Bill::create([
                'number' => DocumentNumber::next(Bill::class, 'BILL-', 1, 5),
                'supplier_id' => $data['supplier_id'],
                'supplier_reference' => $data['supplier_reference'] ?? null,
                'bill_date' => $data['bill_date'],
                'due_date' => $data['due_date'],
                'notes' => $data['notes'] ?? null,
                'status' => 'draft',
                'subtotal' => Money::fromCents($subtotal),
                'tax_total' => Money::fromCents($tax),
                'total' => Money::fromCents($subtotal + $tax),
                'created_by' => auth()->id(),
            ]);
            $bill->lines()->createMany($lines);

            return $bill;
        });
    }

    /** Approve a draft bill: the expense and the debt to the supplier are posted. */
    public function approve(Bill $bill): Bill
    {
        if ($bill->status !== 'draft') {
            throw ValidationException::withMessages(['bill' => __('Only draft bills can be approved.')]);
        }

        return DB::transaction(function () use ($bill) {
            $lines = $bill->lines()->with('account')->get()
                ->groupBy('account_id')
                ->map(fn ($group) => ['account' => $group->first()->account, 'debit' => $group->sum(fn ($l) => (float) $l->line_total)])
                ->values()->all();
            $lines[] = ['account' => Account::VAT_INPUT, 'debit' => $bill->tax_total];
            $lines[] = ['account' => Account::AP, 'credit' => $bill->total];

            $entry = $this->ledger->post($bill->bill_date->toDateString(), "Bill {$bill->number} · {$bill->supplier->name}", $lines, $bill);
            $bill->update(['status' => 'approved', 'journal_entry_id' => $entry->id]);
            AuditLog::record('approved', "Bill {$bill->number} approved", $bill);

            return $bill;
        });
    }

    public function pay(Bill $bill, BankAccount $bank, float $amount, string $paidOn, ?string $reference = null): Payment
    {
        if (! $bill->isOpen()) {
            throw ValidationException::withMessages(['amount' => __('This bill is not open for payment.')]);
        }
        if (Money::toCents($amount) <= 0 || Money::toCents($amount) > Money::toCents($bill->outstanding())) {
            throw ValidationException::withMessages(['amount' => __('The amount must be more than zero and no more than the amount due.')]);
        }

        return DB::transaction(function () use ($bill, $bank, $amount, $paidOn, $reference) {
            $payment = Payment::create([
                'number' => DocumentNumber::next(Payment::class, 'PAY-', 1, 5),
                'direction' => 'out',
                'payable_type' => $bill->getMorphClass(),
                'payable_id' => $bill->id,
                'bank_account_id' => $bank->id,
                'paid_on' => $paidOn,
                'amount' => $amount,
                'reference' => $reference,
                'created_by' => auth()->id(),
            ]);
            $entry = $this->ledger->post($paidOn, "Payment of {$bill->number} · {$bill->supplier->name}", [
                ['account' => Account::AP, 'debit' => $amount],
                ['account' => $bank->account, 'credit' => $amount],
            ], $payment);
            $payment->update(['journal_entry_id' => $entry->id]);

            $paid = Money::fromCents(Money::toCents($bill->amount_paid) + Money::toCents($amount));
            $bill->update([
                'amount_paid' => $paid,
                'status' => Money::toCents($paid) >= Money::toCents($bill->total) ? 'paid' : $bill->status,
            ]);

            return $payment;
        });
    }
}
