<?php

namespace Database\Seeders;

use App\Models\Account;
use App\Models\BankAccount;
use App\Models\Branch;
use App\Models\Customer;
use App\Models\Department;
use App\Models\Item;
use App\Models\Supplier;
use App\Models\User;
use App\Models\Warehouse;
use Illuminate\Database\Seeder;

class MasterDataSeeder extends Seeder
{
    /** Local development accounts. Every one uses the password "password". */
    public const USERS = [
        ['Admin User', 'admin@erp.test', 'System administrator', 'Administrator'],
        ['Mona Hassan', 'mona@erp.test', 'Finance manager', 'Finance manager'],
        ['Ahmed Kamal', 'ahmed@erp.test', 'Accountant', 'Accountant'],
        ['Sara Raouf', 'viewer@erp.test', 'HR specialist', 'Viewer'],
    ];

    public function run(): void
    {
        $branches = collect([
            ['HQ', 'Head office', 'Cairo', 'live'],
            ['OCT', 'Main warehouse', '6th of October', 'live'],
            ['ALX', 'Alexandria branch', 'Alexandria', 'live'],
            ['SUZ', 'Suez site', 'Suez', 'planned'],
        ])->mapWithKeys(fn ($b) => [$b[0] => Branch::updateOrCreate(['code' => $b[0]], ['name' => $b[1], 'city' => $b[2], 'status' => $b[3]])]);

        foreach (self::USERS as [$name, $email, $title, $role]) {
            User::updateOrCreate(['email' => $email], [
                'name' => $name,
                'password' => 'password',
                'job_title' => $title,
                'branch_id' => $branches['HQ']->id,
                'status' => 'active',
            ])->syncRoles([$role]);
        }

        foreach (['Finance', 'Human resources', 'Sales', 'Procurement', 'Operations', 'Warehouse', 'IT'] as $d) {
            Department::firstOrCreate(['name' => $d]);
        }

        foreach ([['WH-OCT', 'Main warehouse', 'OCT', 12000], ['WH-ALX', 'Alexandria store', 'ALX', 4200], ['WH-SUZ', 'Suez site store', 'SUZ', 1500]] as [$code, $name, $branch, $cap]) {
            Warehouse::updateOrCreate(['code' => $code], ['name' => $name, 'branch_id' => $branches[$branch]->id, 'capacity_m2' => $cap]);
        }

        foreach ([
            ['1110', 'National Bank of Egypt', 'current', '4471'],
            ['1120', 'CIB', 'current', '0932'],
            ['1130', 'Banque Misr', 'payroll', '2210'],
        ] as [$code, $bank, $kind, $last4]) {
            BankAccount::updateOrCreate(['account_id' => Account::byCode($code)->id], ['name' => "{$bank} {$kind}", 'bank' => $bank, 'kind' => $kind, 'number_last4' => $last4]);
        }

        foreach ([
            ['C-001', 'Delta Retail', 'Cairo', 30], ['C-002', 'Pharaoh Pharma', 'Giza', 30], ['C-003', 'Nile Hotels', 'Luxor', 30],
            ['C-004', 'Sinai Builders', 'Sharm El-Sheikh', 30], ['C-005', 'Horus Foods', 'Alexandria', 30], ['C-006', 'Red Sea Resorts', 'Hurghada', 30],
            ['C-007', 'Cairo Mall Group', 'Cairo', 45], ['C-008', 'Aswan Agro', 'Aswan', 60],
        ] as [$code, $name, $city, $terms]) {
            Customer::updateOrCreate(['code' => $code], ['name' => $name, 'city' => $city, 'payment_terms_days' => $terms, 'tax_id' => sprintf('%03d-%03d-%03d', crc32($code) % 1000, crc32($name) % 1000, $terms * 7)]);
        }

        foreach ([
            ['S-001', 'Nile Steel', 'Raw materials', 'Helwan'], ['S-002', 'Suez Cement', 'Raw materials', 'Suez'],
            ['S-003', 'Delta Plastics', 'Raw materials', 'Tanta'], ['S-004', 'Cairo Logistics', 'Transport', 'Cairo'],
            ['S-005', 'Egypt Power Co.', 'Utilities', 'Cairo'], ['S-006', 'October Properties', 'Rent', '6th of October'],
            ['S-007', 'Office Hub', 'Office supplies', 'Cairo'],
        ] as [$code, $name, $category, $city]) {
            Supplier::updateOrCreate(['code' => $code], ['name' => $name, 'category' => $category, 'city' => $city, 'payment_terms_days' => 30]);
        }

        foreach ([
            ['RM-CEM-50', 'Cement bags 50kg', 'Building materials', 'raw_material', 'bag', 210, 0, 120],
            ['RM-PVC-4', 'PVC pipe 4in', 'Plumbing', 'raw_material', 'pcs', 145, 0, 150],
            ['RM-REB-12', 'Steel rebar 12mm', 'Steel', 'raw_material', 'ton', 38500, 0, 3],
            ['RM-HLM', 'Safety helmets', 'Safety', 'raw_material', 'pcs', 180, 0, 60],
            ['FG-PNL-A', 'Precast panel type A', 'Precast', 'finished_good', 'pcs', 3400, 5200, 20],
            ['FG-PNL-B', 'Precast panel type B', 'Precast', 'finished_good', 'pcs', 4100, 6350, 20],
            ['FG-BLK-20', 'Concrete block 20cm', 'Blocks', 'finished_good', 'pallet', 1450, 2300, 40],
            ['SV-INST', 'Installation service', 'Services', 'service', 'day', 0, 8500, 0],
            ['SV-DLV', 'Delivery', 'Services', 'service', 'trip', 0, 1800, 0],
        ] as [$sku, $name, $cat, $kind, $unit, $cost, $price, $reorder]) {
            Item::updateOrCreate(['sku' => $sku], compact('name', 'kind', 'unit') + ['category' => $cat, 'unit_cost' => $cost, 'sale_price' => $price, 'reorder_point' => $reorder]);
        }
    }
}
