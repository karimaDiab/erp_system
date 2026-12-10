import { Badge, BarChart, Card, colors, List, ListRow, PageHeader, StatGrid, Table, Tabs, Track, TwoLine, useChips, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Output (MTD)', value: '18,420 units', delta: '94% of plan', tone: 'green', icon: 'box' },
  { label: 'Overall equipment efficiency', value: '78%', delta: '+3 pts vs Oct', tone: 'green', icon: 'gear' },
  { label: 'Open work orders', value: '23', delta: '1 blocked by materials', tone: 'amber', icon: 'file' },
  { label: 'Scrap rate', value: '2.1%', delta: 'Target under 2.5%', tone: 'green', icon: 'chart' },
];

type Status = 'Running' | 'Material short' | 'Done' | 'Planned';
const statusTone: Record<Status, Tone> = { Running: 'purple', 'Material short': 'red', Done: 'green', Planned: 'neutral' };

const workOrders: { id: string; product: string; line: string; done: number; total: number; due: string; status: Status }[] = [
  { id: 'WO-7741', product: 'Interlock pavers 8cm', line: 'Line A', done: 8400, total: 12000, due: 'Dec 12', status: 'Running' },
  { id: 'WO-7738', product: 'Precast blocks 20cm', line: 'Line B', done: 5200, total: 6000, due: 'Dec 11', status: 'Running' },
  { id: 'WO-7735', product: 'Curb stones 50cm', line: 'Line C', done: 1100, total: 3000, due: 'Dec 15', status: 'Material short' },
  { id: 'WO-7730', product: 'Hollow blocks 15cm', line: 'Line B', done: 9000, total: 9000, due: 'Dec 9', status: 'Done' },
  { id: 'WO-7728', product: 'Interlock pavers 6cm', line: 'Line A', done: 0, total: 10000, due: 'Dec 18', status: 'Planned' },
];

const filters: Record<string, (s: Status) => boolean> = {
  All: () => true,
  Running: (s) => s === 'Running',
  Blocked: (s) => s === 'Material short',
  Planned: (s) => s === 'Planned',
};

const lines: { name: string; sub: string; status: string; tone: Tone; oee?: number }[] = [
  { name: 'Line A · Pavers', sub: 'Running · 1,240 units/h', status: 'Running', tone: 'green', oee: 82 },
  { name: 'Line B · Blocks', sub: 'Running · 960 units/h', status: 'Running', tone: 'green', oee: 76 },
  { name: 'Line C · Curbs', sub: 'Waiting for cement', status: 'Stopped', tone: 'red' },
  { name: 'Mixer 2', sub: 'Planned maintenance · 2h left', status: 'Maintenance', tone: 'amber' },
];

const shortages: { item: string; sub: string; status: string; tone: Tone }[] = [
  { item: 'Cement 50kg', sub: 'WO-7735 needs 420 bags', status: 'Short 382', tone: 'red' },
  { item: 'Aggregate 10mm', sub: 'WO-7741 · WO-7728', status: '3 days left', tone: 'amber' },
  { item: 'Pigment red', sub: 'WO-7728', status: 'PO-3320 due Dec 13', tone: 'purple' },
];

const fmt = (n: number) => n.toLocaleString('en-US');

export default function Production() {
  const [filter, chips] = useChips(['All', 'Running', 'Blocked', 'Planned'] as const);
  const rows = workOrders.filter((w) => filters[filter](w.status));

  return (
    <>
      <PageHeader
        title="Production"
        subtitle="Work orders, lines and materials for the 6th of October plant. Consumes stock from Inventory."
        actions={[
          { label: 'Production plan', icon: 'calendar' },
          { label: 'New work order', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Work orders', 'Production plan', 'Bills of materials', 'Lines & machines', 'Quality checks', 'Scrap']} />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Work orders" aside={chips}>
          <Table
            rows={rows}
            rowKey={(r) => r.id}
            columns={[
              { header: 'Order', render: (r) => <span className="strong">{r.id}</span> },
              { header: 'Product · line', render: (r) => <TwoLine title={r.product} sub={r.line} /> },
              {
                header: 'Progress',
                render: (r) => {
                  const pct = Math.round((r.done / r.total) * 100);
                  return (
                    <div className="two-line" style={{ gap: 6, minWidth: 140 }}>
                      <span style={{ fontSize: 13 }}>
                        <b>{fmt(r.done)}</b> <span className="muted">/ {fmt(r.total)}</span>
                      </span>
                      <Track pct={pct} color={r.status === 'Running' || r.status === 'Done' ? colors.brand : colors.accent} />
                    </div>
                  );
                },
              },
              { header: 'Due', render: (r) => r.due },
              { header: 'Status', render: (r) => <Badge tone={statusTone[r.status]}>{r.status}</Badge> },
            ]}
          />
        </Card>
        <div className="stack">
          <Card title="Lines right now" aside="Updated 2 min ago">
            <List>
              {lines.map((l) => (
                <div className="list__row" key={l.name} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                  <div className="bar-row__head">
                    <TwoLine title={l.name} sub={l.sub} />
                    <Badge tone={l.tone}>{l.status}</Badge>
                  </div>
                  {l.oee !== undefined && (
                    <div className="hstack">
                      <Track pct={l.oee} />
                      <span className="muted" style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
                        OEE {l.oee}%
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </List>
          </Card>
          <Card title="Material shortages" aside={<Badge tone="red">3</Badge>}>
            <List>
              {shortages.map((s) => (
                <ListRow key={s.item} start={<TwoLine title={s.item} sub={s.sub} />} end={<Badge tone={s.tone}>{s.status}</Badge>} />
              ))}
            </List>
          </Card>
        </div>
      </div>

      <div className="grid grid--main">
        <Card title="Output this week" aside="Units per day">
          <BarChart
            height={180}
            ariaLabel="Daily output this week, planned vs actual units"
            labels={['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu']}
            series={[
              { name: 'Planned', color: colors.accent, values: [81, 86, 83, 88, 91, 71] },
              { name: 'Actual', color: colors.brand, values: [80, 86, 76, 88, 90, 66] },
            ]}
          />
        </Card>
        <Card title="Quality checks today">
          <List>
            <ListRow start={<span className="muted">Batches inspected</span>} end={<span className="strong">38</span>} />
            <ListRow start={<span className="muted">Passed</span>} end={<Badge tone="green">36</Badge>} />
            <ListRow start={<span className="muted">Rework</span>} end={<Badge tone="amber">2</Badge>} />
            <ListRow start={<span className="muted">Compressive strength avg</span>} end={<span className="strong">31.4 MPa</span>} />
          </List>
        </Card>
      </div>
    </>
  );
}
