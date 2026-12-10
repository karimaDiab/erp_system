<?php

namespace App\Services;

use App\Models\Account;
use App\Models\JournalEntry;
use App\Support\DocumentNumber;
use App\Support\Money;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

/**
 * The only way money enters the books: balanced double-entry journal entries.
 */
class LedgerService
{
    /**
     * @param  array<int, array{account: Account|string, debit?: float|int|string, credit?: float|int|string, memo?: string}>  $lines
     */
    public function post(string $date, string $description, array $lines, ?Model $source = null): JournalEntry
    {
        $prepared = [];
        $debits = 0;
        $credits = 0;

        foreach ($lines as $line) {
            $account = $line['account'] instanceof Account ? $line['account'] : Account::byCode($line['account']);
            if (! $account->is_postable) {
                throw new InvalidArgumentException("Account {$account->code} is a heading and cannot take postings.");
            }
            $debit = Money::toCents($line['debit'] ?? 0);
            $credit = Money::toCents($line['credit'] ?? 0);
            if ($debit < 0 || $credit < 0 || ($debit > 0 && $credit > 0)) {
                throw new InvalidArgumentException('Each journal line needs either a positive debit or a positive credit.');
            }
            if ($debit === 0 && $credit === 0) {
                continue;
            }
            $debits += $debit;
            $credits += $credit;
            $prepared[] = [
                'account_id' => $account->id,
                'debit' => Money::fromCents($debit),
                'credit' => Money::fromCents($credit),
                'memo' => $line['memo'] ?? null,
            ];
        }

        if ($prepared === [] || $debits !== $credits) {
            throw new InvalidArgumentException(sprintf(
                'Journal entry is not balanced: debits %s, credits %s.',
                number_format(Money::fromCents($debits), 2),
                number_format(Money::fromCents($credits), 2),
            ));
        }

        return DB::transaction(function () use ($date, $description, $prepared, $source) {
            $entry = JournalEntry::create([
                'number' => DocumentNumber::next(JournalEntry::class, 'JE-', 1, 6),
                'entry_date' => $date,
                'description' => $description,
                'source_type' => $source?->getMorphClass(),
                'source_id' => $source?->getKey(),
                'created_by' => auth()->id(),
            ]);
            $entry->lines()->createMany($prepared);

            return $entry;
        });
    }

    /** Balance of an account in its normal direction (positive = normal). */
    public function balance(Account $account, ?string $from = null, ?string $to = null): float
    {
        $sums = $account->lines()
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_lines.journal_entry_id')
            ->when($from, fn ($q) => $q->where('journal_entries.entry_date', '>=', $from))
            ->when($to, fn ($q) => $q->where('journal_entries.entry_date', '<=', $to))
            ->selectRaw('COALESCE(SUM(debit),0) d, COALESCE(SUM(credit),0) c')
            ->first();

        $net = (float) $sums->d - (float) $sums->c;

        return round($account->isDebitNormal() ? $net : -$net, 2);
    }

    /** Net movement of all accounts of a type (e.g. revenue) within a period, in the type's normal direction. */
    public function totalForType(string $type, string $from, string $to): float
    {
        $row = DB::table('journal_lines')
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_lines.journal_entry_id')
            ->join('accounts', 'accounts.id', '=', 'journal_lines.account_id')
            ->where('accounts.type', $type)
            ->whereBetween('journal_entries.entry_date', [$from, $to])
            ->selectRaw('COALESCE(SUM(debit),0) d, COALESCE(SUM(credit),0) c')
            ->first();

        $net = (float) $row->d - (float) $row->c;

        return round(in_array($type, ['asset', 'expense'], true) ? $net : -$net, 2);
    }
}
