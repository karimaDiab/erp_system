import { Badge, BarList, Card, colors, List, ListRow, PageHeader, StatGrid, Table, Tabs, TwoLine, useChips, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Active items', value: '1,284', delta: '+36 this month', tone: 'green', icon: 'box' },
  { label: 'Stock value', value: 'EGP 7.9M', delta: '+3.2% vs Oct', tone: 'green', icon: 'money' },
  { label: 'Below reorder point', value: '14', delta: '5 critical', tone: 'red', icon: 'bell' },
  { label: 'Warehouses', value: '4', delta: '77% average used', tone: 'purple', icon: 'dashboard' },
];

interface Item {
  name: string;
  sku: string;
  warehouse: string;
  onHand: string;
  cost: string;
  status: 'Reorder' | 'Low' | 'In stock';
  kind: 'Raw material' | 'Finished goods';
}

const statusTone: Record<Item['status'], Tone> = { Reorder: 'red', Low: 'amber', 'In stock': 'green' };

const items: Item[] = [
  { name: 'Cement bags 50kg', sku: 'CM-5000', warehouse: 'Main · 6th of October', onHand: '38 bags', cost: 'EGP 185', status: 'Reorder', kind: 'Raw material' },
  { name: 'Steel rebar 12mm', sku: 'ST-1200', warehouse: 'Main · 6th of October', onHand: '1.2 t', cost: 'EGP 38,400', status: 'Low', kind: 'Raw material' },
  { name: 'PVC pipe 4in', sku: 'PV-0400', warehouse: 'Alexandria', onHand: '64 pcs', cost: 'EGP 260', status: 'Low', kind: 'Finished goods' },
  { name: 'Ceramic tiles 60×60', sku: 'CT-6060', warehouse: 'Main · 6th of October', onHand: '1,820 m²', cost: 'EGP 310', status: 'In stock', kind: 'Finished goods' },
  { name: 'Copper cable 6mm', sku: 'CU-0600', warehouse: 'Suez site store', onHand: '940 m', cost: 'EGP 92', status: 'In stock', kind: 'Raw material' },
  { name: 'Safety helmets', sku: 'SF-0101', warehouse: 'Suez site store', onHand: '22 pcs', cost: 'EGP 145', status: 'Reorder', kind: 'Finished goods' },
];

const warehouses = [
  { name: 'Main · 6th of October', size: '4,200 m²', pct: 91 },
  { name: 'Alexandria branch', size: '1,600 m²', pct: 68 },
  { name: 'Suez site store', size: '600 m²', pct: 74 },
  { name: 'Cairo showroom', size: '350 m²', pct: 42 },
];

const movements: { title: string; sub: string; qty: string; tone: Tone }[] = [
  { title: 'GRN-2207 · Nile Steel', sub: 'Received · Main', qty: '+18 lines', tone: 'green' },
  { title: 'TR-0815 · Transfer', sub: 'Main → Alexandria', qty: '240 m²', tone: 'purple' },
  { title: 'DN-5514 · Pharaoh Pharma', sub: 'Issued · Main', qty: '−22 lines', tone: 'neutral' },
  { title: 'ADJ-0091 · Stock count', sub: 'Suez site store', qty: '−42 units', tone: 'red' },
];

export default function Inventory() {
  const [filter, chips] = useChips(['All', 'Below reorder', 'Raw material', 'Finished goods'] as const);
  const rows = items.filter((i) => {
    if (filter === 'All') return true;
    if (filter === 'Below reorder') return i.status !== 'In stock';
    return i.kind === filter;
  });

  return (
    <>
      <PageHeader
        title="Inventory"
        subtitle="Items, stock levels and movements across 4 warehouses."
        actions={[
          { label: 'Start stock count', icon: 'list' },
          { label: 'New item', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Items', 'Stock levels', 'Movements', 'Warehouses', 'Stock counts', 'Reorder rules']} />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Items" aside={chips}>
          <Table
            rows={rows}
            rowKey={(r) => r.sku}
            columns={[
              { header: 'Item', render: (r) => <TwoLine title={r.name} sub={`SKU ${r.sku}`} /> },
              { header: 'Warehouse', render: (r) => r.warehouse },
              { header: 'On hand', render: (r) => r.onHand },
              { header: 'Unit cost', render: (r) => r.cost },
              { header: 'Status', render: (r) => <Badge tone={statusTone[r.status]}>{r.status}</Badge> },
            ]}
          />
        </Card>

        <div className="stack">
          <Card title="Warehouse utilization">
            <BarList
              items={warehouses.map((w) => ({
                label: <TwoLine title={w.name} sub={w.size} />,
                value: `${w.pct}%`,
                pct: w.pct,
                color: w.pct >= 90 ? colors.warn : colors.brand,
              }))}
            />
          </Card>
          <Card title="Recent movements">
            <List>
              {movements.map((m) => (
                <ListRow key={m.title} start={<TwoLine title={m.title} sub={m.sub} />} end={<Badge tone={m.tone}>{m.qty}</Badge>} />
              ))}
            </List>
          </Card>
        </div>
      </div>
    </>
  );
}
