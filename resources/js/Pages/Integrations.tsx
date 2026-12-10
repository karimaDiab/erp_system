import { Badge, BarList, Card, PageHeader, StatGrid, Table, Tabs, TwoLine, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Connected apps', value: '7 of 8', delta: '1 needs attention', tone: 'amber', icon: 'link' },
  { label: 'Syncs today', value: '2,946', delta: '99.6% succeeded', tone: 'green', icon: 'check' },
  { label: 'Failed syncs', value: '11', delta: 'Retrying automatically', tone: 'amber', icon: 'bell' },
  { label: 'API calls (MTD)', value: '34,600', delta: 'Of 100,000 included', tone: 'purple', icon: 'key' },
];

const apps: { code: string; name: string; desc: string; status: string; tone: Tone; foot: string; action: string }[] = [
  { code: 'NB', name: 'National Bank of Egypt', desc: 'Bank feed · statements every hour', status: 'Connected', tone: 'green', foot: 'Synced 12 min ago', action: 'Manage' },
  { code: 'CI', name: 'CIB', desc: 'Bank feed and payment files', status: 'Connected', tone: 'green', foot: 'Synced 9 min ago', action: 'Manage' },
  { code: 'ET', name: 'ETA e-invoicing', desc: 'Egyptian Tax Authority invoice portal', status: 'Connected', tone: 'green', foot: '1,284 invoices sent', action: 'Manage' },
  { code: 'OS', name: 'Online store', desc: 'Orders and stock sync', status: 'Connected', tone: 'green', foot: '42 orders today', action: 'Manage' },
  { code: 'PM', name: 'Paymob', desc: 'Card and wallet payments', status: 'Connected', tone: 'green', foot: 'EGP 186k today', action: 'Manage' },
  { code: 'BO', name: 'Bosta', desc: 'Courier bookings and tracking', status: 'Warning', tone: 'amber', foot: '3 failed updates', action: 'Manage' },
  { code: 'AR', name: 'Aramex', desc: 'Shipments and customs', status: 'Connected', tone: 'green', foot: 'Synced 1h ago', action: 'Manage' },
  { code: 'WA', name: 'WhatsApp Business', desc: 'Order updates to customers', status: 'Not connected', tone: 'neutral', foot: 'Set up to send updates', action: 'Connect' },
];

const log: { time: string; app: string; event: string; result: string; tone: Tone }[] = [
  { time: '11:42', app: 'Bosta', event: 'Update shipment SH-4410', result: 'Failed · retrying', tone: 'red' },
  { time: '11:38', app: 'Online store', event: 'Import order #8812', result: 'OK', tone: 'green' },
  { time: '11:30', app: 'National Bank of Egypt', event: 'Import 46 transactions', result: 'OK', tone: 'green' },
  { time: '11:21', app: 'ETA e-invoicing', event: 'Submit INV-10490', result: 'Accepted', tone: 'green' },
  { time: '11:05', app: 'Paymob', event: 'Settlement EGP 92,400', result: 'OK', tone: 'green' },
];

const calls = [
  ['Online store', 18400],
  ['Bank feeds', 6200],
  ['ETA portal', 4100],
  ['Couriers', 3800],
  ['Paymob', 2100],
] as const;

export default function Integrations() {
  return (
    <>
      <PageHeader
        title="Integrations"
        subtitle="Banks, tax portal, online store, payments and couriers connected to the ERP."
        actions={[
          { label: 'API keys', icon: 'key' },
          { label: 'Add integration', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Connected apps', 'Sync log', 'API keys', 'Webhooks', 'Data import']} />
      <StatGrid stats={stats} />

      <div className="grid grid--240">
        {apps.map((a) => (
          <div className="app-card" key={a.code}>
            <div className="bar-row__head">
              <span className="app-card__logo">{a.code}</span>
              <Badge tone={a.tone}>{a.status}</Badge>
            </div>
            <TwoLine title={a.name} sub={a.desc} />
            <div className="app-card__foot">
              <span className="muted" style={{ fontSize: 13 }}>
                {a.foot}
              </span>
              <a href="#" className="card__link">
                {a.action}
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid--main">
        <Card title="Sync log" aside="Today">
          <Table
            rows={log}
            rowKey={(r) => r.time + r.app}
            columns={[
              { header: 'Time', render: (r) => <span className="muted">{r.time}</span> },
              { header: 'Integration', render: (r) => <span className="strong">{r.app}</span> },
              { header: 'Event', render: (r) => r.event },
              { header: 'Result', render: (r) => <Badge tone={r.tone}>{r.result}</Badge> },
            ]}
          />
        </Card>
        <Card title="API calls by app" aside="This month">
          <BarList items={calls.map(([label, n]) => ({ label, value: n.toLocaleString('en-US'), pct: (n / 18400) * 100 }))} />
        </Card>
      </div>
    </>
  );
}
