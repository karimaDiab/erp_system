<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Models\BankAccount;
use App\Models\Bill;
use App\Models\Invoice;
use App\Models\Payment;
use App\Services\LedgerService;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class FinanceOverviewController extends Controller
{
    public function __invoke(LedgerService $ledger): Response
    {
        $today = Carbon::today();
        $openInvoices = Invoice::with('customer')->where('status', 'sent')->get();
        $openBills = Bill::where('status', 'approved')->get();

        $monthStart = $today->copy()->startOfMonth();
        $prevStart = $monthStart->copy()->subMonthNoOverflow();
        $prevEnd = $prevStart->copy()->addDays($today->day - 1)->min($prevStart->copy()->endOfMonth());
        $profit = fn (Carbon $from, Carbon $to) => $ledger->totalForType('revenue', $from->toDateString(), $to->toDateString())
            - $ledger->totalForType('expense', $from->toDateString(), $to->toDateString());
        $profitMtd = $profit($monthStart, $today);
        $profitPrev = $profit($prevStart, $prevEnd);

        // Receivables aging buckets by days past due.
        $buckets = ['Not yet due' => 0, '1–30 days' => 0, '31–60 days' => 0, '61–90 days' => 0, '90+ days' => 0];
        foreach ($openInvoices as $inv) {
            $d = $inv->daysOverdue($today);
            $key = match (true) {
                $d === 0 => 'Not yet due',
                $d <= 30 => '1–30 days',
                $d <= 60 => '31–60 days',
                $d <= 90 => '61–90 days',
                default => '90+ days',
            };
            $buckets[$key] += $inv->outstanding();
        }

        // Cash in / out for the last 6 months, from payments.
        $cashFlow = collect(range(5, 0))->map(function (int $back) use ($monthStart) {
            $from = $monthStart->copy()->subMonthsNoOverflow($back);
            $to = $from->copy()->endOfMonth();
            $sum = fn (string $dir) => (float) Payment::where('direction', $dir)->whereBetween('paid_on', [$from, $to])->sum('amount');

            return ['month' => $from->format('Y-m'), 'in' => $sum('in'), 'out' => $sum('out')];
        });

        return Inertia::render('Finance/Overview', [
            'stats' => [
                'receivables' => round($openInvoices->sum(fn ($i) => $i->outstanding()), 2),
                'overdueCount' => $openInvoices->filter(fn ($i) => $i->daysOverdue($today) > 0)->count(),
                'payables' => round($openBills->sum(fn ($b) => $b->outstanding()), 2),
                'billsDueThisWeek' => $openBills->filter(fn ($b) => $b->due_date->between($today, $today->copy()->addDays(7)))->count(),
                'profitMtd' => $profitMtd,
                'profitChangePct' => $profitPrev != 0.0 ? round(($profitMtd - $profitPrev) / abs($profitPrev) * 100, 1) : null,
                'etaAccepted' => Invoice::where('eta_status', 'accepted')->count(),
                'etaTotal' => Invoice::where('eta_status', '!=', 'not_submitted')->count(),
            ],
            'invoices' => Invoice::with('customer')->where('status', '!=', 'void')->latest('issue_date')->latest('id')->limit(8)->get()
                ->map(fn (Invoice $i) => InvoiceController::row($i)),
            'aging' => collect($buckets)->map(fn ($v, $k) => ['label' => $k, 'value' => round($v, 2)])->values(),
            'cashFlow' => $cashFlow,
            'banks' => BankAccount::with('account')->get()->map(fn (BankAccount $b) => [
                'id' => $b->id,
                'name' => $b->bank,
                'account' => ucfirst($b->kind).' ·· '.$b->number_last4,
                'kind' => $b->kind,
                'last4' => $b->number_last4,
                'balance' => $ledger->balance($b->account),
            ]),
        ]);
    }
}
