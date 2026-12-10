import { Head, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { FinanceTabs } from '@/components/finance/FinanceTabs';
import { JournalLines, type JournalLine } from '@/components/finance/JournalLines';
import { Button, Card, Field, PageHeader, Pagination } from '@/components/ui';
import { useCan } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/inertia';

interface Props {
  trialBalance: { code: string; name: string; type: string; debit: number; credit: number }[];
  entries: Paginated<{ id: number; number: string; date: string; description: string; lines: JournalLine[] }>;
  accounts: { id: number; code: string; name: string }[];
  [key: string]: unknown;
}

interface EntryLine {
  account_id: number | '';
  debit: string;
  credit: string;
}

export default function Ledger() {
  const { trialBalance, entries, accounts } = usePage<Props>().props;
  const { t, money, date } = useI18n();
  const can = useCan();
  const [adding, setAdding] = useState(false);
  const totalDr = trialBalance.reduce((s, r) => s + r.debit, 0);
  const totalCr = trialBalance.reduce((s, r) => s + r.credit, 0);

  return (
    <>
      <Head title={t('General ledger')} />
      <PageHeader
        title="General ledger"
        subtitle="Every invoice, bill and payment is posted here as a balanced double entry."
        actions={can('finance.approve') ? [{ label: 'Manual journal entry', icon: 'plus', primary: true, onClick: () => setAdding(true) }] : []}
      />
      <FinanceTabs active="General ledger" />

      {adding && <ManualEntry accounts={accounts} onClose={() => setAdding(false)} />}

      <div className="grid grid--ledger">
        <Card title="Trial balance" aside={Math.abs(totalDr - totalCr) < 0.005 ? t('Balanced') : t('Out of balance')}>
          <div className="table-wrap">
            <table className="tb tb--compact">
              <thead>
                <tr>
                  <th>{t('Account')}</th>
                  <th className="num">{t('Debit')}</th>
                  <th className="num">{t('Credit')}</th>
                </tr>
              </thead>
              <tbody>
                {trialBalance.map((r) => (
                  <tr key={r.code}>
                    <td>
                      <span className="muted">{r.code}</span> {t(r.name)}
                    </td>
                    <td className="num">{r.debit ? money(r.debit) : ''}</td>
                    <td className="num">{r.credit ? money(r.credit) : ''}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td className="strong">{t('Total')}</td>
                  <td className="num strong">{money(totalDr)}</td>
                  <td className="num strong">{money(totalCr)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
        <Card title="Journal entries">
          <div className="stack">
            {entries.data.map((e) => (
              <div key={e.id} className="journal">
                <div className="journal__head">
                  <span className="strong">{e.number}</span>
                  <span className="muted">{date(e.date)}</span>
                </div>
                <p className="journal__desc">{e.description}</p>
                <JournalLines lines={e.lines} />
              </div>
            ))}
          </div>
          <Pagination page={entries} />
        </Card>

      </div>
    </>
  );
}

function ManualEntry({ accounts, onClose }: { accounts: Props['accounts']; onClose: () => void }) {
  const { t, money } = useI18n();
  const blank = (): EntryLine => ({ account_id: '', debit: '', credit: '' });
  const form = useForm<{ entry_date: string; description: string; lines: EntryLine[] }>({
    entry_date: new Date().toLocaleDateString('en-CA'),
    description: '',
    lines: [blank(), blank()],
  });
  const errors = form.errors as Record<string, string | undefined>;
  const dr = form.data.lines.reduce((s, l) => s + (Number(l.debit) || 0), 0);
  const cr = form.data.lines.reduce((s, l) => s + (Number(l.credit) || 0), 0);
  const set = (i: number, patch: Partial<EntryLine>) => form.setData('lines', form.data.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  function submit(e: FormEvent) {
    e.preventDefault();
    form.post('/finance/ledger/entries', { preserveScroll: true, onSuccess: onClose });
  }

  return (
    <Card title="Manual journal entry" aside={<button type="button" className="card__link" onClick={onClose}>{t('Cancel')}</button>}>
      <form onSubmit={submit} className="stack">
        <div className="form-grid">
          <Field label="Date" error={form.errors.entry_date}>
            <input type="date" value={form.data.entry_date} onChange={(e) => form.setData('entry_date', e.target.value)} />
          </Field>
          <Field label="Description" error={form.errors.description}>
            <input value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
          </Field>
        </div>
        {errors.lines && <p className="field__error">{errors.lines}</p>}
        <div className="table-wrap">
          <table className="tb tb--form">
            <thead>
              <tr>
                <th>{t('Account')}</th>
                <th className="num">{t('Debit')}</th>
                <th className="num">{t('Credit')}</th>
              </tr>
            </thead>
            <tbody>
              {form.data.lines.map((l, i) => (
                <tr key={i}>
                  <td>
                    <select value={l.account_id} aria-label={t('Account')} onChange={(e) => set(i, { account_id: e.target.value ? Number(e.target.value) : '' })}>
                      <option value="">{t('Choose…')}</option>
                      {accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.code} · {t(a.name)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="num">
                    <input inputMode="decimal" dir="ltr" aria-label={t('Debit')} value={l.debit} onChange={(e) => set(i, { debit: e.target.value, credit: e.target.value ? '' : l.credit })} />
                  </td>
                  <td className="num">
                    <input inputMode="decimal" dir="ltr" aria-label={t('Credit')} value={l.credit} onChange={(e) => set(i, { credit: e.target.value, debit: e.target.value ? '' : l.debit })} />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>
                  <button type="button" className="btn btn--sm" onClick={() => form.setData('lines', [...form.data.lines, blank()])}>
                    + {t('Add line')}
                  </button>
                </td>
                <td className="num strong">{money(dr, { decimals: true })}</td>
                <td className="num strong">{money(cr, { decimals: true })}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="form-actions">
          <span className={Math.abs(dr - cr) < 0.005 && dr > 0 ? 'delta tone-green' : 'delta tone-amber'}>
            {Math.abs(dr - cr) < 0.005 && dr > 0 ? t('Balanced') : t('Difference: :amount', { amount: money(Math.abs(dr - cr), { decimals: true }) })}
          </span>
          <Button type="submit" primary disabled={form.processing}>
            Post entry
          </Button>
        </div>
      </form>
    </Card>
  );
}
