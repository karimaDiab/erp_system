import { Link, usePage } from '@inertiajs/react';
import { useCan } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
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

interface Props {
  stats: { revenueMtd: number; revenueChangePct: number | null; cash: number; bankCount: number; receivables: number; overdueInvoices: number };
  revenueChart: { month: string; revenue: number; expenses: number }[];
  activity: { id: number; title: string; by: string | null; at: string }[];
  [key: string]: unknown;
}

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


export default function Dashboard() {
  const { props } = usePage<Props>();
  const { stats: s, revenueChart, activity } = props;
  const { t, lang, moneyShort, month, time, shortDate } = useI18n();
  const can = useCan();
  const user = props.auth.user;
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning, :name' : hour < 18 ? 'Good afternoon, :name' : 'Good evening, :name';
  const today = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  const pct = (v: number | null) => (v === null ? '' : `${v > 0 ? '+' : ''}${v}%`);

  const stats: Stat[] = [
    {
      label: 'Revenue (MTD)',
      value: moneyShort(s.revenueMtd),
      delta: s.revenueChangePct === null ? t('This month') : t(':pct vs last month', { pct: pct(s.revenueChangePct) }),
      tone: (s.revenueChangePct ?? 0) >= 0 ? 'green' : 'red',
      icon: 'money',
    },
    { label: 'Cash on hand', value: moneyShort(s.cash), delta: t('Across :count banks', { count: s.bankCount }), tone: 'purple', icon: 'money' },
    { label: 'Receivables', value: moneyShort(s.receivables), delta: t(':count invoices overdue', { count: s.overdueInvoices }), tone: s.overdueInvoices ? 'amber' : 'green', icon: 'file' },
    { label: 'Stock value', value: moneyShort(7_900_000), delta: '14 items low', tone: 'amber', icon: 'box' },
  ];
  const peak = Math.max(1, ...revenueChart.flatMap((m) => [m.revenue, m.expenses]));
  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <>
      <PageHeader
        title={t(greeting, { name: firstName })}
        subtitle={t('Here is how the whole business is doing today, :date.', { date: today })}
        actions={can('finance.manage') ? [{ label: 'New invoice', icon: 'plus', primary: true, href: '/finance/invoices/create' }] : []}
      />

      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Revenue vs expenses" aside={t('Peak :value · last 12 months', { value: moneyShort(peak) })}>
          <BarChart
            ariaLabel="Revenue vs expenses, last 12 months"
            labels={revenueChart.map((m) => month(m.month))}
            series={[
              { name: 'Revenue', color: colors.brand, values: revenueChart.map((m) => (m.revenue / peak) * 95) },
              { name: 'Expenses', color: colors.accent, values: revenueChart.map((m) => (m.expenses / peak) * 95) },
            ]}
          />
        </Card>

        <Card title="Rollout by phase" aside={<Badge tone="purple">74% overall</Badge>}>
          <div className="bars" style={{ gap: 16 }}>
            {phases.map((p) => (
              <div className="bar-row" key={p.name} style={{ gap: 8 }}>
                <div className="bar-row__head">
                  <span className="strong" style={{ fontSize: 14 }}>
                    {t(p.name)}
                  </span>
                  <Badge tone={p.tone}>{p.status}</Badge>
                </div>
                <div className="hstack">
                  <Track pct={p.pct} color={p.pct === 100 ? colors.brand : colors.accent} />
                  <span className="muted" style={{ fontSize: 12, fontWeight: 700, width: 34, textAlign: 'end' }}>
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
            {activity.length === 0 && <p className="muted">{t('Nothing yet.')}</p>}
            {activity.map((a) => {
              const sameDay = new Date(a.at).toDateString() === now.toDateString();
              return (
                <ListRow
                  key={a.id}
                  start={<TwoLine title={a.title} sub={a.by ?? t('System')} />}
                  end={<span className="muted" style={{ fontSize: 13 }}>{sameDay ? time(a.at) : shortDate(a.at.slice(0, 10))}</span>}
                />
              );
            })}
          </List>
        </Card>
      </div>

      <Card title="All modules" aside="13 modules across 5 phases">
        <div className="grid grid--150">
          {modules.filter((m) => can(m.permission)).map((m) => (
            <Link key={m.path} href={m.path} className="tile">
              <span className="tile-icon" style={{ width: 38, height: 38 }}>
                <Icon name={m.icon} />
              </span>
              <TwoLine title={t(m.label)} sub={t(m.phase)} />
            </Link>
          ))}
        </div>
      </Card>
    </>
  );
}
