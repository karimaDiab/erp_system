import { Link } from 'react-router-dom';
import { Icon } from '@/components/Icon';
import { modules } from '@/data/navigation';
import {
  Avatar,
  Badge,
  BarChart,
  Card,
  CardLink,
  colors,
  List,
  ListRow,
  PageHeader,
  SmallButton,
  StatGrid,
  Track,
  TwoLine,
  type Stat,
  type Tone,
} from '@/components/ui';

const stats: Stat[] = [
  { label: 'Revenue (MTD)', value: 'EGP 12.8M', delta: '+9.2% vs Oct', tone: 'green', icon: 'money' },
  { label: 'Cash on hand', value: 'EGP 4.36M', delta: 'Across 3 banks', tone: 'purple', icon: 'money' },
  { label: 'Headcount', value: '248', delta: '+6 this month', tone: 'green', icon: 'people' },
  { label: 'Stock value', value: 'EGP 7.9M', delta: '14 items low', tone: 'amber', icon: 'box' },
];

const months = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

const phases: { name: string; status: string; tone: Tone; pct: number }[] = [
  { name: 'Phase 1 · Foundation & Core', status: 'Live', tone: 'green', pct: 100 },
  { name: 'Phase 2 · Operations', status: 'In progress', tone: 'purple', pct: 72 },
  { name: 'Phase 3 · Integration', status: 'In progress', tone: 'purple', pct: 35 },
  { name: 'Phase 4 · Insights', status: 'Starts Feb', tone: 'neutral', pct: 10 },
  { name: 'Phase 5 · Full rollout', status: 'Starts Apr', tone: 'neutral', pct: 4 },
];

const approvals = [
  { initials: 'AK', color: colors.brand, title: 'Purchase payment · PO-3318', who: 'Ahmed Kamal · Finance', value: 'EGP 184,500' },
  { initials: 'SR', color: colors.accent, title: 'Annual leave · 6 days', who: 'Sara Raouf · HR', value: 'Dec 20–27' },
  { initials: 'YM', color: colors.warn, title: 'Stock write-off · 42 units', who: 'Youssef Magdy · Warehouse', value: 'EGP 12,640' },
  { initials: 'NF', color: colors.brand, title: 'Overtime claim · Nov', who: 'Nour Fathy · Operations', value: 'EGP 4,200' },
];

const lowStock: { item: string; where: string; level: string; tone: Tone }[] = [
  { item: 'Cement bags 50kg', where: 'Main warehouse · 6th of October', level: '38 / 120', tone: 'red' },
  { item: 'PVC pipe 4in', where: 'Alexandria branch', level: '64 / 150', tone: 'amber' },
  { item: 'Steel rebar 12mm', where: 'Main warehouse', level: '1.2t / 3t', tone: 'amber' },
  { item: 'Safety helmets', where: 'Suez site store', level: '22 / 60', tone: 'red' },
];

const activity = [
  { title: 'Invoice INV-10482 paid', sub: 'Delta Retail · EGP 248,000', time: '10:24' },
  { title: 'Payroll draft created', sub: 'November · 248 employees', time: '09:51' },
  { title: 'Goods received GRN-2207', sub: 'Nile Steel · 18 lines', time: '09:12' },
  { title: 'New hire onboarded', sub: 'Omar Youssef · Sales', time: 'Yesterday' },
];

export default function Dashboard() {
  return (
    <>
      <PageHeader
        title="Good morning, Mona"
        subtitle="Here is how the whole business is doing today, Thursday 10 December."
        actions={[
          { label: 'Export', icon: 'download' },
          { label: 'New entry', icon: 'plus', primary: true },
        ]}
      />

      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Revenue vs expenses" aside="EGP millions · last 12 months">
          <BarChart
            ariaLabel="Revenue vs expenses, last 12 months, EGP millions"
            labels={months}
            series={[
              { name: 'Revenue', color: colors.brand, values: [58, 61, 64, 67, 65, 72, 77, 75, 80, 85, 83, 91] },
              { name: 'Expenses', color: colors.accent, values: [44, 45, 49, 50, 48, 53, 54, 56, 57, 59, 58, 61] },
            ]}
          />
        </Card>

        <Card title="Rollout by phase" aside={<Badge tone="purple">74% overall</Badge>}>
          <div className="bars" style={{ gap: 16 }}>
            {phases.map((p) => (
              <div className="bar-row" key={p.name} style={{ gap: 8 }}>
                <div className="bar-row__head">
                  <span className="strong" style={{ fontSize: 14 }}>
                    {p.name}
                  </span>
                  <Badge tone={p.tone}>{p.status}</Badge>
                </div>
                <div className="hstack">
                  <Track pct={p.pct} color={p.pct === 100 ? colors.brand : colors.accent} />
                  <span className="muted" style={{ fontSize: 12, fontWeight: 700, width: 34, textAlign: 'right' }}>
                    {p.pct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid--320">
        <Card title="Pending approvals" aside={<Badge tone="amber">4 waiting</Badge>}>
          <List>
            {approvals.map((a) => (
              <ListRow
                key={a.title}
                start={
                  <div className="hstack">
                    <Avatar initials={a.initials} color={a.color} />
                    <TwoLine title={a.title} sub={a.who} />
                  </div>
                }
                end={
                  <>
                    <span className="strong">{a.value}</span>
                    <SmallButton>Review</SmallButton>
                  </>
                }
              />
            ))}
          </List>
        </Card>

        <Card title="Low stock alerts" aside={<CardLink to="/inventory">View all</CardLink>}>
          <List>
            {lowStock.map((s) => (
              <ListRow key={s.item} start={<TwoLine title={s.item} sub={s.where} />} end={<Badge tone={s.tone}>{s.level}</Badge>} />
            ))}
          </List>
        </Card>

        <Card title="Recent activity">
          <List>
            {activity.map((a) => (
              <ListRow key={a.title} start={<TwoLine title={a.title} sub={a.sub} />} end={<span className="muted" style={{ fontSize: 13 }}>{a.time}</span>} />
            ))}
          </List>
        </Card>
      </div>

      <Card title="All modules" aside="13 modules across 5 phases">
        <div className="grid grid--150">
          {modules.map((m) => (
            <Link key={m.path} to={m.path} className="tile">
              <span className="tile-icon" style={{ width: 38, height: 38 }}>
                <Icon name={m.icon} />
              </span>
              <TwoLine title={m.label} sub={m.phase} />
            </Link>
          ))}
        </div>
      </Card>
    </>
  );
}
