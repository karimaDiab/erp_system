import type { IconName } from '@/components/Icon';

export interface NavItem {
  label: string;
  path: string;
  icon: IconName;
  /** Short phase label shown on the dashboard module tiles. */
  phase: string;
  /** Permission needed to open it. */
  permission?: string;
  /** Wired to the database (otherwise it still shows sample data). */
  live?: boolean;
}

export interface NavGroup {
  label: string;
  /** Breadcrumb prefix for pages in this group. */
  crumb: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    label: 'Phase 1 · Core',
    crumb: 'Phase 1 · Core',
    items: [
      { label: 'Dashboard', path: '/', icon: 'dashboard', phase: 'Overview', live: true },
      { label: 'Finance', path: '/finance', icon: 'money', phase: 'Phase 1', permission: 'finance.view', live: true },
      { label: 'Human Resources', path: '/hr', icon: 'people', phase: 'Phase 1', permission: 'hr.view' },
      { label: 'Inventory', path: '/inventory', icon: 'box', phase: 'Phase 1', permission: 'inventory.view' },
    ],
  },
  {
    label: 'Phase 2 · Operations',
    crumb: 'Phase 2 · Operations',
    items: [
      { label: 'Sales', path: '/sales', icon: 'tag', phase: 'Phase 2', permission: 'sales.view' },
      { label: 'Procurement', path: '/procurement', icon: 'cart', phase: 'Phase 2', permission: 'procurement.view' },
      { label: 'Production', path: '/production', icon: 'gear', phase: 'Phase 2', permission: 'production.view' },
    ],
  },
  {
    label: 'Phase 3 · Integration',
    crumb: 'Phase 3 · Integration',
    items: [
      { label: 'CRM', path: '/crm', icon: 'heart', phase: 'Phase 3', permission: 'crm.view' },
      { label: 'Supply Chain', path: '/supply-chain', icon: 'truck', phase: 'Phase 3', permission: 'supply_chain.view' },
      { label: 'Projects', path: '/projects', icon: 'flag', phase: 'Phase 3', permission: 'projects.view' },
      { label: 'Approvals', path: '/approvals', icon: 'check', phase: 'Phase 3', permission: 'approvals.view' },
      { label: 'Integrations', path: '/integrations', icon: 'link', phase: 'Phase 3', permission: 'integrations.view' },
    ],
  },
  {
    label: 'Phase 4 · Insights',
    crumb: 'Phase 4 · Insights',
    items: [{ label: 'Analytics & BI', path: '/analytics', icon: 'chart', phase: 'Phase 4–5', permission: 'analytics.view' }],
  },
  {
    label: 'Phase 5 · Rollout',
    crumb: 'Phase 5 · Rollout',
    items: [{ label: 'Administration', path: '/admin', icon: 'gear', phase: 'Phase 4–5', permission: 'admin.manage' }],
  },
];

/** All modules except the dashboard itself. */
export const modules: NavItem[] = navGroups.flatMap((g) => g.items).filter((i) => i.path !== '/');

export function findNav(pathname: string): { group: NavGroup; item: NavItem } | undefined {
  const path = pathname.split('?')[0];
  let best: { group: NavGroup; item: NavItem } | undefined;
  for (const group of navGroups) {
    for (const item of group.items) {
      const hit = item.path === '/' ? path === '/' : path === item.path || path.startsWith(item.path + '/');
      if (hit && (!best || item.path.length > best.item.path.length)) best = { group, item };
    }
  }
  return best;
}
