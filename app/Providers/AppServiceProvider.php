<?php

namespace App\Providers;

use App\Models\Bill;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Item;
use App\Models\JournalEntry;
use App\Models\Payment;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        Model::shouldBeStrict(! $this->app->isProduction());

        Relation::enforceMorphMap([
            'invoice' => Invoice::class,
            'bill' => Bill::class,
            'payment' => Payment::class,
            'customer' => Customer::class,
            'supplier' => Supplier::class,
            'item' => Item::class,
            'journal_entry' => JournalEntry::class,
            'user' => User::class,
        ]);

        // Administrators can do everything.
        Gate::before(fn (User $user) => $user->hasRole('Administrator') ? true : null);
    }
}
