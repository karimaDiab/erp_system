import { Avatar, Badge, BarList, Card, CardLink, colors, List, ListRow, PageHeader, StatGrid, Table, Tabs, TwoLine, useChips, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Spend (MTD)', value: 'EGP 6.7M', delta: '−4.2% vs Oct', tone: 'green', icon: 'cart' },
  { label: 'Open purchase orders', value: '48', delta: '6 awaiting approval', tone: 'amber', icon: 'file' },
  { label: 'Average lead time', value: '9.4 days', delta: '−1.1 days vs Q3', tone: 'green', icon: 'clock' },
  { label: 'On-time delivery', value: '87%', delta: 'Target 92%', tone: 'amber', icon: 'truck' },
];

type Status = 'Awaiting approval' | 'Sent' | 'Partly received' | 'Late 2d' | 'Received' | 'Closed';
const statusTone: Record<Status, Tone> = {
  'Awaiting approval': 'amber',
  Sent: 'purple',
  'Partly received': 'purple',
  'Late 2d': 'red',
  Received: 'green',
  Closed: 'neutral',
};

const pos: { id: string; supplier: string; items: string; expected: string; total: string; status: Status }[] = [
  { id: 'PO-3318', supplier: 'Nile Steel Co.', items: 'Steel rebar 12mm · 40 t', expected: 'Dec 14', total: 'EGP 1,536,000', status: 'Awaiting approval' },
  { id: 'PO-3315', supplier: 'Suez Cement', items: 'Cement bags 50kg · 6,000', expected: 'Dec 12', total: 'EGP 1,110,000', status: 'Sent' },
  { id: 'PO-3311', supplier: 'Cleopatra Ceramics', items: 'Tiles 60×60 · 4,000 m²', expected: 'Dec 11', total: 'EGP 1,240,000', status: 'Partly received' },
  { id: 'PO-3306', supplier: 'Delta Plastics', items: 'PVC pipe 4in · 900 pcs', expected: 'Dec 8', total: 'EGP 234,000', status: 'Late 2d' },
  { id: 'PO-3302', supplier: 'El Sewedy Cables', items: 'Copper cable 6mm · 5 km', expected: 'Dec 4', total: 'EGP 460,000', status: 'Received' },
  { id: 'PO-3297', supplier: 'SafeWork Supplies', items: 'Safety helmets · 300', expected: 'Dec 2', total: 'EGP 43,500', status: 'Closed' },
];

const filters: Record<string, (s: Status) => boolean> = {
  All: () => true,
  Open: (s) => s === 'Awaiting approval' || s === 'Sent' || s === 'Partly received',
  Late: (s) => s.startsWith('Late'),
  Received: (s) => s === 'Received' || s === 'Closed',
};

const requisitions = [
  { initials: 'YM', title: 'Cement bags 50kg · 2,000', sub: 'Youssef Magdy · Main warehouse', amount: 'EGP 370k' },
  { initials: 'HA', title: 'Scaffolding rental · 3 months', sub: 'Hany Adel · Suez site', amount: 'EGP 96k' },
  { initials: 'NF', title: 'Forklift spare parts', sub: 'Nour Fathy · Operations', amount: 'EGP 28k' },
];

const suppliers: { name: string; cat: string; onTime: string; tone: Tone; quality: string; spend: string }[] = [
  { name: 'Nile Steel Co.', cat: 'Steel', onTime: '94%', tone: 'green', quality: '4.8 / 5', spend: 'EGP 18.2M' },
  { name: 'Suez Cement', cat: 'Cement', onTime: '91%', tone: 'green', quality: '4.6 / 5', spend: 'EGP 12.9M' },
  { name: 'Cleopatra Ceramics', cat: 'Finishing', onTime: '83%', tone: 'amber', quality: '4.4 / 5', spend: 'EGP 9.7M' },
  { name: 'Delta Plastics', cat: 'Plumbing', onTime: '71%', tone: 'red', quality: '4.1 / 5', spend: 'EGP 3.1M' },
];

export default function Procurement() {
  const [filter, chips] = useChips(['All', 'Open', 'Late', 'Received'] as const);
  const rows = pos.filter((p) => filters[filter](p.status));

  return (
    <>
      <PageHeader
        title="Procurement"
        subtitle="Requisitions, purchase orders and suppliers. Receipts post straight to Inventory and bills to Finance."
        actions={[
          { label: 'New RFQ', icon: 'mail' },
          { label: 'New purchase order', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Purchase orders', 'Requisitions', 'Suppliers', 'RFQs', 'Goods received', '3-way match']} />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Purchase orders" aside={chips}>
          <Table
            rows={rows}
            rowKey={(r) => r.id}
            columns={[
              { header: 'PO', render: (r) => <span className="strong">{r.id}</span> },
              { header: 'Supplier · items', render: (r) => <TwoLine title={r.supplier} sub={r.items} /> },
              { header: 'Expected', render: (r) => r.expected },
              { header: 'Total', align: 'right', render: (r) => r.total },
              { header: 'Status', render: (r) => <Badge tone={statusTone[r.status]}>{r.status}</Badge> },
            ]}
          />
        </Card>
        <div className="stack">
          <Card title="Requisitions to approve" aside={<Badge tone="amber">3 new</Badge>}>
            <List>
              {requisitions.map((r) => (
                <ListRow
                  key={r.title}
                  start={
                    <div className="hstack">
                      <Avatar initials={r.initials} />
                      <TwoLine title={r.title} sub={r.sub} />
                    </div>
                  }
                  end={<span className="strong">{r.amount}</span>}
                />
              ))}
            </List>
          </Card>
          <Card title="Spend by category" aside="EGP · this month">
            <BarList
              color={colors.warn}
              items={[
                { label: 'Steel', value: '2.4M', pct: 100 },
                { label: 'Cement', value: '1.6M', pct: 67 },
                { label: 'Finishing', value: '1.3M', pct: 54 },
                { label: 'Electrical', value: '0.7M', pct: 29 },
                { label: 'Plumbing', value: '0.4M', pct: 17 },
                { label: 'Safety & PPE', value: '0.3M', pct: 12 },
              ]}
            />
          </Card>
        </div>
      </div>

      <Card title="Supplier performance" aside={<CardLink to="#">All suppliers</CardLink>}>
        <Table
          rows={suppliers}
          rowKey={(r) => r.name}
          columns={[
            { header: 'Supplier', render: (r) => <TwoLine title={r.name} sub={r.cat} /> },
            { header: 'On time', render: (r) => <Badge tone={r.tone}>{r.onTime}</Badge> },
            { header: 'Quality', render: (r) => r.quality },
            { header: 'Spend YTD', align: 'right', render: (r) => r.spend },
          ]}
        />
      </Card>
    </>
  );
}
