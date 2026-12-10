import { Tabs } from '@/components/ui';

export type FinanceTab = 'Overview' | 'Invoices' | 'Bills & payables' | 'General ledger';

export function FinanceTabs({ active }: { active: FinanceTab }) {
  return (
    <Tabs
      active={active}
      tabs={[
        { label: 'Overview', href: '/finance' },
        { label: 'Invoices', href: '/finance/invoices' },
        { label: 'Bills & payables', href: '/finance/bills' },
        { label: 'General ledger', href: '/finance/ledger' },
      ]}
    />
  );
}
