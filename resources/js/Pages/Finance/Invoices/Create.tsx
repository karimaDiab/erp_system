import { Head, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { FinanceTabs } from '@/components/finance/FinanceTabs';
import { emptyLine, LineItems, type Line } from '@/components/finance/LineItems';
import { Button, Card, Field, PageHeader } from '@/components/ui';
import { useCan } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';

interface Props {
  customers: { id: number; name: string; city: string | null; payment_terms_days: number }[];
  items: { id: number; sku: string; name: string; sale_price: string; unit: string }[];
  [key: string]: unknown;
}

const iso = (d: Date) => d.toLocaleDateString('en-CA');
const addDays = (isoDate: string, days: number) => {
  const d = new Date(isoDate + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return iso(d);
};

export default function InvoiceCreate() {
  const { customers, items } = usePage<Props>().props;
  const { t } = useI18n();
  const can = useCan();
  const today = iso(new Date());
  const form = useForm<{ customer_id: number | ''; issue_date: string; due_date: string; notes: string; lines: Line[]; issue: boolean }>({
    customer_id: '',
    issue_date: today,
    due_date: addDays(today, 30),
    notes: '',
    lines: [emptyLine()],
    issue: false,
  });

  function submit(issue: boolean) {
    return (e?: FormEvent) => {
      e?.preventDefault();
      form.transform((d) => ({ ...d, issue }));
      form.post('/finance/invoices');
    };
  }

  const errors = form.errors as Record<string, string | undefined>;

  return (
    <>
      <Head title={t('New invoice')} />
      <PageHeader title="New invoice" subtitle="Prices are before VAT. Save as a draft, or issue it now to post it to the ledger." />
      <FinanceTabs active="Invoices" />

      <form onSubmit={submit(false)} className="stack">
        <Card title="Customer and dates">
          <div className="form-grid">
            <Field label="Customer" error={form.errors.customer_id}>
              <select
                value={form.data.customer_id}
                onChange={(e) => {
                  const id = e.target.value ? Number(e.target.value) : '';
                  const c = customers.find((x) => x.id === id);
                  form.setData((d) => ({ ...d, customer_id: id, due_date: c ? addDays(d.issue_date, c.payment_terms_days) : d.due_date }));
                }}
              >
                <option value="">{t('Choose a customer…')}</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.city ? ` · ${c.city}` : ''}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Issue date" error={form.errors.issue_date}>
              <input type="date" value={form.data.issue_date} onChange={(e) => form.setData('issue_date', e.target.value)} />
            </Field>
            <Field label="Due date" error={form.errors.due_date}>
              <input type="date" value={form.data.due_date} min={form.data.issue_date} onChange={(e) => form.setData('due_date', e.target.value)} />
            </Field>
          </div>
        </Card>

        <Card title="Lines">
          {errors.lines && <p className="field__error">{errors.lines}</p>}
          <LineItems
            lines={form.data.lines}
            onChange={(lines) => form.setData('lines', lines)}
            pick="item_id"
            options={items.map((i) => ({ id: i.id, label: `${i.sku} · ${i.name}`, price: Number(i.sale_price) }))}
            errors={errors}
          />
        </Card>

        <Card title="Notes">
          <Field label="Note printed on the invoice" error={form.errors.notes}>
            <textarea rows={3} value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
          </Field>
        </Card>

        <div className="form-actions">
          <Button type="submit" disabled={form.processing}>
            Save draft
          </Button>
          {can('finance.approve') && (
            <Button primary disabled={form.processing} onClick={() => submit(true)()}>
              Save and issue
            </Button>
          )}
        </div>
      </form>
    </>
  );
}
