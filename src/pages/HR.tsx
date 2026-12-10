import { Badge, BarList, Button, Card, CardLink, List, ListRow, PageHeader, Person, StatGrid, Table, Tabs, useChips, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Headcount', value: '248', delta: '+6 this month', tone: 'green', icon: 'people' },
  { label: 'New hires (Q4)', value: '9', delta: '3 onboarding now', tone: 'purple', icon: 'plus' },
  { label: 'On leave today', value: '12', delta: '4.8% of staff', tone: 'neutral', icon: 'calendar' },
  { label: 'November payroll', value: 'EGP 3.12M', delta: 'Ready for review', tone: 'amber', icon: 'money' },
];

interface Employee {
  initials: string;
  name: string;
  email: string;
  dept: string;
  role: string;
  status: 'Onboarding' | 'Active' | 'On leave' | 'Probation';
}

const statusTone: Record<Employee['status'], Tone> = {
  Onboarding: 'purple',
  Active: 'green',
  'On leave': 'amber',
  Probation: 'neutral',
};

const employees: Employee[] = [
  { initials: 'OY', name: 'Omar Youssef', email: 'omar.y@company.eg', dept: 'Sales', role: 'Sales executive', status: 'Onboarding' },
  { initials: 'DS', name: 'Dina Samir', email: 'dina.s@company.eg', dept: 'Finance', role: 'Senior accountant', status: 'Active' },
  { initials: 'HA', name: 'Hany Adel', email: 'hany.a@company.eg', dept: 'Operations', role: 'Site supervisor', status: 'On leave' },
  { initials: 'SR', name: 'Sara Raouf', email: 'sara.r@company.eg', dept: 'HR', role: 'HR specialist', status: 'Active' },
  { initials: 'YM', name: 'Youssef Magdy', email: 'youssef.m@company.eg', dept: 'Warehouse', role: 'Storekeeper', status: 'Active' },
  { initials: 'NF', name: 'Nour Fathy', email: 'nour.f@company.eg', dept: 'Operations', role: 'Planner', status: 'Probation' },
];

const departments = [
  ['Operations', 86],
  ['Warehouse', 52],
  ['Sales', 41],
  ['Finance', 28],
  ['HR & Admin', 22],
  ['IT', 19],
] as const;

const leave = [
  { initials: 'SR', name: 'Sara Raouf', detail: 'Annual · Dec 20–27 · 6 days', status: 'Pending', tone: 'amber' as Tone },
  { initials: 'KM', name: 'Karim Mostafa', detail: 'Sick · Dec 9 · 1 day', status: 'Approved', tone: 'green' as Tone },
  { initials: 'LH', name: 'Laila Hamdy', detail: 'Annual · Jan 4–8 · 5 days', status: 'Pending', tone: 'amber' as Tone },
];

export default function HR() {
  const [filter, chips] = useChips(['All', 'Active', 'On leave', 'Onboarding'] as const);
  const rows = filter === 'All' ? employees : employees.filter((e) => e.status === filter);

  return (
    <>
      <PageHeader
        title="Human Resources"
        subtitle="People, attendance, leave and payroll for 248 employees across 4 sites."
        actions={[
          { label: 'Import staff', icon: 'upload' },
          { label: 'Add employee', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Employees', 'Attendance', 'Leave', 'Payroll', 'Recruitment', 'Org chart']} />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Employees" aside={chips}>
          <Table
            rows={rows}
            rowKey={(r) => r.email}
            columns={[
              { header: 'Name', render: (r) => <Person initials={r.initials} name={r.name} sub={r.email} /> },
              { header: 'Department', render: (r) => r.dept },
              { header: 'Role', render: (r) => r.role },
              { header: 'Status', render: (r) => <Badge tone={statusTone[r.status]}>{r.status}</Badge> },
            ]}
          />
        </Card>

        <div className="stack">
          <Card title="November payroll">
            <div className="bars">
              <div className="list__end" style={{ justifyContent: 'space-between' }}>
                <span className="figure">EGP 3.12M</span>
                <Badge tone="purple">Draft</Badge>
              </div>
              <List>
                {[
                  ['Gross salaries', 'EGP 3.48M'],
                  ['Social insurance', 'EGP 0.21M'],
                  ['Income tax', 'EGP 0.15M'],
                  ['Pay date', 'Dec 25'],
                ].map(([k, v]) => (
                  <ListRow key={k} start={<span className="muted" style={{ fontSize: 13 }}>{k}</span>} end={<span className="strong">{v}</span>} />
                ))}
              </List>
              <Button primary block icon="check">
                Review &amp; approve payroll
              </Button>
            </div>
          </Card>
          <Card title="Headcount by department">
            <BarList items={departments.map(([label, n]) => ({ label, value: n, pct: (n / 86) * 100 }))} />
          </Card>
        </div>
      </div>

      <Card title="Leave requests" aside={<CardLink to="#">Open leave calendar</CardLink>}>
        <List>
          {leave.map((l) => (
            <ListRow key={l.name + l.detail} start={<Person initials={l.initials} name={l.name} sub={l.detail} />} end={<Badge tone={l.tone}>{l.status}</Badge>} />
          ))}
        </List>
      </Card>
    </>
  );
}
