<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\BankAccount;
use App\Models\Bill;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Supplier;
use App\Models\User;
use App\Services\LedgerService;
use Database\Seeders\ChartOfAccountsSeeder;
use Database\Seeders\MasterDataSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class FinanceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RolesAndPermissionsSeeder::class, ChartOfAccountsSeeder::class, MasterDataSeeder::class]);
    }

    private function user(string $email): User
    {
        return User::where('email', $email)->firstOrFail();
    }

    private function balance(string $code): float
    {
        return app(LedgerService::class)->balance(Account::byCode($code));
    }

    private function invoicePayload(array $override = []): array
    {
        return array_merge([
            'customer_id' => Customer::first()->id,
            'issue_date' => now()->toDateString(),
            'due_date' => now()->addDays(30)->toDateString(),
            'lines' => [
                ['description' => 'Panels', 'quantity' => 3, 'unit_price' => 1000, 'tax_rate' => 14],
                ['description' => 'Delivery', 'quantity' => 1, 'unit_price' => 500.5, 'tax_rate' => 14],
            ],
        ], $override);
    }

    public function test_ledger_refuses_unbalanced_entries(): void
    {
        $this->expectException(InvalidArgumentException::class);
        app(LedgerService::class)->post(now()->toDateString(), 'Bad', [
            ['account' => Account::AR, 'debit' => 100],
            ['account' => Account::SALES, 'credit' => 99.99],
        ]);
    }

    public function test_ledger_refuses_heading_accounts(): void
    {
        $this->expectException(InvalidArgumentException::class);
        app(LedgerService::class)->post(now()->toDateString(), 'Heading', [
            ['account' => '1000', 'debit' => 10],
            ['account' => Account::SALES, 'credit' => 10],
        ]);
    }

    public function test_invoice_is_priced_issued_and_paid_through_the_ledger(): void
    {
        $this->actingAs($this->user('mona@erp.test'));

        $this->post('/finance/invoices', $this->invoicePayload(['issue' => true]))->assertRedirect();
        $invoice = Invoice::firstOrFail();

        // 3,500.50 + 14% VAT (490.07) = 3,990.57
        $this->assertSame('3500.50', $invoice->subtotal);
        $this->assertSame('490.07', $invoice->tax_total);
        $this->assertSame('3990.57', $invoice->total);
        $this->assertSame('sent', $invoice->status);
        $this->assertEquals(3990.57, $this->balance(Account::AR));
        $this->assertEquals(3500.50, $this->balance(Account::SALES));
        $this->assertEquals(490.07, $this->balance(Account::VAT_OUTPUT));

        $bank = BankAccount::first();
        $this->post("/finance/invoices/{$invoice->id}/payments", ['bank_account_id' => $bank->id, 'amount' => 1000, 'paid_on' => now()->toDateString()])->assertSessionHasNoErrors();
        $this->assertSame('sent', $invoice->fresh()->status);

        // Paying more than is due is refused.
        $this->post("/finance/invoices/{$invoice->id}/payments", ['bank_account_id' => $bank->id, 'amount' => 5000, 'paid_on' => now()->toDateString()])->assertSessionHasErrors('amount');

        $this->post("/finance/invoices/{$invoice->id}/payments", ['bank_account_id' => $bank->id, 'amount' => 2990.57, 'paid_on' => now()->toDateString()])->assertSessionHasNoErrors();
        $this->assertSame('paid', $invoice->fresh()->status);
        $this->assertEquals(0, $this->balance(Account::AR));
        $this->assertEquals(3990.57, $this->balance('1110'));
    }

    public function test_draft_invoice_does_not_touch_the_ledger_and_cannot_be_issued_twice(): void
    {
        $this->actingAs($this->user('mona@erp.test'));
        $this->post('/finance/invoices', $this->invoicePayload())->assertRedirect();
        $invoice = Invoice::firstOrFail();
        $this->assertSame('draft', $invoice->status);
        $this->assertEquals(0, $this->balance(Account::AR));

        $this->post("/finance/invoices/{$invoice->id}/issue")->assertSessionHasNoErrors();
        $this->post("/finance/invoices/{$invoice->id}/issue")->assertSessionHasErrors('invoice');
        $this->assertSame(1, $invoice->fresh()->journalEntry->lines()->where('account_id', Account::byCode(Account::AR)->id)->count());
    }

    public function test_invoice_validation(): void
    {
        $this->actingAs($this->user('mona@erp.test'));
        $this->post('/finance/invoices', $this->invoicePayload(['lines' => [], 'due_date' => now()->subDay()->toDateString()]))
            ->assertSessionHasErrors(['lines', 'due_date']);
        $this->assertSame(0, Invoice::count());
    }

    public function test_bill_approval_and_payment(): void
    {
        $this->actingAs($this->user('mona@erp.test'));
        $rent = Account::byCode('6100');
        $this->post('/finance/bills', [
            'supplier_id' => Supplier::first()->id,
            'bill_date' => now()->toDateString(),
            'due_date' => now()->addDays(30)->toDateString(),
            'lines' => [['account_id' => $rent->id, 'description' => 'Rent', 'quantity' => 1, 'unit_price' => 10000, 'tax_rate' => 14]],
        ])->assertRedirect();
        $bill = Bill::firstOrFail();

        $this->post("/finance/bills/{$bill->id}/approve")->assertSessionHasNoErrors();
        $this->assertEquals(11400, $this->balance(Account::AP));
        $this->assertEquals(10000, $this->balance('6100'));
        $this->assertEquals(1400, $this->balance(Account::VAT_INPUT));

        $this->post("/finance/bills/{$bill->id}/payments", ['bank_account_id' => BankAccount::first()->id, 'amount' => 11400, 'paid_on' => now()->toDateString()])->assertSessionHasNoErrors();
        $this->assertSame('paid', $bill->fresh()->status);
        $this->assertEquals(0, $this->balance(Account::AP));
    }

    public function test_accountant_can_draft_but_not_issue(): void
    {
        $this->actingAs($this->user('ahmed@erp.test'));
        $this->post('/finance/invoices', $this->invoicePayload())->assertRedirect();
        $invoice = Invoice::firstOrFail();
        $this->post("/finance/invoices/{$invoice->id}/issue")->assertForbidden();
        $this->post('/finance/invoices', $this->invoicePayload(['issue' => true]))->assertForbidden();
        $this->assertSame(1, Invoice::count());
        $this->assertSame('draft', $invoice->fresh()->status);
    }

    public function test_viewer_can_read_finance_but_not_write(): void
    {
        $this->actingAs($this->user('viewer@erp.test'));
        $this->get('/finance')->assertOk();
        $this->get('/finance/invoices/create')->assertForbidden();
        $this->post('/finance/invoices', $this->invoicePayload())->assertForbidden();
        $this->get('/admin')->assertForbidden();
    }

    public function test_finance_pages_render(): void
    {
        $this->actingAs($this->user('admin@erp.test'));
        foreach (['/', '/finance', '/finance/invoices', '/finance/invoices/create', '/finance/bills', '/finance/bills/create', '/finance/ledger', '/hr', '/admin'] as $url) {
            $this->get($url)->assertOk();
        }
    }
}
