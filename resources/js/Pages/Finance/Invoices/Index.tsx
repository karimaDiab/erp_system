import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { FinanceTabs } from '@/components/finance/FinanceTabs';
import { Icon } from '@/components/Icon';
import { Card, Chips, PageHeader, Pagination, StatusBadge, Table, TwoLine } from '@/components/ui';
import { useCan } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/inertia';
import type { InvoiceRow } from '../Overview';

const statuses = ['all', 'draft', 'unpaid', 'overdue', 'paid'] as const;
type Status = (typeof statuses)[number];

interface Props {
  invoices: Paginated<InvoiceRow>;
  filters: { status: Status; q: string };
  [key: string]: unknown;
}

export default function InvoicesIndex() {
  const { invoices, filters } = usePage<Props>().props;
  const { t, money, date } = useI18n();
  const can = useCan();
  const [q, setQ] = useState(filters.q);

  const go = (params: Partial<Props['filters']>) =>
    router.get('/finance/invoices', { ...filters, ...params, page: undefined }, { preserveState: true, preserveScroll: true, replace: true });

  function search(e: FormEvent) {
    e.preventDefault();
    go({ q });
  }

  return (
    <>
      <Head title={t('Invoices')} />
      <PageHeader
        title="Invoices"
        subtitle="Customer invoices. Issuing an invoice posts it to the general ledger."
        actions={can('finance.manage') ? [{ label: 'New invoice', icon: 'plus', primary: true, href: '/finance/invoices/create' }] : []}
      />
      <FinanceTabs active="Invoices" />

      <Card
        title={t(':count invoices', { count: invoices.total })}
        aside={
          <div className="hstack" style={{ flexWrap: 'wrap' }}>
            <form onSubmit={search} className="search search--inline">
              <Icon name="search" size={16} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Invoice number or customer')} aria-label={t('Search')} />
            </form>
            <Chips
              options={statuses}
              value={filters.status}
              onChange={(status) => go({ status })}
              labels={{ all: 'All', draft: 'Draft', unpaid: 'Unpaid', overdue: 'Overdue', paid: 'Paid' }}
            />
          </div>
        }
      >
        <Table
          rows={invoices.data}
          rowKey={(r) => r.id}
          columns={[
            { header: 'Invoice', render: (r) => <Link className="strong link" href={`/finance/invoices/${r.id}`}>{r.number}</Link> },
            { header: 'Customer', render: (r) => <TwoLine title={r.customer} sub={r.city ?? ''} /> },
            { header: 'Issued', render: (r) => date(r.issue_date) },
            { header: 'Due', render: (r) => date(r.due_date) },
            { header: 'Amount', align: 'end', render: (r) => money(r.total) },
            { header: 'Balance due', align: 'end', render: (r) => (r.outstanding > 0 && r.status !== 'draft' ? money(r.outstanding) : '—') },
            { header: 'Status', render: (r) => <StatusBadge status={r.status} daysOverdue={r.days_overdue} /> },
          ]}
        />
        <Pagination page={invoices} />
      </Card>
    </>
  );
}
