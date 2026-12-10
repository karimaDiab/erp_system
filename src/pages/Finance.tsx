import { Badge, BarChart, BarList, Card, colors, List, ListRow, PageHeader, StatGrid, Table, Tabs, TwoLine, useChips, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Receivables', value: 'EGP 3.42M', delta: '17 invoices overdue', tone: 'amber', icon: 'file' },
  { label: 'Payables', value: 'EGP 2.18M', delta: '9 due this week', tone: 'purple', icon: 'money' },
  { label: 'Net profit (MTD)', value: 'EGP 1.96M', delta: '+14.1% vs Oct', tone: 'green', icon: 'chart' },
  { label: 'ETA e-invoices', value: '1,284', delta: '100% accepted', tone: 'green', icon: 'check' },
];

type Group = 'Unpaid' | 'Overdue' | 'Paid';
interface Invoice {
  id: string;
  customer: string;
  city: string;
  issued: string;
  due: string;
  amount: string;
  status: string;
  tone: Tone;
  group: Group;
}

const invoices: Invoice[] = [
  { id: 'INV-10482', customer: 'Delta Retail', city: 'Cairo', issued: 'Nov 18', due: 'Dec 18', amount: 'EGP 248,000', status: 'Paid', tone: 'green', group: 'Paid' },
  { id: 'INV-10479', customer: 'Pharaoh Pharma', city: 'Giza', issued: 'Nov 16', due: 'Dec 16', amount: 'EGP 512,750', status: 'Sent', tone: 'purple', group: 'Unpaid' },
  { id: 'INV-10471', customer: 'Nile Hotels', city: 'Luxor', issued: 'Nov 10', due: 'Dec 10', amount: 'EGP 96,300', status: 'Due tomorrow', tone: 'amber', group: 'Unpaid' },
  { id: 'INV-10466', customer: 'Sinai Builders', city: 'Sharm El-Sheikh', issued: 'Oct 28', due: 'Nov 27', amount: 'EGP 144,200', status: 'Overdue 12d', tone: 'red', group: 'Overdue' },
  { id: 'INV-10458', customer: 'Horus Foods', city: 'Alexandria', issued: 'Oct 22', due: 'Nov 21', amount: 'EGP 61,400', status: 'Paid', tone: 'green', group: 'Paid' },
  { id: 'INV-10451', customer: 'Red Sea Resorts', city: 'Hurghada', issued: 'Oct 19', due: 'Nov 18', amount: 'EGP 309,000', status: 'Overdue 21d', tone: 'red', group: 'Overdue' },
];

const banks = [
  { name: 'National Bank of Egypt', account: 'Current ·· 4471', balance: 'EGP 2.14M' },
  { name: 'CIB', account: 'Current ·· 0932', balance: 'EGP 1.58M' },
  { name: 'Banque Misr', account: 'Payroll ·· 2210', balance: 'EGP 0.64M' },
];

export default function Finance() {
  const [filter, chips] = useChips(['All', 'Unpaid', 'Overdue', 'Paid'] as const);
  const rows = filter === 'All' ? invoices : invoices.filter((i) => i.group === filter || (filter === 'Unpaid' && i.group === 'Overdue'));

  return (
    <>
      <PageHeader
        title="Finance"
        subtitle="Invoices, payables, ledger and bank accounts · Egyptian Tax Authority e-invoicing connected."
        actions={[
          { label: 'Reports', icon: 'file' },
          { label: 'New invoice', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Overview', 'Invoices', 'Bills & payables', 'General ledger', 'Bank accounts', 'Tax & e-invoicing']} />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Customer invoices" aside={chips}>
          <Table
            rows={rows}
            rowKey={(r) => r.id}
            columns={[
              { header: 'Invoice', render: (r) => <span className="strong">{r.id}</span> },
              { header: 'Customer', render: (r) => <TwoLine title={r.customer} sub={r.city} /> },
              { header: 'Issued', render: (r) => r.issued },
              { header: 'Due', render: (r) => r.due },
              { header: 'Amount', align: 'right', render: (r) => r.amount },
              { header: 'Status', render: (r) => <Badge tone={r.tone}>{r.status}</Badge> },
            ]}
          />
        </Card>

        <div className="stack">
          <Card title="Cash flow">
            <BarChart
              height={170}
              ariaLabel="Cash in and out, last 6 months, EGP millions"
              labels={['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']}
              series={[
                { name: 'Cash in', color: colors.brand, values: [69, 75, 71, 84, 80, 91] },
                { name: 'Cash out', color: colors.warn, values: [58, 64, 67, 62, 71, 73] },
              ]}
            />
          </Card>
          <Card title="Receivables aging" aside="EGP">
            <BarList
              items={[
                { label: 'Current', value: '1.86M', pct: 100 },
                { label: '1–30 days', value: '0.82M', pct: 44 },
                { label: '31–60 days', value: '0.47M', pct: 25 },
                { label: '61–90 days', value: '0.19M', pct: 10 },
                { label: '90+ days', value: '0.08M', pct: 4 },
              ]}
            />
          </Card>
        </div>
      </div>

      <Card title="Bank balances" aside="Synced 10 min ago">
        <List>
          {banks.map((b) => (
            <ListRow key={b.name} start={<TwoLine title={b.name} sub={b.account} />} end={<span className="strong">{b.balance}</span>} />
          ))}
        </List>
      </Card>
    </>
  );
}
