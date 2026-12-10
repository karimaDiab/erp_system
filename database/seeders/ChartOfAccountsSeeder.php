<?php

namespace Database\Seeders;

use App\Models\Account;
use Illuminate\Database\Seeder;

class ChartOfAccountsSeeder extends Seeder
{
    public function run(): void
    {
        // [code, name, type, parent code, postable]
        $rows = [
            ['1000', 'Assets', 'asset', null, false],
            ['1100', 'Cash at banks', 'asset', '1000', false],
            ['1110', 'National Bank of Egypt · Current', 'asset', '1100', true],
            ['1120', 'CIB · Current', 'asset', '1100', true],
            ['1130', 'Banque Misr · Payroll', 'asset', '1100', true],
            ['1200', 'Accounts receivable', 'asset', '1000', true],
            ['1300', 'Inventory', 'asset', '1000', true],
            ['1400', 'VAT input', 'asset', '1000', true],
            ['1500', 'Fixed assets', 'asset', '1000', true],
            ['2000', 'Accounts payable', 'liability', null, true],
            ['2100', 'Salaries payable', 'liability', null, true],
            ['2200', 'VAT output', 'liability', null, true],
            ['3000', 'Equity', 'equity', null, false],
            ['3100', 'Owner capital', 'equity', '3000', true],
            ['3200', 'Retained earnings', 'equity', '3000', true],
            ['4000', 'Sales revenue', 'revenue', null, true],
            ['4100', 'Service revenue', 'revenue', null, true],
            ['5000', 'Cost of goods sold', 'expense', null, true],
            ['6000', 'Salaries and wages', 'expense', null, true],
            ['6100', 'Rent', 'expense', null, true],
            ['6200', 'Utilities', 'expense', null, true],
            ['6300', 'Transport and logistics', 'expense', null, true],
            ['6400', 'Maintenance', 'expense', null, true],
            ['6500', 'Office supplies', 'expense', null, true],
        ];

        foreach ($rows as [$code, $name, $type, $parent, $postable]) {
            Account::updateOrCreate(['code' => $code], [
                'name' => $name,
                'type' => $type,
                'parent_id' => $parent ? Account::where('code', $parent)->value('id') : null,
                'is_postable' => $postable,
            ]);
        }
    }
}
