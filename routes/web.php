<?php

use App\Http\Controllers\Auth\SessionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Finance\BillController;
use App\Http\Controllers\Finance\FinanceOverviewController;
use App\Http\Controllers\Finance\InvoiceController;
use App\Http\Controllers\Finance\JournalController;
use App\Http\Controllers\LocaleController;
use Illuminate\Support\Facades\Route;

Route::post('/locale', LocaleController::class)->name('locale');

Route::middleware('guest')->group(function () {
    Route::get('/sign-in', [SessionController::class, 'create'])->name('login');
    Route::post('/sign-in', [SessionController::class, 'store'])->middleware('throttle:20,1');
});

Route::middleware('auth')->group(function () {
    Route::post('/sign-out', [SessionController::class, 'destroy'])->name('logout');
    Route::get('/', DashboardController::class)->name('dashboard');

    // Phase 1 · Finance (live)
    Route::prefix('finance')->name('finance.')->group(function () {
        Route::middleware('permission:finance.view')->group(function () {
            Route::get('/', FinanceOverviewController::class)->name('overview');
            Route::get('/invoices', [InvoiceController::class, 'index'])->name('invoices.index');
            Route::get('/bills', [BillController::class, 'index'])->name('bills.index');
            Route::get('/ledger', [JournalController::class, 'index'])->name('ledger');
        });
        Route::middleware('permission:finance.manage')->group(function () {
            Route::get('/invoices/create', [InvoiceController::class, 'create'])->name('invoices.create');
            Route::post('/invoices', [InvoiceController::class, 'store'])->name('invoices.store');
            Route::get('/bills/create', [BillController::class, 'create'])->name('bills.create');
            Route::post('/bills', [BillController::class, 'store'])->name('bills.store');
        });
        Route::middleware('permission:finance.approve')->group(function () {
            Route::post('/invoices/{invoice}/issue', [InvoiceController::class, 'issue'])->name('invoices.issue');
            Route::post('/invoices/{invoice}/payments', [InvoiceController::class, 'pay'])->name('invoices.pay');
            Route::post('/bills/{bill}/approve', [BillController::class, 'approve'])->name('bills.approve');
            Route::post('/bills/{bill}/payments', [BillController::class, 'pay'])->name('bills.pay');
            Route::post('/ledger/entries', [JournalController::class, 'store'])->name('ledger.store');
        });
        Route::get('/invoices/{invoice}', [InvoiceController::class, 'show'])->middleware('permission:finance.view')->name('invoices.show');
    });

    // Modules still on sample data; each gets wired to the database in its phase.
    foreach ([
        'hr' => 'HR', 'inventory' => 'Inventory', 'sales' => 'Sales', 'procurement' => 'Procurement',
        'production' => 'Production', 'crm' => 'CRM', 'supply-chain' => 'SupplyChain', 'projects' => 'Projects',
        'approvals' => 'Approvals', 'integrations' => 'Integrations', 'analytics' => 'Analytics',
    ] as $path => $page) {
        Route::inertia("/{$path}", $page)->middleware('permission:'.str_replace('-', '_', $path).'.view')->name($path);
    }
    Route::inertia('/admin', 'Administration')->middleware('permission:admin.manage')->name('admin');
});
