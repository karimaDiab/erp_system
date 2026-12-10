import { Badge, BarList, Card, PageHeader, StatGrid, Steps, Table, Tabs, TwoLine, useChips, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'In transit', value: '34', delta: '8 arriving today', tone: 'purple', icon: 'truck' },
  { label: 'On-time delivery', value: '91%', delta: '+2 pts vs Oct', tone: 'green', icon: 'check' },
  { label: 'Average transit', value: '2.8 days', delta: 'Target 3 days', tone: 'green', icon: 'clock' },
  { label: 'Freight cost (MTD)', value: 'EGP 612k', delta: '3.3% of sales', tone: 'amber', icon: 'money' },
];

interface Shipment {
  id: string;
  route: string;
  load: string;
  carrier: string;
  eta: string;
  status: string;
  tone: Tone;
  dir: 'Inbound' | 'Outbound';
}

const shipments: Shipment[] = [
  { id: 'SH-4410', route: 'Main → Madinaty site', load: 'Interlock pavers · 12 t', carrier: 'Bosta Freight', eta: 'Today 15:00', status: 'Out for delivery', tone: 'purple', dir: 'Outbound' },
  { id: 'SH-4407', route: 'Alexandria port → Main', load: 'Imported tile adhesive', carrier: 'Aramex', eta: 'Dec 11', status: 'Customs cleared', tone: 'green', dir: 'Inbound' },
  { id: 'SH-4405', route: 'Main → Hurghada', load: 'Red Sea Resorts order', carrier: 'Own fleet · Truck 7', eta: 'Dec 12', status: 'In transit', tone: 'purple', dir: 'Outbound' },
  { id: 'SH-4401', route: 'Nile Steel → Main', load: 'Rebar 12mm · 40 t', carrier: 'Nile Steel trucks', eta: 'Dec 14', status: 'Delayed 1d', tone: 'red', dir: 'Inbound' },
  { id: 'SH-4398', route: 'Main → Alexandria branch', load: 'Transfer TR-0815', carrier: 'Own fleet · Truck 3', eta: 'Dec 10', status: 'Delivered', tone: 'green', dir: 'Outbound' },
];

export default function SupplyChain() {
  const [filter, chips] = useChips(['All', 'Inbound', 'Outbound', 'Delayed'] as const);
  const rows = shipments.filter((s) => (filter === 'All' ? true : filter === 'Delayed' ? s.tone === 'red' : s.dir === filter));

  return (
    <>
      <PageHeader
        title="Supply chain"
        subtitle="Inbound and outbound shipments, carriers and the company fleet in one view."
        actions={[
          { label: 'Route planner', icon: 'route' },
          { label: 'New shipment', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Shipments', 'Deliveries', 'Fleet', 'Carriers', 'Routes', 'Returns']} />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Shipments" aside={chips}>
          <Table
            rows={rows}
            rowKey={(r) => r.id}
            columns={[
              { header: 'Shipment', render: (r) => <span className="strong">{r.id}</span> },
              { header: 'Route · load', render: (r) => <TwoLine title={r.route} sub={r.load} /> },
              { header: 'Carrier', render: (r) => r.carrier },
              { header: 'ETA', render: (r) => r.eta },
              { header: 'Status', render: (r) => <Badge tone={r.tone}>{r.status}</Badge> },
            ]}
          />
        </Card>
        <div className="stack">
          <Card title="Tracking · SH-4405" aside={<Badge tone="purple">In transit</Badge>}>
            <Steps
              steps={[
                { title: 'Order picked', sub: 'Main warehouse · Dec 9, 08:10', state: 'done' },
                { title: 'Loaded on Truck 7', sub: 'Dec 9, 11:40', state: 'done' },
                { title: 'Passed Ain Sokhna', sub: 'Dec 9, 16:25', state: 'done' },
                { title: 'Arriving Hurghada', sub: 'ETA Dec 12, 10:00', state: 'current' },
                { title: 'Delivered & signed', sub: 'Proof of delivery', state: 'todo' },
              ]}
            />
          </Card>
          <Card title="Carrier on-time rate" aside="Last 90 days">
            <BarList
              items={[
                { label: 'Own fleet', value: '96%', pct: 100 },
                { label: 'Bosta Freight', value: '92%', pct: 96 },
                { label: 'Aramex', value: '88%', pct: 92 },
                { label: 'Mylerz', value: '84%', pct: 88 },
                { label: 'Supplier trucks', value: '79%', pct: 82 },
              ]}
            />
          </Card>
        </div>
      </div>
    </>
  );
}
