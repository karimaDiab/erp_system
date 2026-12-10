import { Badge, BarChart, BarList, Card, colors, PageHeader, StatGrid, Table, Tabs, TwoLine, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Revenue (YTD)', value: 'EGP 186M', delta: '+14.2% vs last year', tone: 'green', icon: 'money' },
  { label: 'Gross margin', value: '31.4%', delta: 'Target 32%', tone: 'amber', icon: 'chart' },
  { label: 'EBITDA margin', value: '14.2%', delta: '+1.6 pts', tone: 'green', icon: 'chart' },
  { label: 'Cash conversion', value: '46 days', delta: '−4 days', tone: 'green', icon: 'clock' },
];

const kpis: { kpi: string; actual: string; target: string; status: string; tone: Tone }[] = [
  { kpi: 'Revenue growth', actual: '+14.2%', target: '+12%', status: 'Ahead', tone: 'green' },
  { kpi: 'Gross margin', actual: '31.4%', target: '32%', status: 'Close', tone: 'amber' },
  { kpi: 'Days sales outstanding', actual: '52 days', target: '45 days', status: 'Behind', tone: 'red' },
  { kpi: 'Inventory turns', actual: '6.1×', target: '6×', status: 'Ahead', tone: 'green' },
  { kpi: 'On-time delivery', actual: '91%', target: '92%', status: 'Close', tone: 'amber' },
  { kpi: 'Staff turnover', actual: '7.8%', target: 'under 10%', status: 'On track', tone: 'green' },
];

const demand: { item: string; cat: string; forecast: string; stock: string; action: string; tone: Tone }[] = [
  { item: 'Interlock pavers 8cm', cat: 'Pavers', forecast: '42,000', stock: '18,600', action: 'Produce 24k', tone: 'amber' },
  { item: 'Cement bags 50kg', cat: 'Building materials', forecast: '9,400', stock: '38', action: 'Buy now', tone: 'red' },
  { item: 'Ceramic tiles 60×60', cat: 'Finishing', forecast: '3,100 m²', stock: '1,820 m²', action: 'Buy 1.3k m²', tone: 'amber' },
  { item: 'Copper cable 6mm', cat: 'Electrical', forecast: '600 m', stock: '940 m', action: 'Enough', tone: 'green' },
];

export default function Analytics() {
  return (
    <>
      <PageHeader
        title="Analytics & insights"
        subtitle="Company-wide numbers from every module, with forecasts and demand planning."
        actions={[
          { label: 'Schedule report', icon: 'calendar' },
          { label: 'Export PDF', icon: 'download', primary: true },
        ]}
      />
      <Tabs tabs={['Executive overview', 'Sales', 'Finance', 'Operations', 'People', 'Report builder']} />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Sales forecast" aside="EGP millions · next 6 months">
          <BarChart
            ariaLabel="Sales actual and 6-month forecast, EGP millions"
            labels={['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May']}
            series={[
              { name: 'Actual sales', color: colors.brand, values: [69, 66, 72, 74, 73, 80, 0, 0, 0, 0, 0, 0] },
              { name: 'Forecast', color: colors.accent, values: [0, 0, 0, 0, 0, 0, 83, 77, 80, 85, 88, 91] },
            ]}
          />
        </Card>
        <Card title="Revenue mix" aside="Year to date">
          <BarList
            items={[
              { label: 'Building materials', value: '38%', pct: 100 },
              { label: 'Pavers & blocks', value: '27%', pct: 71 },
              { label: 'Finishing', value: '19%', pct: 50 },
              { label: 'Steel', value: '11%', pct: 29 },
              { label: 'Other', value: '5%', pct: 13 },
            ]}
          />
        </Card>
      </div>

      <div className="grid grid--420">
        <Card title="KPI scorecard" aside="Q4 2026">
          <Table
            rows={kpis}
            rowKey={(r) => r.kpi}
            columns={[
              { header: 'KPI', render: (r) => <span className="strong">{r.kpi}</span> },
              { header: 'Actual', render: (r) => r.actual },
              { header: 'Target', render: (r) => <span className="muted">{r.target}</span> },
              { header: 'Status', render: (r) => <Badge tone={r.tone}>{r.status}</Badge> },
            ]}
          />
        </Card>
        <Card title="Demand planning" aside="Next month">
          <Table
            rows={demand}
            rowKey={(r) => r.item}
            columns={[
              { header: 'Item', render: (r) => <TwoLine title={r.item} sub={r.cat} /> },
              { header: 'Forecast · Jan', render: (r) => r.forecast },
              { header: 'In stock', render: (r) => r.stock },
              { header: 'Action', render: (r) => <Badge tone={r.tone}>{r.action}</Badge> },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
