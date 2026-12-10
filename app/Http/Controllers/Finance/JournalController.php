<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\JournalEntry;
use App\Services\LedgerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class JournalController extends Controller
{
    /** @return list<array<string, mixed>> */
    public static function entryLines(?JournalEntry $entry): array
    {
        if (! $entry) {
            return [];
        }

        return $entry->lines->map(fn ($l) => [
            'account' => $l->account->code.' · '.$l->account->name,
            'debit' => (float) $l->debit,
            'credit' => (float) $l->credit,
        ])->all();
    }

    public function index(): Response
    {
        $totals = DB::table('journal_lines')
            ->selectRaw('account_id, SUM(debit) d, SUM(credit) c')
            ->groupBy('account_id')->get()->keyBy('account_id');

        $trial = Account::where('is_postable', true)->orderBy('code')->get()
            ->map(function (Account $a) use ($totals) {
                $net = (float) ($totals[$a->id]->d ?? 0) - (float) ($totals[$a->id]->c ?? 0);

                return [
                    'code' => $a->code,
                    'name' => $a->name,
                    'type' => $a->type,
                    'debit' => $net > 0 ? round($net, 2) : 0,
                    'credit' => $net < 0 ? round(-$net, 2) : 0,
                ];
            })
            ->filter(fn ($r) => $r['debit'] != 0 || $r['credit'] != 0)->values();

        $entries = JournalEntry::with('lines.account')->latest('entry_date')->latest('id')->paginate(10)
            ->through(fn (JournalEntry $e) => [
                'id' => $e->id,
                'number' => $e->number,
                'date' => $e->entry_date->toDateString(),
                'description' => $e->description,
                'lines' => self::entryLines($e),
            ]);

        return Inertia::render('Finance/Ledger', [
            'trialBalance' => $trial,
            'entries' => $entries,
            'accounts' => Account::where('is_postable', true)->orderBy('code')->get(['id', 'code', 'name']),
        ]);
    }

    /** Manual journal entry (adjustments, opening balances). */
    public function store(Request $request, LedgerService $ledger): RedirectResponse
    {
        $data = $request->validate([
            'entry_date' => ['required', 'date'],
            'description' => ['required', 'string', 'max:255'],
            'lines' => ['required', 'array', 'min:2', 'max:30'],
            'lines.*.account_id' => ['required', 'exists:accounts,id'],
            'lines.*.debit' => ['nullable', 'numeric', 'min:0'],
            'lines.*.credit' => ['nullable', 'numeric', 'min:0'],
        ]);

        try {
            $entry = $ledger->post($data['entry_date'], $data['description'], collect($data['lines'])->map(fn ($l) => [
                'account' => Account::findOrFail($l['account_id']),
                'debit' => $l['debit'] ?? 0,
                'credit' => $l['credit'] ?? 0,
            ])->all());
        } catch (\InvalidArgumentException $e) {
            return back()->withErrors(['lines' => __('Debits and credits must be equal, and each line needs one of them.')]);
        }

        return back()->with('success', __('Journal entry :number posted.', ['number' => $entry->number]));
    }
}
