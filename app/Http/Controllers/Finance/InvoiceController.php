<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Models\BankAccount;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Item;
use App\Services\InvoiceService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    /** @return array<string, mixed> */
    public static function row(Invoice $i): array
    {
        return [
            'id' => $i->id,
            'number' => $i->number,
            'customer' => $i->customer->name,
            'city' => $i->customer->city,
            'issue_date' => $i->issue_date->toDateString(),
            'due_date' => $i->due_date->toDateString(),
            'total' => (float) $i->total,
            'outstanding' => $i->outstanding(),
            'status' => $i->displayStatus(),
            'days_overdue' => $i->daysOverdue(),
        ];
    }

    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $search = trim($request->string('q')->toString());
        $today = Carbon::today()->toDateString();

        $invoices = Invoice::with('customer')
            ->when($search !== '', fn ($q) => $q->where(fn ($w) => $w
                ->where('number', 'like', "%{$search}%")
                ->orWhereHas('customer', fn ($c) => $c->where('name', 'like', "%{$search}%"))))
            ->when($status === 'unpaid', fn ($q) => $q->where('status', 'sent'))
            ->when($status === 'overdue', fn ($q) => $q->where('status', 'sent')->where('due_date', '<', $today))
            ->when(in_array($status, ['draft', 'paid', 'void'], true), fn ($q) => $q->where('status', $status))
            ->latest('issue_date')->latest('id')
            ->paginate(15)->withQueryString()
            ->through(fn (Invoice $i) => self::row($i));

        return Inertia::render('Finance/Invoices/Index', [
            'invoices' => $invoices,
            'filters' => ['status' => $status ?: 'all', 'q' => $search],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Finance/Invoices/Create', [
            'customers' => Customer::orderBy('name')->get(['id', 'name', 'city', 'payment_terms_days']),
            'items' => Item::whereIn('kind', ['finished_good', 'service'])->orderBy('name')->get(['id', 'sku', 'name', 'sale_price', 'unit']),
        ]);
    }

    public function store(Request $request, InvoiceService $service): RedirectResponse
    {
        $data = $request->validate([
            'customer_id' => ['required', 'exists:customers,id'],
            'issue_date' => ['required', 'date'],
            'due_date' => ['required', 'date', 'after_or_equal:issue_date'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'lines' => ['required', 'array', 'min:1', 'max:50'],
            'lines.*.item_id' => ['nullable', 'exists:items,id'],
            'lines.*.description' => ['required', 'string', 'max:255'],
            'lines.*.quantity' => ['required', 'numeric', 'gt:0', 'max:1000000'],
            'lines.*.unit_price' => ['required', 'numeric', 'min:0', 'max:100000000'],
            'lines.*.tax_rate' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        // Issuing posts to the ledger, so it needs the approver permission too.
        abort_if($request->boolean('issue') && ! $request->user()->can('finance.approve'), 403);

        $invoice = $service->createDraft($data);
        if ($request->boolean('issue')) {
            $service->issue($invoice);
        }

        return redirect()->route('finance.invoices.show', $invoice)->with('success', __('Invoice :number saved.', ['number' => $invoice->number]));
    }

    public function show(Invoice $invoice): Response
    {
        $invoice->load(['customer', 'lines', 'payments.bankAccount', 'journalEntry.lines.account']);

        return Inertia::render('Finance/Invoices/Show', [
            'invoice' => [
                ...self::row($invoice),
                'raw_status' => $invoice->status,
                'customer_tax_id' => $invoice->customer->tax_id,
                'subtotal' => (float) $invoice->subtotal,
                'tax_total' => (float) $invoice->tax_total,
                'amount_paid' => (float) $invoice->amount_paid,
                'notes' => $invoice->notes,
                'lines' => $invoice->lines->map(fn ($l) => [
                    'id' => $l->id,
                    'description' => $l->description,
                    'quantity' => (float) $l->quantity,
                    'unit_price' => (float) $l->unit_price,
                    'tax_rate' => (float) $l->tax_rate,
                    'line_total' => (float) $l->line_total,
                ]),
                'payments' => $invoice->payments->map(fn ($p) => [
                    'id' => $p->id,
                    'number' => $p->number,
                    'paid_on' => $p->paid_on->toDateString(),
                    'amount' => (float) $p->amount,
                    'bank' => $p->bankAccount->bank,
                    'reference' => $p->reference,
                ]),
                'journal' => JournalController::entryLines($invoice->journalEntry),
            ],
            'banks' => BankAccount::get(['id', 'bank', 'kind', 'number_last4']),
        ]);
    }

    public function issue(Invoice $invoice, InvoiceService $service): RedirectResponse
    {
        $service->issue($invoice);

        return back()->with('success', __('Invoice :number issued and posted to the ledger.', ['number' => $invoice->number]));
    }

    public function pay(Request $request, Invoice $invoice, InvoiceService $service): RedirectResponse
    {
        $data = $request->validate([
            'bank_account_id' => ['required', 'exists:bank_accounts,id'],
            'amount' => ['required', 'numeric', 'gt:0'],
            'paid_on' => ['required', 'date', 'before_or_equal:today'],
            'reference' => ['nullable', 'string', 'max:100'],
        ]);
        $service->recordPayment($invoice, BankAccount::findOrFail($data['bank_account_id']), (float) $data['amount'], $data['paid_on'], $data['reference'] ?? null);

        return back()->with('success', __('Payment recorded.'));
    }
}
