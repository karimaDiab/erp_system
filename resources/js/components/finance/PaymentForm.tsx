import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button, Field } from '@/components/ui';
import { useI18n } from '@/lib/i18n';

export interface Bank {
  id: number;
  bank: string;
  kind: string;
  number_last4: string;
}

const today = () => new Date().toLocaleDateString('en-CA');

/** Record a full or part payment against an invoice or a bill. */
export function PaymentForm({ action, outstanding, banks, onDone }: { action: string; outstanding: number; banks: Bank[]; onDone?: () => void }) {
  const { t } = useI18n();
  const form = useForm({ bank_account_id: banks[0]?.id ?? '', amount: String(outstanding), paid_on: today(), reference: '' });

  function submit(e: FormEvent) {
    e.preventDefault();
    form.post(action, { preserveScroll: true, onSuccess: () => onDone?.() });
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      <Field label="Bank account" error={form.errors.bank_account_id}>
        <select value={form.data.bank_account_id} onChange={(e) => form.setData('bank_account_id', Number(e.target.value))}>
          {banks.map((b) => (
            <option key={b.id} value={b.id}>
              {b.bank} · {t(b.kind === 'payroll' ? 'Payroll' : 'Current')} ·· {b.number_last4}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Amount" error={form.errors.amount}>
        <input inputMode="decimal" dir="ltr" value={form.data.amount} onChange={(e) => form.setData('amount', e.target.value)} />
      </Field>
      <Field label="Payment date" error={form.errors.paid_on}>
        <input type="date" value={form.data.paid_on} max={today()} onChange={(e) => form.setData('paid_on', e.target.value)} />
      </Field>
      <Field label="Reference" error={form.errors.reference}>
        <input value={form.data.reference} placeholder={t('Transfer or cheque number')} onChange={(e) => form.setData('reference', e.target.value)} />
      </Field>
      <div className="form-grid__actions">
        <Button type="submit" primary disabled={form.processing}>
          Record payment
        </Button>
      </div>
    </form>
  );
}
