<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\ChartOfAccountsSeeder;
use Database\Seeders\MasterDataSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AuthAndLocaleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RolesAndPermissionsSeeder::class, ChartOfAccountsSeeder::class, MasterDataSeeder::class]);
    }

    public function test_guests_are_sent_to_sign_in(): void
    {
        $this->get('/finance')->assertRedirect('/sign-in');
    }

    public function test_sign_in_with_valid_and_invalid_password(): void
    {
        $this->post('/sign-in', ['email' => 'mona@erp.test', 'password' => 'wrong'])->assertSessionHasErrors('email');
        $this->assertGuest();

        $this->post('/sign-in', ['email' => 'mona@erp.test', 'password' => 'password'])->assertRedirect('/');
        $this->assertAuthenticated();
    }

    public function test_suspended_users_cannot_sign_in(): void
    {
        User::where('email', 'mona@erp.test')->update(['status' => 'suspended']);
        $this->post('/sign-in', ['email' => 'mona@erp.test', 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_language_chosen_before_sign_in_is_kept_on_the_account(): void
    {
        $this->post('/locale', ['locale' => 'ar']);
        $this->get('/sign-in')->assertInertia(fn (AssertableInertia $page) => $page
            ->where('locale', 'ar')
            ->where('translations.Sign in', 'تسجيل الدخول'));

        $this->post('/sign-in', ['email' => 'mona@erp.test', 'password' => 'password']);
        $this->assertSame('ar', User::where('email', 'mona@erp.test')->value('locale'));
        $this->get('/')->assertSee('dir="rtl"', false);
    }

    public function test_unknown_locale_is_rejected(): void
    {
        $this->post('/locale', ['locale' => 'fr'])->assertSessionHasErrors('locale');
    }

    public function test_sidebar_permissions_are_shared(): void
    {
        $this->actingAs(User::where('email', 'ahmed@erp.test')->first())
            ->get('/')
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Dashboard')
                ->where('auth.user.permissions', ['finance.view', 'finance.manage']));
    }
}
