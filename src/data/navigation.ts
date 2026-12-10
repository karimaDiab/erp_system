import type { IconName } from '@/components/Icon';

export interface NavItem {
  label: string;
  path: string;
  icon: IconName;
  /** Short phase label shown on the dashboard module tiles. */
  phase: string;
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
      { label: 'Dashboard', path: '/', icon: 'dashboard', phase: 'Overview' },
      { label: 'Finance', path: '/finance', icon: 'money', phase: 'Phase 1' },
      { label: 'Human Resources', path: '/hr', icon: 'people', phase: 'Phase 1' },
      { label: 'Inventory', path: '/inventory', icon: 'box', phase: 'Phase 1' },
    ],
  },
  {
    label: 'Phase 2 · Operations',
    crumb: 'Phase 2 · Operations',
    items: [
      { label: 'Sales', path: '/sales', icon: 'tag', phase: 'Phase 2' },
      { label: 'Procurement', path: '/procurement', icon: 'cart', phase: 'Phase 2' },
      { label: 'Production', path: '/production', icon: 'gear', phase: 'Phase 2' },
    ],
  },
  {
    label: 'Phase 3 · Integration',
    crumb: 'Phase 3 · Integration',
    items: [
      { label: 'CRM', path: '/crm', icon: 'heart', phase: 'Phase 3' },
      { label: 'Supply Chain', path: '/supply-chain', icon: 'truck', phase: 'Phase 3' },
      { label: 'Projects', path: '/projects', icon: 'flag', phase: 'Phase 3' },
      { label: 'Approvals', path: '/approvals', icon: 'check', phase: 'Phase 3' },
      { label: 'Integrations', path: '/integrations', icon: 'link', phase: 'Phase 3' },
    ],
  },
  {
    label: 'Phase 4 · Insights',
    crumb: 'Phase 4 · Insights',
    items: [{ label: 'Analytics & BI', path: '/analytics', icon: 'chart', phase: 'Phase 4–5' }],
  },
  {
    label: 'Phase 5 · Rollout',
    crumb: 'Phase 5 · Rollout',
    items: [{ label: 'Administration', path: '/admin', icon: 'gear', phase: 'Phase 4–5' }],
  },
];

/** All modules except the dashboard itself. */
export const modules: NavItem[] = navGroups.flatMap((g) => g.items).filter((i) => i.path !== '/');

export function findNav(pathname: string): { group: NavGroup; item: NavItem } | undefined {
  for (const group of navGroups) {
    const item = group.items.find((i) => i.path === pathname);
    if (item) return { group, item };
  }
  return undefined;
}
