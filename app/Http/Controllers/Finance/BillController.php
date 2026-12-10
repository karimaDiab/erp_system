<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\BankAccount;
use App\Models\Bill;
use App\Models\Supplier;
use App\Services\BillService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class BillController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $today = Carbon::today()->toDateString();

        $bills = Bill::with('supplier')
            ->when($status === 'open', fn ($q) => $q->where('status', 'approved'))
            ->when($status === 'overdue', fn ($q) => $q->where('status', 'approved')->where('due_date', '<', $today))
            ->when(in_array($status, ['draft', 'paid'], true), fn ($q) => $q->where('status', $status))
            ->latest('bill_date')->latest('id')
            ->paginate(15)->withQueryString()
            ->through(fn (Bill $b) => [
                'id' => $b->id,
                'number' => $b->number,
                'supplier' => $b->supplier->name,
                'supplier_reference' => $b->supplier_reference,
                'bill_date' => $b->bill_date->toDateString(),
                'due_date' => $b->due_date->toDateString(),
                'total' => (float) $b->total,
                'outstanding' => $b->outstanding(),
                'status' => $b->displayStatus(),
                'raw_status' => $b->status,
                'days_overdue' => $b->daysOverdue(),
            ]);

        return Inertia::render('Finance/Bills/Index', [
            'bills' => $bills,
            'filters' => ['status' => $status ?: 'all'],
            'banks' => BankAccount::get(['id', 'bank', 'kind', 'number_last4']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Finance/Bills/Create', [
            'suppliers' => Supplier::orderBy('name')->get(['id', 'name', 'category', 'payment_terms_days']),
            'accounts' => Account::where('is_postable', true)->where(fn ($q) => $q->where('type', 'expense')->orWhere('code', 'like', '13%'))->orderBy('code')->get(['id', 'code', 'name']),
        ]);
    }

    public function store(Request $request, BillService $service): RedirectResponse
    {
        $data = $request->validate([
            'supplier_id' => ['required', 'exists:suppliers,id'],
            'supplier_reference' => ['nullable', 'string', 'max:60'],
            'bill_date' => ['required', 'date'],
            'due_date' => ['required', 'date', 'after_or_equal:bill_date'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'lines' => ['required', 'array', 'min:1', 'max:50'],
            'lines.*.account_id' => ['required', 'exists:accounts,id'],
            'lines.*.description' => ['required', 'string', 'max:255'],
            'lines.*.quantity' => ['required', 'numeric', 'gt:0', 'max:1000000'],
            'lines.*.unit_price' => ['required', 'numeric', 'min:0', 'max:100000000'],
            'lines.*.tax_rate' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $bill = $service->createDraft($data);

        return redirect()->route('finance.bills.index')->with('success', __('Bill :number saved as draft.', ['number' => $bill->number]));
    }

    public function approve(Bill $bill, BillService $service): RedirectResponse
    {
        $service->approve($bill);

        return back()->with('success', __('Bill :number approved and posted to the ledger.', ['number' => $bill->number]));
    }

    public function pay(Request $request, Bill $bill, BillService $service): RedirectResponse
    {
        $data = $request->validate([
            'bank_account_id' => ['required', 'exists:bank_accounts,id'],
            'amount' => ['required', 'numeric', 'gt:0'],
            'paid_on' => ['required', 'date', 'before_or_equal:today'],
            'reference' => ['nullable', 'string', 'max:100'],
        ]);
        $service->pay($bill, BankAccount::findOrFail($data['bank_account_id']), (float) $data['amount'], $data['paid_on'], $data['reference'] ?? null);

        return back()->with('success', __('Payment recorded.'));
    }
}
