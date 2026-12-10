import { Head, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { FinanceTabs } from '@/components/finance/FinanceTabs';
import { emptyLine, LineItems, type Line } from '@/components/finance/LineItems';
import { Button, Card, Field, PageHeader } from '@/components/ui';
import { useI18n } from '@/lib/i18n';

interface Props {
  suppliers: { id: number; name: string; category: string | null; payment_terms_days: number }[];
  accounts: { id: number; code: string; name: string }[];
  [key: string]: unknown;
}

const iso = (d: Date) => d.toLocaleDateString('en-CA');
const addDays = (isoDate: string, days: number) => {
  const d = new Date(isoDate + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return iso(d);
};

export default function BillCreate() {
  const { suppliers, accounts } = usePage<Props>().props;
  const { t } = useI18n();
  const today = iso(new Date());
  const form = useForm<{ supplier_id: number | ''; supplier_reference: string; bill_date: string; due_date: string; notes: string; lines: Line[] }>({
    supplier_id: '',
    supplier_reference: '',
    bill_date: today,
    due_date: addDays(today, 30),
    notes: '',
    lines: [emptyLine()],
  });
  const errors = form.errors as Record<string, string | undefined>;

  function submit(e: FormEvent) {
    e.preventDefault();
    form.post('/finance/bills');
  }

  return (
    <>
      <Head title={t('New bill')} />
      <PageHeader title="New bill" subtitle="Enter a supplier bill as a draft. A finance manager approves it before it is paid." />
      <FinanceTabs active="Bills & payables" />
      <form onSubmit={submit} className="stack">
        <Card title="Supplier and dates">
          <div className="form-grid">
            <Field label="Supplier" error={form.errors.supplier_id}>
              <select value={form.data.supplier_id} onChange={(e) => form.setData('supplier_id', e.target.value ? Number(e.target.value) : '')}>
                <option value="">{t('Choose a supplier…')}</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                    {s.category ? ` · ${t(s.category)}` : ''}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Supplier's bill number" error={form.errors.supplier_reference}>
              <input value={form.data.supplier_reference} onChange={(e) => form.setData('supplier_reference', e.target.value)} />
            </Field>
            <Field label="Bill date" error={form.errors.bill_date}>
              <input type="date" value={form.data.bill_date} onChange={(e) => form.setData('bill_date', e.target.value)} />
            </Field>
            <Field label="Due date" error={form.errors.due_date}>
              <input type="date" value={form.data.due_date} min={form.data.bill_date} onChange={(e) => form.setData('due_date', e.target.value)} />
            </Field>
          </div>
        </Card>
        <Card title="Lines">
          {errors.lines && <p className="field__error">{errors.lines}</p>}
          <LineItems lines={form.data.lines} onChange={(lines) => form.setData('lines', lines)} pick="account_id" options={accounts.map((a) => ({ id: a.id, label: `${a.code} · ${t(a.name)}` }))} errors={errors} />
        </Card>
        <div className="form-actions">
          <Button type="submit" primary disabled={form.processing}>
            Save draft
          </Button>
        </div>
      </form>
    </>
  );
}
