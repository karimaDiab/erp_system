import { Head, Link, usePage } from '@inertiajs/react';
import { FinanceTabs } from '@/components/finance/FinanceTabs';
import { BarChart, BarList, Card, CardLink, colors, List, ListRow, PageHeader, StatGrid, StatusBadge, Table, TwoLine, type Stat } from '@/components/ui';
import { useCan } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';

export interface InvoiceRow {
  id: number;
  number: string;
  customer: string;
  city: string | null;
  issue_date: string;
  due_date: string;
  total: number;
  outstanding: number;
  status: string;
  days_overdue: number;
}

interface Props {
  stats: {
    receivables: number;
    overdueCount: number;
    payables: number;
    billsDueThisWeek: number;
    profitMtd: number;
    profitChangePct: number | null;
    etaAccepted: number;
    etaTotal: number;
  };
  invoices: InvoiceRow[];
  aging: { label: string; value: number }[];
  cashFlow: { month: string; in: number; out: number }[];
  banks: { id: number; name: string; kind: string; last4: string; balance: number }[];
  [key: string]: unknown;
}

export default function FinanceOverview() {
  const { stats: s, invoices, aging, cashFlow, banks } = usePage<Props>().props;
  const { t, money, moneyShort, month, shortDate, number } = useI18n();
  const can = useCan();

  const stats: Stat[] = [
    { label: 'Receivables', value: moneyShort(s.receivables), delta: t(':count invoices overdue', { count: s.overdueCount }), tone: s.overdueCount ? 'amber' : 'green', icon: 'file' },
    { label: 'Payables', value: moneyShort(s.payables), delta: t(':count due this week', { count: s.billsDueThisWeek }), tone: 'purple', icon: 'money' },
    {
      label: 'Net profit (MTD)',
      value: moneyShort(s.profitMtd),
      delta: s.profitChangePct === null ? t('This month') : t(':pct vs last month', { pct: `${s.profitChangePct > 0 ? '+' : ''}${s.profitChangePct}%` }),
      tone: s.profitMtd >= 0 ? 'green' : 'red',
      icon: 'chart',
    },
    {
      label: 'ETA e-invoices',
      value: number(s.etaTotal),
      delta: s.etaTotal ? t(':pct% accepted', { pct: Math.round((s.etaAccepted / s.etaTotal) * 100) }) : t('None submitted'),
      tone: 'green',
      icon: 'check',
    },
  ];
  const peak = Math.max(1, ...cashFlow.flatMap((m) => [m.in, m.out]));
  const agingMax = Math.max(1, ...aging.map((a) => a.value));

  return (
    <>
      <Head title={t('Finance')} />
      <PageHeader
        title="Finance"
        subtitle="Invoices, payables, ledger and bank accounts · Egyptian Tax Authority e-invoicing connected."
        actions={[
          { label: 'General ledger', icon: 'file', href: '/finance/ledger' },
          ...(can('finance.manage') ? [{ label: 'New invoice', icon: 'plus' as const, primary: true, href: '/finance/invoices/create' }] : []),
        ]}
      />
      <FinanceTabs active="Overview" />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Latest invoices" aside={<CardLink to="/finance/invoices">View all</CardLink>}>
          <Table
            rows={invoices}
            rowKey={(r) => r.id}
            empty="No invoices yet."
            columns={[
              { header: 'Invoice', render: (r) => <Link className="strong link" href={`/finance/invoices/${r.id}`}>{r.number}</Link> },
              { header: 'Customer', render: (r) => <TwoLine title={r.customer} sub={r.city ?? ''} /> },
              { header: 'Issued', render: (r) => shortDate(r.issue_date) },
              { header: 'Due', render: (r) => shortDate(r.due_date) },
              { header: 'Amount', align: 'end', render: (r) => money(r.total) },
              { header: 'Status', render: (r) => <StatusBadge status={r.status} daysOverdue={r.days_overdue} /> },
            ]}
          />
        </Card>

        <div className="stack">
          <Card title="Cash flow" aside={t('Last 6 months')}>
            <BarChart
              height={170}
              ariaLabel="Cash in and out, last 6 months"
              labels={cashFlow.map((m) => month(m.month))}
              series={[
                { name: 'Cash in', color: colors.brand, values: cashFlow.map((m) => (m.in / peak) * 95) },
                { name: 'Cash out', color: colors.warn, values: cashFlow.map((m) => (m.out / peak) * 95) },
              ]}
            />
          </Card>
          <Card title="Receivables aging">
            <BarList items={aging.map((a) => ({ label: a.label, value: moneyShort(a.value), pct: (a.value / agingMax) * 100 }))} />
          </Card>
        </div>
      </div>

      <Card title="Bank balances" aside={t('From the general ledger')}>
        <List>
          {banks.map((b) => (
            <ListRow
              key={b.id}
              start={<TwoLine title={b.name} sub={`${t(b.kind === 'payroll' ? 'Payroll' : 'Current')} ·· ${b.last4}`} />}
              end={<span className="strong">{money(b.balance)}</span>}
            />
          ))}
        </List>
      </Card>
    </>
  );
}
