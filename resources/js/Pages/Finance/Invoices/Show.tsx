import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { FinanceTabs } from '@/components/finance/FinanceTabs';
import { JournalLines, type JournalLine } from '@/components/finance/JournalLines';
import { PaymentForm, type Bank } from '@/components/finance/PaymentForm';
import { Button, Card, List, ListRow, PageHeader, StatusBadge, Table, TwoLine } from '@/components/ui';
import { useCan } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import type { InvoiceRow } from '../Overview';

interface Props {
  invoice: InvoiceRow & {
    raw_status: string;
    customer_tax_id: string | null;
    subtotal: number;
    tax_total: number;
    amount_paid: number;
    notes: string | null;
    lines: { id: number; description: string; quantity: number; unit_price: number; tax_rate: number; line_total: number }[];
    payments: { id: number; number: string; paid_on: string; amount: number; bank: string; reference: string | null }[];
    journal: JournalLine[];
  };
  banks: Bank[];
  [key: string]: unknown;
}

export default function InvoiceShow() {
  const { invoice: inv, banks } = usePage<Props>().props;
  const { t, money, date, number } = useI18n();
  const can = useCan();
  const [paying, setPaying] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const open = inv.raw_status === 'sent' && inv.outstanding > 0;

  function issue() {
    if (!confirm(t('Issue :number? It will be posted to the ledger and can no longer be edited.', { number: inv.number }))) return;
    router.post(`/finance/invoices/${inv.id}/issue`, {}, { preserveScroll: true, onStart: () => setIssuing(true), onFinish: () => setIssuing(false) });
  }

  return (
    <>
      <Head title={inv.number} />
      <PageHeader title={t('Invoice :number', { number: inv.number })} subtitle={`${inv.customer}${inv.city ? ` · ${inv.city}` : ''}`} />
      <FinanceTabs active="Invoices" />

      <div className="grid grid--main">
        <div className="stack">
          <Card title="Lines" aside={<StatusBadge status={inv.status} daysOverdue={inv.days_overdue} />}>
            <Table
              rows={inv.lines}
              rowKey={(l) => l.id}
              columns={[
                { header: 'Description', render: (l) => l.description },
                { header: 'Qty', align: 'end', render: (l) => number(l.quantity) },
                { header: 'Unit price', align: 'end', render: (l) => money(l.unit_price, { decimals: true }) },
                { header: 'VAT %', align: 'end', render: (l) => `${number(l.tax_rate)}%` },
                { header: 'Amount', align: 'end', render: (l) => money(l.line_total, { decimals: true }) },
              ]}
              footer={
                <>
                  <tr>
                    <td colSpan={4} className="num muted">{t('Subtotal')}</td>
                    <td className="num">{money(inv.subtotal, { decimals: true })}</td>
                  </tr>
                  <tr>
                    <td colSpan={4} className="num muted">{t('VAT')}</td>
                    <td className="num">{money(inv.tax_total, { decimals: true })}</td>
                  </tr>
                  <tr>
                    <td colSpan={4} className="num strong">{t('Total')}</td>
                    <td className="num strong">{money(inv.total, { decimals: true })}</td>
                  </tr>
                </>
              }
            />
            {inv.notes && <p className="muted" style={{ marginTop: 12 }}>{inv.notes}</p>}
          </Card>

          {inv.journal.length > 0 && (
            <Card title="Ledger posting">
              <JournalLines lines={inv.journal} />
            </Card>
          )}
        </div>

        <div className="stack">
          <Card title="Summary">
            <List>
              <ListRow start={<span className="muted">{t('Issued')}</span>} end={date(inv.issue_date)} />
              <ListRow start={<span className="muted">{t('Due')}</span>} end={date(inv.due_date)} />
              <ListRow start={<span className="muted">{t('Customer tax ID')}</span>} end={<span dir="ltr">{inv.customer_tax_id ?? '—'}</span>} />
              <ListRow start={<span className="muted">{t('Paid')}</span>} end={money(inv.amount_paid, { decimals: true })} />
              <ListRow start={<span className="strong">{t('Balance due')}</span>} end={<span className="strong">{money(inv.raw_status === 'draft' ? inv.total : inv.outstanding, { decimals: true })}</span>} />
            </List>
            {can('finance.approve') && inv.raw_status === 'draft' && (
              <div className="form-actions">
                <Button primary icon="check" onClick={issue} disabled={issuing}>
                  Issue invoice
                </Button>
              </div>
            )}
            {can('finance.approve') && open && !paying && (
              <div className="form-actions">
                <Button primary icon="money" onClick={() => setPaying(true)}>
                  Record payment
                </Button>
              </div>
            )}
          </Card>

          {paying && (
            <Card title="Record payment" aside={<button type="button" className="card__link" onClick={() => setPaying(false)}>{t('Cancel')}</button>}>
              <PaymentForm action={`/finance/invoices/${inv.id}/payments`} outstanding={inv.outstanding} banks={banks} onDone={() => setPaying(false)} />
            </Card>
          )}

          <Card title="Payments">
            <List>
              {inv.payments.length === 0 && <p className="muted">{t('No payments yet.')}</p>}
              {inv.payments.map((p) => (
                <ListRow key={p.id} start={<TwoLine title={`${p.number} · ${p.bank}`} sub={`${date(p.paid_on)}${p.reference ? ` · ${p.reference}` : ''}`} />} end={<span className="strong">{money(p.amount, { decimals: true })}</span>} />
              ))}
            </List>
          </Card>
          <Link href="/finance/invoices" className="card__link">
            ← {t('Back to invoices')}
          </Link>
        </div>
      </div>
    </>
  );
}
