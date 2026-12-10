import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { FinanceTabs } from '@/components/finance/FinanceTabs';
import { PaymentForm, type Bank } from '@/components/finance/PaymentForm';
import { Card, Chips, PageHeader, Pagination, SmallButton, StatusBadge, Table, TwoLine } from '@/components/ui';
import { useCan } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/inertia';

const statuses = ['all', 'draft', 'open', 'overdue', 'paid'] as const;
type Status = (typeof statuses)[number];

interface BillRow {
  id: number;
  number: string;
  supplier: string;
  supplier_reference: string | null;
  bill_date: string;
  due_date: string;
  total: number;
  outstanding: number;
  status: string;
  raw_status: string;
  days_overdue: number;
}

interface Props {
  bills: Paginated<BillRow>;
  filters: { status: Status };
  banks: Bank[];
  [key: string]: unknown;
}

export default function BillsIndex() {
  const { bills, filters, banks } = usePage<Props>().props;
  const { t, money, date } = useI18n();
  const can = useCan();
  const [paying, setPaying] = useState<BillRow | null>(null);

  const approve = (b: BillRow) => {
    if (confirm(t('Approve :number? It will be posted to the ledger.', { number: b.number }))) {
      router.post(`/finance/bills/${b.id}/approve`, {}, { preserveScroll: true });
    }
  };

  return (
    <>
      <Head title={t('Bills & payables')} />
      <PageHeader
        title="Bills & payables"
        subtitle="Supplier bills. Approving a bill posts the expense and the amount owed to the ledger."
        actions={can('finance.manage') ? [{ label: 'New bill', icon: 'plus', primary: true, href: '/finance/bills/create' }] : []}
      />
      <FinanceTabs active="Bills & payables" />

      {paying && (
        <Card title={t('Pay :number · :supplier', { number: paying.number, supplier: paying.supplier })} aside={<button type="button" className="card__link" onClick={() => setPaying(null)}>{t('Cancel')}</button>}>
          <PaymentForm key={paying.id} action={`/finance/bills/${paying.id}/payments`} outstanding={paying.outstanding} banks={banks} onDone={() => setPaying(null)} />
        </Card>
      )}

      <Card
        title={t(':count bills', { count: bills.total })}
        aside={
          <Chips
            options={statuses}
            value={filters.status}
            onChange={(status) => router.get('/finance/bills', { status }, { preserveState: true, preserveScroll: true, replace: true })}
            labels={{ all: 'All', draft: 'Draft', open: 'To pay', overdue: 'Overdue', paid: 'Paid' }}
          />
        }
      >
        <Table
          rows={bills.data}
          rowKey={(r) => r.id}
          columns={[
            { header: 'Bill', render: (r) => <TwoLine title={r.number} sub={r.supplier_reference ?? ''} /> },
            { header: 'Supplier', render: (r) => r.supplier },
            { header: 'Bill date', render: (r) => date(r.bill_date) },
            { header: 'Due', render: (r) => date(r.due_date) },
            { header: 'Amount', align: 'end', render: (r) => money(r.total) },
            { header: 'Status', render: (r) => <StatusBadge status={r.status} daysOverdue={r.days_overdue} /> },
            {
              header: 'Action',
              render: (r) =>
                !can('finance.approve') ? null : r.raw_status === 'draft' ? (
                  <SmallButton onClick={() => approve(r)}>Approve</SmallButton>
                ) : r.raw_status === 'approved' && r.outstanding > 0 ? (
                  <SmallButton onClick={() => setPaying(r)}>Pay</SmallButton>
                ) : null,
            },
          ]}
        />
        <Pagination page={bills} />
      </Card>
    </>
  );
}
