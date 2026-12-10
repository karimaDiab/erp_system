# ERP Suite

An ERP for a building-materials manufacturer in Egypt, built with **Laravel 12**, **Inertia 3** and **React 19**, on **MySQL**.
The interface works in English and Arabic: choosing عربي switches the whole app to Arabic, right to left.

## Status by phase

| Phase | Modules | State |
| --- | --- | --- |
| 0 · Foundation | Sign-in, roles and permissions, Arabic/English, master data, audit log | **Done** |
| 1 · Core | **Finance** (invoices, supplier bills, payments, general ledger, trial balance) | **Done** |
| 1 · Core | Human Resources, Inventory | Screens with sample data |
| 2 · Operations | Sales, Procurement, Production | Screens with sample data |
| 3 · Integration | CRM, Supply Chain, Projects, Approvals, Integrations | Screens with sample data |
| 4–5 · Insights & rollout | Analytics, Administration | Screens with sample data |

Pages still on sample data show a notice at the top.

## Run it locally

Needs PHP 8.2+, Composer, Node 20+ and MySQL 8.

```bash
composer install
npm install
cp .env.example .env          # then set DB_USERNAME / DB_PASSWORD if needed
php artisan key:generate
php artisan migrate --seed    # creates the tables and 12 months of sample finance data
npm run dev                   # terminal 1
php artisan serve             # terminal 2 → http://localhost:8000
```

Seeded accounts for local development (password `password` for all):

| Email | Role | Can |
| --- | --- | --- |
| admin@erp.test | Administrator | Everything |
| mona@erp.test | Finance manager | Create, issue and pay invoices and bills, post journal entries |
| ahmed@erp.test | Accountant | Create drafts only |
| viewer@erp.test | Viewer | Read only |

## How Finance works

- Every money movement goes through `App\Services\LedgerService`, which accepts only balanced double entries (debits = credits) and refuses heading accounts.
- **Invoice**: draft → issue (Dr Receivables / Cr Sales + VAT output) → payments (Dr Bank / Cr Receivables) → paid.
- **Supplier bill**: draft → approve (Dr Expense + VAT input / Cr Payables) → payments (Dr Payables / Cr Bank) → paid.
- Amounts are calculated in piastres so totals never drift. VAT defaults to 14%.
- "Overdue" is worked out from the due date; it is not a stored status.
- Creates, updates, issues, approvals and sign-ins are written to `audit_logs`.

## Arabic

- UI text is written in English in the code and translated through `lang/ar.json` (shared with Laravel's `__()`).
- In React, use `const { t } = useI18n()`; the shared components (`PageHeader`, `Card`, `Table`, `Badge`, …) translate plain strings for you.
- The chosen language is kept in the session and on the user's account; `<html lang dir>` follows it.
- Layout uses logical CSS properties (`inset-inline-end`, `text-align: end`, …) so it mirrors in Arabic.

## Checks

```bash
php artisan test     # uses the erp_system_test database
npm run build        # type-checks and builds
```
