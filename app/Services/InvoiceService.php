<?php

namespace App\Services;

use App\Models\Account;
use App\Models\AuditLog;
use App\Models\BankAccount;
use App\Models\Invoice;
use App\Models\Payment;
use App\Support\DocumentNumber;
use App\Support\Money;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InvoiceService
{
    public function __construct(private LedgerService $ledger) {}

    /**
     * @param  array{customer_id:int, issue_date:string, due_date:string, notes?:?string, lines: array<int, array{item_id?:?int, description:string, quantity:float|string, unit_price:float|string, tax_rate?:float|string}>}  $data
     */
    public function createDraft(array $data): Invoice
    {
        return DB::transaction(function () use ($data) {
            [$lines, $subtotal, $tax] = $this->priceLines($data['lines']);

            $invoice = Invoice::create([
                'number' => DocumentNumber::next(Invoice::class, 'INV-', 10001),
                'customer_id' => $data['customer_id'],
                'issue_date' => $data['issue_date'],
                'due_date' => $data['due_date'],
                'notes' => $data['notes'] ?? null,
                'status' => 'draft',
                'subtotal' => Money::fromCents($subtotal),
                'tax_total' => Money::fromCents($tax),
                'total' => Money::fromCents($subtotal + $tax),
                'created_by' => auth()->id(),
            ]);
            $invoice->lines()->createMany($lines);

            return $invoice;
        });
    }

    /** Issue a draft: it becomes receivable and is posted to the ledger. */
    public function issue(Invoice $invoice): Invoice
    {
        if ($invoice->status !== 'draft') {
            throw ValidationException::withMessages(['invoice' => __('Only draft invoices can be issued.')]);
        }

        return DB::transaction(function () use ($invoice) {
            $entry = $this->ledger->post($invoice->issue_date->toDateString(), "Invoice {$invoice->number} · {$invoice->customer->name}", [
                ['account' => Account::AR, 'debit' => $invoice->total],
                ['account' => Account::SALES, 'credit' => $invoice->subtotal],
                ['account' => Account::VAT_OUTPUT, 'credit' => $invoice->tax_total],
            ], $invoice);

            $invoice->update(['status' => 'sent', 'journal_entry_id' => $entry->id]);
            AuditLog::record('issued', "Invoice {$invoice->number} issued", $invoice);

            return $invoice;
        });
    }

    public function recordPayment(Invoice $invoice, BankAccount $bank, float $amount, string $paidOn, ?string $reference = null): Payment
    {
        if (! $invoice->isOpen()) {
            throw ValidationException::withMessages(['amount' => __('This invoice is not open for payment.')]);
        }
        if (Money::toCents($amount) <= 0 || Money::toCents($amount) > Money::toCents($invoice->outstanding())) {
            throw ValidationException::withMessages(['amount' => __('The amount must be more than zero and no more than the amount due.')]);
        }

        return DB::transaction(function () use ($invoice, $bank, $amount, $paidOn, $reference) {
            $payment = Payment::create([
                'number' => DocumentNumber::next(Payment::class, 'RCP-', 1, 5),
                'direction' => 'in',
                'payable_type' => $invoice->getMorphClass(),
                'payable_id' => $invoice->id,
                'bank_account_id' => $bank->id,
                'paid_on' => $paidOn,
                'amount' => $amount,
                'reference' => $reference,
                'created_by' => auth()->id(),
            ]);
            $entry = $this->ledger->post($paidOn, "Payment for {$invoice->number} · {$invoice->customer->name}", [
                ['account' => $bank->account, 'debit' => $amount],
                ['account' => Account::AR, 'credit' => $amount],
            ], $payment);
            $payment->update(['journal_entry_id' => $entry->id]);

            $paid = Money::fromCents(Money::toCents($invoice->amount_paid) + Money::toCents($amount));
            $invoice->update([
                'amount_paid' => $paid,
                'status' => Money::toCents($paid) >= Money::toCents($invoice->total) ? 'paid' : $invoice->status,
            ]);

            return $payment;
        });
    }

    /**
     * @return array{0: array<int, array<string, mixed>>, 1: int, 2: int}
     */
    private function priceLines(array $lines): array
    {
        $out = [];
        $subtotal = 0;
        $tax = 0;
        foreach ($lines as $line) {
            $rate = $line['tax_rate'] ?? 14;
            $base = (int) round(((float) $line['quantity']) * Money::toCents($line['unit_price']));
            $subtotal += $base;
            $tax += Money::taxCents($base, $rate);
            $out[] = [
                'item_id' => $line['item_id'] ?? null,
                'description' => $line['description'],
                'quantity' => $line['quantity'],
                'unit_price' => $line['unit_price'],
                'tax_rate' => $rate,
                'line_total' => Money::fromCents($base),
            ];
        }

        return [$out, $subtotal, $tax];
    }
}
