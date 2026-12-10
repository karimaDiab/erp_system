<?php

namespace Database\Seeders;

use App\Models\Account;
use App\Models\BankAccount;
use App\Models\Customer;
use App\Models\Item;
use App\Models\Supplier;
use App\Services\BillService;
use App\Services\InvoiceService;
use App\Services\LedgerService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * Twelve months of believable activity, all posted through the real services,
 * so every figure on screen comes from the ledger.
 */
class DemoFinanceSeeder extends Seeder
{
    public function run(LedgerService $ledger, InvoiceService $invoices, BillService $bills): void
    {
        mt_srand(2026);
        $today = Carbon::today();
        $start = $today->copy()->startOfMonth()->subMonthsNoOverflow(11);

        $nbe = BankAccount::where('number_last4', '4471')->firstOrFail();
        $cib = BankAccount::where('number_last4', '0932')->firstOrFail();
        $payroll = BankAccount::where('number_last4', '2210')->firstOrFail();

        $ledger->post($start->toDateString(), 'Opening capital', [
            ['account' => $nbe->account, 'debit' => 4_000_000],
            ['account' => $cib->account, 'debit' => 2_500_000],
            ['account' => $payroll->account, 'debit' => 900_000],
            ['account' => Account::CAPITAL, 'credit' => 7_400_000],
        ]);

        $customers = Customer::all();
        $products = Item::whereIn('kind', ['finished_good', 'service'])->get();
        $suppliers = Supplier::all()->keyBy('category');
        $accounts = Account::whereIn('code', ['5000', '6100', '6200', '6300', '6500'])->get()->keyBy('code');

        for ($m = 0; $m < 12; $m++) {
            $monthStart = $start->copy()->addMonthsNoOverflow($m);
            $growth = 1 + $m * 0.035;

            // Customer invoices: 4–6 a month.
            $count = mt_rand(4, 6);
            for ($i = 0; $i < $count; $i++) {
                $issue = $monthStart->copy()->addDays(mt_rand(0, 26));
                if ($issue->gt($today)) {
                    continue;
                }
                $customer = $customers->random();
                $lines = $products->random(mt_rand(1, 3))->map(fn (Item $p) => [
                    'item_id' => $p->id,
                    'description' => $p->name,
                    'quantity' => $p->kind === 'service' ? mt_rand(2, 12) : (int) round(mt_rand(28, 90) * $growth),
                    'unit_price' => (float) $p->sale_price,
                    'tax_rate' => 14,
                ])->values()->all();
                $invoice = $invoices->createDraft([
                    'customer_id' => $customer->id,
                    'issue_date' => $issue->toDateString(),
                    'due_date' => $issue->copy()->addDays($customer->payment_terms_days)->toDateString(),
                    'lines' => $lines,
                ]);
                $invoices->issue($invoice);
                $invoice->update(['eta_status' => 'accepted']);

                // Most invoices get paid a few weeks after issue; recent ones stay open.
                $paidOn = $issue->copy()->addDays(mt_rand(10, 50));
                if ($paidOn->lt($today) && mt_rand(1, 100) <= 88) {
                    $invoices->recordPayment($invoice->fresh(), mt_rand(0, 1) ? $nbe : $cib, $invoice->outstanding(), $paidOn->toDateString(), 'TRF-'.mt_rand(100000, 999999));
                }
            }

            // Monthly bills: materials, rent, utilities, logistics, supplies.
            foreach ([
                ['Raw materials', '5000', 'Materials for production', (int) (mt_rand(380_000, 520_000) * $growth)],
                ['Rent', '6100', 'Warehouse and office rent', 185_000],
                ['Utilities', '6200', 'Electricity and water', mt_rand(38_000, 61_000)],
                ['Transport', '6300', 'Deliveries and freight', (int) (mt_rand(42_000, 70_000) * $growth)],
                ['Office supplies', '6500', 'Stationery and consumables', mt_rand(6_000, 14_000)],
            ] as [$category, $code, $description, $amount]) {
                $billDate = $monthStart->copy()->addDays(mt_rand(0, 20));
                if ($billDate->gt($today)) {
                    continue;
                }
                $bill = $bills->createDraft([
                    'supplier_id' => $suppliers[$category]->id,
                    'supplier_reference' => strtoupper(substr($category, 0, 3)).'-'.mt_rand(1000, 9999),
                    'bill_date' => $billDate->toDateString(),
                    'due_date' => $billDate->copy()->addDays(30)->toDateString(),
                    'lines' => [['account_id' => $accounts[$code]->id, 'description' => $description, 'quantity' => 1, 'unit_price' => $amount, 'tax_rate' => $code === '6100' ? 0 : 14]],
                ]);
                $bills->approve($bill);
                $payOn = $billDate->copy()->addDays(mt_rand(12, 35));
                if ($payOn->lt($today)) {
                    // Pay from whichever current account holds more money.
                    $from = $ledger->balance($nbe->account) >= $ledger->balance($cib->account) ? $nbe : $cib;
                    $bills->pay($bill->fresh(), $from, $bill->outstanding(), $payOn->toDateString(), 'CHQ-'.mt_rand(10000, 99999));
                }
            }

            // Payroll on the 25th.
            $payday = $monthStart->copy()->day(25);
            if ($payday->lte($today)) {
                $salaries = round(640_000 * (1 + $m * 0.006), 2);
                $ledger->post($payday->toDateString(), 'Payroll · '.$monthStart->format('F Y'), [
                    ['account' => '6000', 'debit' => $salaries],
                    ['account' => $payroll->account, 'credit' => $salaries],
                ]);
                // Top up the payroll account from the richer current account.
                $from = $ledger->balance($nbe->account) >= $ledger->balance($cib->account) ? $nbe : $cib;
                $ledger->post($payday->toDateString(), 'Transfer to payroll account', [
                    ['account' => $payroll->account, 'debit' => $salaries],
                    ['account' => $from->account, 'credit' => $salaries],
                ]);
            }
        }

        // A couple of drafts waiting for someone to act.
        $invoices->createDraft([
            'customer_id' => $customers->first()->id,
            'issue_date' => $today->toDateString(),
            'due_date' => $today->copy()->addDays(30)->toDateString(),
            'lines' => [['item_id' => $products->first()->id, 'description' => $products->first()->name, 'quantity' => 24, 'unit_price' => (float) $products->first()->sale_price, 'tax_rate' => 14]],
        ]);
        $bills->createDraft([
            'supplier_id' => $suppliers['Raw materials']->id,
            'supplier_reference' => 'STL-7781',
            'bill_date' => $today->toDateString(),
            'due_date' => $today->copy()->addDays(30)->toDateString(),
            'lines' => [['account_id' => $accounts['5000']->id, 'description' => 'Steel rebar 12mm · 6 t', 'quantity' => 6, 'unit_price' => 38_500, 'tax_rate' => 14]],
        ]);
    }
}
