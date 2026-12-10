import { Avatar, Badge, BarList, Card, List, ListRow, PageHeader, Person, StatGrid, Tabs, TwoLine, useChips, type Stat, type Tone } from '@/components/ui';

const stats: Stat[] = [
  { label: 'Pipeline value', value: 'EGP 42.6M', delta: '+18% vs Q3', tone: 'green', icon: 'chart' },
  { label: 'Open deals', value: '87', delta: '10 shown on board', tone: 'purple', icon: 'heart' },
  { label: 'Win rate', value: '38%', delta: '+4 pts vs Q3', tone: 'green', icon: 'check' },
  { label: 'Average sales cycle', value: '34 days', delta: '−5 days vs Q3', tone: 'green', icon: 'clock' },
];

const ME = 'DS';

interface Deal {
  account: string;
  what: string;
  value: string;
  owner: string;
  closingThisMonth?: boolean;
  note?: { text: string; tone: Tone };
}

const stages: { name: string; total: string; deals: Deal[] }[] = [
  {
    name: 'New lead',
    total: 'EGP 6.1M',
    deals: [
      { account: 'Cairo Festival City', what: 'Mall fit-out tiles', value: 'EGP 2.4M', owner: 'RM' },
      { account: 'Ain Sokhna Port', what: 'Precast curbs', value: 'EGP 1.9M', owner: 'OY' },
      { account: 'New Giza Clinic', what: 'Finishing package', value: 'EGP 1.8M', owner: 'DS' },
    ],
  },
  {
    name: 'Qualified',
    total: 'EGP 9.8M',
    deals: [
      { account: 'Madinaty Phase 4', what: 'Interlock pavers', value: 'EGP 4.6M', owner: 'HA', note: { text: 'Site visit Dec 12', tone: 'purple' } },
      { account: 'Mountain View', what: 'Rebar & cement', value: 'EGP 5.2M', owner: 'DS' },
    ],
  },
  {
    name: 'Proposal sent',
    total: 'EGP 14.3M',
    deals: [
      { account: 'Red Sea Resorts', what: 'Hotel expansion', value: 'EGP 8.1M', owner: 'HA', note: { text: 'Quote QT-2290', tone: 'neutral' } },
      { account: 'Pharaoh Pharma', what: 'Warehouse floor', value: 'EGP 3.4M', owner: 'DS', closingThisMonth: true },
      { account: 'Nile Hotels', what: 'Renovation', value: 'EGP 2.8M', owner: 'OY' },
    ],
  },
  {
    name: 'Negotiation',
    total: 'EGP 12.4M',
    deals: [
      { account: 'New Capital Tower', what: 'Steel package', value: 'EGP 9.6M', owner: 'RM', closingThisMonth: true, note: { text: 'Closing this week', tone: 'green' } },
      { account: 'Delta Retail', what: '12 new branches', value: 'EGP 2.8M', owner: 'OY', closingThisMonth: true, note: { text: 'Price objection', tone: 'amber' } },
    ],
  },
];

const activity = [
  { initials: 'RM', title: 'Call with New Capital Tower', sub: 'Agreed delivery schedule', time: '11:20' },
  { initials: 'OY', title: 'Email to Delta Retail', sub: 'Sent revised discount', time: '10:05' },
  { initials: 'HA', title: 'Meeting · Red Sea Resorts', sub: 'Site walkthrough, Hurghada', time: 'Yesterday' },
  { initials: 'DS', title: 'Note on Mountain View', sub: 'Decision maker changed', time: 'Yesterday' },
];

const followUps: { account: string; task: string; when: string; tone: Tone }[] = [
  { account: 'Madinaty Phase 4', task: 'Site visit with engineer', when: 'Dec 12', tone: 'purple' },
  { account: 'Pharaoh Pharma', task: 'Send revised proposal', when: 'Today', tone: 'amber' },
  { account: 'Ain Sokhna Port', task: 'First call', when: 'Overdue', tone: 'red' },
];

export default function CRM() {
  const [filter, chips] = useChips(['All owners', 'Mine', 'Closing this month'] as const);
  const visible = (d: Deal) => (filter === 'Mine' ? d.owner === ME : filter === 'Closing this month' ? !!d.closingThisMonth : true);

  return (
    <>
      <PageHeader
        title="Customer relationships"
        subtitle="Leads, deals and follow-ups. Won deals turn into sales orders automatically."
        actions={[
          { label: 'Import leads', icon: 'upload' },
          { label: 'New deal', icon: 'plus', primary: true },
        ]}
      />
      <Tabs tabs={['Deals', 'Leads', 'Accounts', 'Contacts', 'Activities', 'Campaigns']} />
      <StatGrid stats={stats} />

      <Card title="Deals pipeline" aside={chips}>
        <div className="board">
          {stages.map((s) => {
            const deals = s.deals.filter(visible);
            return (
              <div className="board__col" key={s.name}>
                <div className="board__head">
                  <span className="board__title">
                    {s.name} <span className="muted">· {deals.length}</span>
                  </span>
                  <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                    {s.total}
                  </span>
                </div>
                {deals.map((d) => (
                  <article className="board__card" key={d.account}>
                    <TwoLine title={d.account} sub={d.what} />
                    {d.note && (
                      <div>
                        <Badge tone={d.note.tone}>{d.note.text}</Badge>
                      </div>
                    )}
                    <div className="bar-row__head">
                      <span className="strong" style={{ fontSize: 14 }}>
                        {d.value}
                      </span>
                      <Avatar initials={d.owner} />
                    </div>
                  </article>
                ))}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid grid--320">
        <Card title="Recent activity">
          <List>
            {activity.map((a) => (
              <ListRow key={a.title} start={<Person initials={a.initials} name={a.title} sub={a.sub} />} end={<span className="muted" style={{ fontSize: 13 }}>{a.time}</span>} />
            ))}
          </List>
        </Card>
        <Card title="Leads by source" aside="This quarter">
          <BarList
            items={[
              { label: 'Referrals', value: '31%', pct: 100 },
              { label: 'Website', value: '24%', pct: 77 },
              { label: 'Exhibitions', value: '18%', pct: 58 },
              { label: 'Cold outreach', value: '14%', pct: 45 },
              { label: 'Social media', value: '13%', pct: 42 },
            ]}
          />
        </Card>
        <Card title="Follow-ups due" aside={<Badge tone="amber">3</Badge>}>
          <List>
            {followUps.map((f) => (
              <ListRow key={f.account} start={<TwoLine title={f.account} sub={f.task} />} end={<Badge tone={f.tone}>{f.when}</Badge>} />
            ))}
          </List>
        </Card>
      </div>
    </>
  );
}
