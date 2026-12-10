import { Avatar, Badge, BarChart, BarList, Card, colors, List, ListRow, PageHeader, StatGrid, Table, Tabs, TwoLine, useChips, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Sales (MTD)', value: 'EGP 18.4M', delta: '+12.4% vs Oct', tone: 'green', icon: 'tag' },
  { label: 'Orders this month', value: '326', delta: '+8.1% vs Oct', tone: 'green', icon: 'file' },
  { label: 'Average order', value: 'EGP 56,400', delta: '+3.9% vs Oct', tone: 'green', icon: 'money' },
  { label: 'Quote win rate', value: '41%', delta: '−2 pts vs Oct', tone: 'amber', icon: 'chart' },
];

type Status = 'Confirmed' | 'Picking' | 'Shipped' | 'Invoiced' | 'On hold' | 'Quote';
const statusTone: Record<Status, Tone> = { Confirmed: 'purple', Picking: 'amber', Shipped: 'green', Invoiced: 'green', 'On hold': 'red', Quote: 'neutral' };

const orders: { id: string; customer: string; rep: string; date: string; total: string; status: Status }[] = [
  { id: 'SO-5521', customer: 'Delta Retail', rep: 'Omar Youssef', date: 'Nov 18', total: 'EGP 248,000', status: 'Confirmed' },
  { id: 'SO-5519', customer: 'Horus Foods', rep: 'Omar Youssef', date: 'Nov 17', total: 'EGP 61,400', status: 'Picking' },
  { id: 'SO-5514', customer: 'Pharaoh Pharma', rep: 'Dina Samir', date: 'Nov 15', total: 'EGP 512,750', status: 'Shipped' },
  { id: 'SO-5510', customer: 'Nile Hotels', rep: 'Dina Samir', date: 'Nov 14', total: 'EGP 38,900', status: 'Invoiced' },
  { id: 'SO-5507', customer: 'Sinai Builders', rep: 'Hany Adel', date: 'Nov 12', total: 'EGP 144,200', status: 'On hold' },
  { id: 'QT-2290', customer: 'Red Sea Resorts', rep: 'Hany Adel', date: 'Nov 11', total: 'EGP 309,000', status: 'Quote' },
];

const filters: Record<string, (s: Status) => boolean> = {
  All: () => true,
  Open: (s) => s === 'Confirmed' || s === 'Picking' || s === 'Quote',
  Shipped: (s) => s === 'Shipped' || s === 'Invoiced',
  'On hold': (s) => s === 'On hold',
};

const topCustomers = [
  { name: 'Pharaoh Pharma', sub: '42 orders · Giza', total: 'EGP 3.8M' },
  { name: 'Delta Retail', sub: '61 orders · Cairo', total: 'EGP 3.1M' },
  { name: 'Red Sea Resorts', sub: '18 orders · Hurghada', total: 'EGP 2.2M' },
  { name: 'Horus Foods', sub: '37 orders · Alexandria', total: 'EGP 1.7M' },
];

const quota = [
  { initials: 'DS', name: 'Dina Samir', detail: 'EGP 5.2M of 5M quota', pct: 104 },
  { initials: 'OY', name: 'Omar Youssef', detail: 'EGP 4.1M of 4.5M', pct: 91 },
  { initials: 'HA', name: 'Hany Adel', detail: 'EGP 3.0M of 4M', pct: 75 },
  { initials: 'RM', name: 'Rana Mahmoud', detail: 'EGP 2.6M of 3.5M', pct: 74 },
];

export default function Sales() {
  const [filter, chips] = useChips(['All', 'Open', 'Shipped', 'On hold'] as const);
  const rows = orders.filter((o) => filters[filter](o.status));

  return (
    <>
      <PageHeader
        title="Sales"
        subtitle="Quotations, sales orders, customers and pricing, linked to Inventory stock and Finance invoicing."
        actions={[
          { label: 'Price lists', icon: 'list' },
          { label: 'New order', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Orders', 'Quotations', 'Customers', 'Price lists', 'Returns', 'Delivery notes']} />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Sales orders" aside={chips}>
          <Table
            rows={rows}
            rowKey={(r) => r.id}
            columns={[
              { header: 'Order', render: (r) => <span className="strong">{r.id}</span> },
              { header: 'Customer · rep', render: (r) => <TwoLine title={r.customer} sub={r.rep} /> },
              { header: 'Date', render: (r) => r.date },
              { header: 'Total', align: 'right', render: (r) => r.total },
              { header: 'Status', render: (r) => <Badge tone={statusTone[r.status]}>{r.status}</Badge> },
            ]}
          />
        </Card>
        <div className="stack">
          <Card title="Orders by stage" aside="This month">
            <BarList
              items={[
                { label: 'Quotations', value: 128, pct: 100 },
                { label: 'Confirmed', value: 96, pct: 75 },
                { label: 'Picking', value: 41, pct: 32 },
                { label: 'Shipped', value: 74, pct: 58 },
                { label: 'Invoiced', value: 112, pct: 88 },
              ]}
            />
          </Card>
          <Card title="Top customers" aside="Year to date">
            <List>
              {topCustomers.map((c, i) => (
                <ListRow
                  key={c.name}
                  start={
                    <div className="hstack" style={{ gap: 12 }}>
                      <span className="rank">{i + 1}</span>
                      <TwoLine title={c.name} sub={c.sub} />
                    </div>
                  }
                  end={<span className="strong">{c.total}</span>}
                />
              ))}
            </List>
          </Card>
        </div>
      </div>

      <div className="grid grid--main">
        <Card title="Sales vs target" aside="EGP millions · last 12 months">
          <BarChart
            height={190}
            ariaLabel="Monthly sales vs target, EGP millions"
            labels={['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']}
            series={[
              { name: 'Sales', color: colors.brand, values: [60, 64, 66, 69, 67, 75, 78, 75, 81, 84, 82, 91] },
              { name: 'Target', color: colors.accent, values: [62, 64, 67, 69, 72, 74, 77, 79, 82, 84, 86, 89] },
            ]}
          />
        </Card>
        <Card title="Sales team quota" aside="Q4 2026">
          <div className="bars">
            {quota.map((q) => (
              <div className="bar-row" key={q.name} style={{ gap: 10 }}>
                <div className="bar-row__head">
                  <div className="hstack">
                    <Avatar initials={q.initials} />
                    <TwoLine title={q.name} sub={q.detail} />
                  </div>
                  <span className="strong">{q.pct}%</span>
                </div>
                <div className="track">
                  <div className="track__fill" style={{ width: `${Math.min(q.pct, 100)}%`, background: q.pct < 80 ? colors.warn : colors.brand }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
