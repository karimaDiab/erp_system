import { Badge, Button, Card, List, ListRow, PageHeader, Person, StatGrid, Steps, Table, Tabs, TwoLine, useChips, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Waiting for me', value: '7', delta: '2 over EGP 1M', tone: 'amber', icon: 'bell' },
  { label: 'Average approval time', value: '5.2 hours', delta: '−1.4h vs Oct', tone: 'green', icon: 'clock' },
  { label: 'Approved this month', value: '184', delta: '6 rejected', tone: 'purple', icon: 'check' },
  { label: 'Compliance checks', value: '98%', delta: '1 item to review', tone: 'green', icon: 'shield' },
];

type Area = 'Purchases' | 'Sales' | 'HR' | 'Inventory';

const queue: { title: string; sub: string; initials: string; who: string; dept: string; amount: string; stage: string; tone: Tone; area: Area }[] = [
  { title: 'Purchase order PO-3318', sub: 'Nile Steel Co.', initials: 'AK', who: 'Ahmed Kamal', dept: 'Finance', amount: 'EGP 1,536,000', stage: 'Step 2 of 3', tone: 'amber', area: 'Purchases' },
  { title: 'Customer discount 12%', sub: 'Delta Retail · SO-5530', initials: 'OY', who: 'Omar Youssef', dept: 'Sales', amount: 'EGP 34,000', stage: 'Step 1 of 2', tone: 'purple', area: 'Sales' },
  { title: 'Stock write-off ADJ-0091', sub: '42 units · Suez store', initials: 'YM', who: 'Youssef Magdy', dept: 'Warehouse', amount: 'EGP 12,640', stage: 'Step 1 of 2', tone: 'purple', area: 'Inventory' },
  { title: 'Annual leave · 6 days', sub: 'Dec 20–27', initials: 'SR', who: 'Sara Raouf', dept: 'HR', amount: '—', stage: 'Step 1 of 1', tone: 'purple', area: 'HR' },
  { title: 'New supplier: Delta Plastics', sub: 'Vendor onboarding', initials: 'NF', who: 'Nour Fathy', dept: 'Operations', amount: '—', stage: 'Step 3 of 3', tone: 'amber', area: 'Purchases' },
];

const compliance: { title: string; sub: string; status: string; tone: Tone }[] = [
  { title: 'ETA e-invoicing', sub: '1,284 of 1,284 accepted', status: 'Passed', tone: 'green' },
  { title: 'VAT return · November', sub: 'Due Dec 31', status: 'Ready', tone: 'purple' },
  { title: 'Social insurance filing', sub: '248 employees', status: 'Passed', tone: 'green' },
  { title: 'Segregation of duties', sub: '2 users with conflicting roles', status: 'Review', tone: 'amber' },
  { title: 'Audit trail', sub: 'All changes logged', status: 'Passed', tone: 'green' },
];

export default function Approvals() {
  const [filter, chips] = useChips(['All', 'Purchases', 'Sales', 'HR', 'Inventory'] as const);
  const rows = filter === 'All' ? queue : queue.filter((q) => q.area === filter);

  return (
    <>
      <PageHeader
        title="Approvals & compliance"
        subtitle="Every request that needs a sign-off, routed by amount and department, with a full audit trail."
        actions={[
          { label: 'Approval rules', icon: 'list' },
          { label: 'Bulk approve', icon: 'check', primary: true },
        ]}
      />
      <Tabs tabs={['Waiting for me', 'Sent by me', 'All requests', 'Approval rules', 'Compliance']} />
      <StatGrid stats={stats} />

      <div className="grid grid--main">
        <Card title="Approval queue" aside={chips}>
          <Table
            rows={rows}
            rowKey={(r) => r.title}
            columns={[
              { header: 'Request', render: (r) => <TwoLine title={r.title} sub={r.sub} /> },
              { header: 'Requested by', render: (r) => <Person initials={r.initials} name={r.who} sub={r.dept} /> },
              { header: 'Amount', align: 'right', render: (r) => r.amount },
              { header: 'Stage', render: (r) => <Badge tone={r.tone}>{r.stage}</Badge> },
            ]}
          />
        </Card>
        <div className="stack">
          <Card title="Approval steps · PO-3318">
            <Steps
              steps={[
                { title: 'Requested', sub: 'Ahmed Kamal · Dec 9, 09:12', state: 'done' },
                { title: 'Department head', sub: 'Approved by Tarek Nabil · 10:30', state: 'done' },
                { title: 'Finance manager', sub: 'Waiting for you · over EGP 1M', state: 'current' },
                { title: 'CFO sign-off', sub: 'Only above EGP 2M', state: 'todo' },
              ]}
            />
            <div className="hstack" style={{ marginTop: 4 }}>
              <div style={{ flex: 1 }}>
                <Button primary block>
                  Approve
                </Button>
              </div>
              <div style={{ flex: 1 }}>
                <Button block>Reject</Button>
              </div>
            </div>
          </Card>
          <Card title="Compliance checks">
            <List>
              {compliance.map((c) => (
                <ListRow key={c.title} start={<TwoLine title={c.title} sub={c.sub} />} end={<Badge tone={c.tone}>{c.status}</Badge>} />
              ))}
            </List>
          </Card>
        </div>
      </div>
    </>
  );
}
