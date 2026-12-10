<?php

namespace App\Http\Controllers;

use App\Models\Account;
use App\Models\AuditLog;
use App\Models\BankAccount;
use App\Models\Invoice;
use App\Services\LedgerService;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(LedgerService $ledger): Response
    {
        $today = Carbon::today();
        $monthStart = $today->copy()->startOfMonth();
        $prevStart = $monthStart->copy()->subMonthNoOverflow();
        $prevEnd = $prevStart->copy()->addDays($today->day - 1)->min($prevStart->copy()->endOfMonth());

        $revenueMtd = $ledger->totalForType('revenue', $monthStart->toDateString(), $today->toDateString());
        $revenuePrev = $ledger->totalForType('revenue', $prevStart->toDateString(), $prevEnd->toDateString());

        $months = collect(range(11, 0))->map(function (int $back) use ($monthStart, $ledger) {
            $from = $monthStart->copy()->subMonthsNoOverflow($back);
            $to = $from->copy()->endOfMonth();

            return [
                'month' => $from->format('Y-m'),
                'revenue' => $ledger->totalForType('revenue', $from->toDateString(), $to->toDateString()),
                'expenses' => $ledger->totalForType('expense', $from->toDateString(), $to->toDateString()),
            ];
        });

        return Inertia::render('Dashboard', [
            'stats' => [
                'revenueMtd' => $revenueMtd,
                'revenueChangePct' => $revenuePrev != 0.0 ? round(($revenueMtd - $revenuePrev) / abs($revenuePrev) * 100, 1) : null,
                'cash' => round(BankAccount::with('account')->get()->sum(fn ($b) => $ledger->balance($b->account)), 2),
                'bankCount' => BankAccount::count(),
                'receivables' => $ledger->balance(Account::byCode(Account::AR)),
                'overdueInvoices' => Invoice::where('status', 'sent')->where('due_date', '<', $today)->count(),
            ],
            'revenueChart' => $months,
            'activity' => AuditLog::with('user')->whereIn('event', ['created', 'issued', 'approved', 'login'])
                ->latest('created_at')->latest('id')->limit(5)->get()
                ->map(fn (AuditLog $l) => [
                    'id' => $l->id,
                    'title' => $l->title(),
                    'by' => $l->user?->name,
                    'at' => $l->created_at->toIso8601String(),
                ]),
        ]);
    }
}
