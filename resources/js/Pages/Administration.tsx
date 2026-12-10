import { Badge, Card, colors, List, ListRow, PageHeader, Person, StatGrid, Table, Tabs, Track, TwoLine, useChips, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Users', value: '312', delta: '+18 this month', tone: 'green', icon: 'people' },
  { label: 'Active today', value: '241', delta: '77% of users', tone: 'purple', icon: 'check' },
  { label: 'Branches live', value: '4 of 6', delta: 'Hurghada next · Jan 12', tone: 'purple', icon: 'flag' },
  { label: 'Open support tickets', value: '18', delta: 'Avg reply 2.1h', tone: 'amber', icon: 'mail' },
];

type Status = 'Active' | 'Invited' | 'Suspended';
const statusTone: Record<Status, Tone> = { Active: 'green', Invited: 'purple', Suspended: 'red' };

const users: { initials: string; name: string; email: string; role: string; branch: string; status: Status }[] = [
  { initials: 'MH', name: 'Mona Hassan', email: 'mona.h@company.eg', role: 'Finance manager', branch: 'Head office', status: 'Active' },
  { initials: 'AK', name: 'Ahmed Kamal', email: 'ahmed.k@company.eg', role: 'Accountant', branch: 'Head office', status: 'Active' },
  { initials: 'YM', name: 'Youssef Magdy', email: 'youssef.m@company.eg', role: 'Storekeeper', branch: '6th of October', status: 'Active' },
  { initials: 'RM', name: 'Rana Mahmoud', email: 'rana.m@company.eg', role: 'Sales manager', branch: 'Alexandria', status: 'Active' },
  { initials: 'KM', name: 'Karim Mostafa', email: 'karim.m@company.eg', role: 'Plant engineer', branch: '6th of October', status: 'Invited' },
  { initials: 'TN', name: 'Tarek Nabil', email: 'tarek.n@company.eg', role: 'Operations head', branch: 'Suez', status: 'Suspended' },
];

const branches: { name: string; sub: string; status: string; tone: Tone; pct: number }[] = [
  { name: 'Head office · Cairo', sub: '86 users · all modules', status: 'Live', tone: 'green', pct: 100 },
  { name: 'Plant · 6th of October', sub: '74 users', status: 'Live', tone: 'green', pct: 100 },
  { name: 'Alexandria branch', sub: '52 users', status: 'Live', tone: 'green', pct: 100 },
  { name: 'Suez site store', sub: '38 users', status: 'Live', tone: 'green', pct: 100 },
  { name: 'Hurghada office', sub: 'Training week 2 of 3', status: 'Jan 12', tone: 'purple', pct: 60 },
  { name: 'Assiut office', sub: 'Data migration', status: 'Feb 2', tone: 'neutral', pct: 25 },
];

const tickets: { title: string; sub: string; priority: string; tone: Tone }[] = [
  { title: "Can't print delivery note", sub: 'Alexandria · #T-208', priority: 'High', tone: 'red' },
  { title: 'Add cost centre for Line D', sub: 'Plant · #T-206', priority: 'Medium', tone: 'amber' },
  { title: 'Arabic invoice layout', sub: 'Head office · #T-203', priority: 'Medium', tone: 'amber' },
  { title: 'Reset 2-step login', sub: 'Suez · #T-201', priority: 'Done', tone: 'green' },
];

const audit = [
  { title: 'Mona Hassan approved PO-3315', sub: 'Procurement · EGP 1.11M', time: '11:02' },
  { title: 'Ahmed Kamal changed bank details', sub: 'Supplier: Suez Cement', time: '10:48' },
  { title: "System role 'Storekeeper' edited", sub: 'By IT admin', time: '09:30' },
  { title: 'Tarek Nabil suspended', sub: 'No sign-in for 30 days', time: '08:00' },
];

export default function Administration() {
  const [filter, chips] = useChips(['All', 'Active', 'Invited', 'Suspended'] as const);
  const rows = filter === 'All' ? users : users.filter((u) => u.status === filter);

  return (
    <>
      <PageHeader
        title="Administration"
        subtitle="Users, roles, branch rollout, support and the audit log for the whole system."
        actions={[
          { label: 'Roles & permissions', icon: 'shield' },
          { label: 'Invite users', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Users', 'Roles & permissions', 'Branches', 'Support', 'Audit log', 'Settings']} />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Users & roles" aside={chips}>
          <Table
            rows={rows}
            rowKey={(r) => r.email}
            columns={[
              { header: 'User', render: (r) => <Person initials={r.initials} name={r.name} sub={r.email} /> },
              { header: 'Role', render: (r) => r.role },
              { header: 'Branch', render: (r) => r.branch },
              { header: 'Status', render: (r) => <Badge tone={statusTone[r.status]}>{r.status}</Badge> },
            ]}
          />
        </Card>
        <Card title="Rollout by branch" aside={<Badge tone="purple">4 of 6 live</Badge>}>
          <div className="bars">
            {branches.map((b) => (
              <div className="bar-row" key={b.name} style={{ gap: 8 }}>
                <div className="bar-row__head">
                  <TwoLine title={b.name} sub={b.sub} />
                  <Badge tone={b.tone}>{b.status}</Badge>
                </div>
                <Track pct={b.pct} color={b.pct === 100 ? colors.brand : colors.accent} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid--360">
        <Card title="Support tickets" aside={<Badge tone="amber">18 open</Badge>}>
          <List>
            {tickets.map((t) => (
              <ListRow key={t.title} start={<TwoLine title={t.title} sub={t.sub} />} end={<Badge tone={t.tone}>{t.priority}</Badge>} />
            ))}
          </List>
        </Card>
        <Card title="Audit log" aside="Today">
          <List>
            {audit.map((a) => (
              <ListRow key={a.title} start={<TwoLine title={a.title} sub={a.sub} />} end={<span className="muted" style={{ fontSize: 13 }}>{a.time}</span>} />
            ))}
          </List>
        </Card>
      </div>
    </>
  );
}
