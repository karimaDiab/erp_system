import { Badge, BarList, Card, colors, List, ListRow, PageHeader, StatGrid, Tabs, TwoLine, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Active projects', value: '12', delta: '3 starting in Q1', tone: 'purple', icon: 'flag' },
  { label: 'On schedule', value: '9 of 12', delta: '1 late, 2 at risk', tone: 'amber', icon: 'calendar' },
  { label: 'Budget used', value: '61%', delta: 'EGP 17.0M of 27.9M', tone: 'purple', icon: 'money' },
  { label: 'Hours logged (MTD)', value: '4,820', delta: '+6% vs Oct', tone: 'green', icon: 'clock' },
];

const months = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];

/** start/end are grid column lines (2 = Dec … 8 = after May). */
const timeline: { name: string; lead: string; start: number; end: number; pct: number; kind: 'on' | 'early' | 'risk' }[] = [
  { name: 'Madinaty Phase 4 supply', lead: 'Hany Adel', start: 2, end: 6, pct: 45, kind: 'on' },
  { name: 'New Capital Tower steel', lead: 'Rana Mahmoud', start: 3, end: 8, pct: 10, kind: 'early' },
  { name: 'Red Sea Resorts expansion', lead: 'Hany Adel', start: 2, end: 5, pct: 60, kind: 'on' },
  { name: 'Alexandria branch upgrade', lead: 'Nour Fathy', start: 4, end: 7, pct: 0, kind: 'risk' },
  { name: 'ERP Phase 3 rollout', lead: 'Mona Hassan', start: 2, end: 4, pct: 35, kind: 'on' },
  { name: 'Plant line D install', lead: 'Karim Mostafa', start: 5, end: 8, pct: 0, kind: 'early' },
];

const barStyle = {
  on: { background: colors.brand, color: '#fff' },
  early: { background: colors.accent, color: colors.dark },
  risk: { background: colors.warn, color: '#fff' },
};

const milestones: { title: string; sub: string; when: string; tone: Tone }[] = [
  { title: 'First paver delivery · Madinaty', sub: '12 t from SH-4410', when: 'Today', tone: 'purple' },
  { title: 'CRM go-live', sub: 'ERP Phase 3', when: 'Dec 20', tone: 'neutral' },
  { title: 'Hotel lobby handover', sub: 'Red Sea Resorts', when: 'Late 3d', tone: 'red' },
  { title: 'Line D foundations', sub: 'Plant · 6th of October', when: 'Mar 2', tone: 'neutral' },
];

export default function Projects() {
  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="Customer projects and internal programmes. Costs post from Procurement, hours from HR."
        actions={[
          { label: 'Timesheets', icon: 'clock' },
          { label: 'New project', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Timeline', 'Projects', 'Tasks', 'Timesheets', 'Budgets', 'Documents']} />
      <StatGrid stats={stats} />

      <Card title="Project timeline" aside="Dec 2026 – May 2027">
        <div className="table-wrap">
          <div className="gantt">
            <div className="gantt__row gantt__head">
              <span style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>Project</span>
              {months.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
            {timeline.map((t) => (
              <div className="gantt__row" key={t.name}>
                <div style={{ gridColumn: 1 }}>
                  <TwoLine title={t.name} sub={t.lead} />
                </div>
                <div className="gantt__bar" style={{ gridColumn: `${t.start} / ${t.end}`, ...barStyle[t.kind] }}>
                  {t.pct}% done
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid--360">
        <Card title="Budget use">
          <BarList
            items={[
              { label: <TwoLine title="Madinaty Phase 4" sub="EGP 7.2M of 14M" />, value: '51%', pct: 51 },
              { label: <TwoLine title="Red Sea Resorts" sub="EGP 7.9M of 9M" />, value: '88%', pct: 88, color: colors.warn },
              { label: <TwoLine title="ERP Phase 3" sub="EGP 1.1M of 2.4M" />, value: '46%', pct: 46 },
              { label: <TwoLine title="New Capital Tower" sub="EGP 0.8M of 21M" />, value: '4%', pct: 4 },
            ]}
          />
        </Card>
        <Card title="Upcoming milestones">
          <List>
            {milestones.map((m) => (
              <ListRow key={m.title} start={<TwoLine title={m.title} sub={m.sub} />} end={<Badge tone={m.tone}>{m.when}</Badge>} />
            ))}
          </List>
        </Card>
      </div>
    </>
  );
}
