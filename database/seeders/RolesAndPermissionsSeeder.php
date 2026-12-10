<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    public const MODULE_VIEWS = [
        'hr.view', 'inventory.view', 'sales.view', 'procurement.view', 'production.view', 'crm.view',
        'supply_chain.view', 'projects.view', 'approvals.view', 'integrations.view', 'analytics.view',
    ];

    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $finance = ['finance.view', 'finance.manage', 'finance.approve'];
        foreach ([...$finance, ...self::MODULE_VIEWS, 'admin.manage'] as $name) {
            Permission::findOrCreate($name);
        }

        Role::findOrCreate('Administrator'); // everything, through Gate::before
        Role::findOrCreate('Finance manager')->syncPermissions([...$finance, 'approvals.view', 'analytics.view', 'sales.view', 'procurement.view']);
        Role::findOrCreate('Accountant')->syncPermissions(['finance.view', 'finance.manage']);
        Role::findOrCreate('Viewer')->syncPermissions(['finance.view', ...self::MODULE_VIEWS]);
    }
}
