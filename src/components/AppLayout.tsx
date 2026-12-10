import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { findNav, navGroups } from '@/data/navigation';
import { Icon } from './Icon';

const ROLLOUT_PCT = 74;

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand__mark">E</span>
        <div className="two-line">
          <span className="brand__name">ERP Suite</span>
          <span className="brand__sub">All 5 phases</span>
        </div>
      </div>

      <nav className="nav" aria-label="Main">
        {navGroups.map((group) => (
          <div className="nav__group" key={group.label}>
            <span className="nav__label">{group.label}</span>
            {group.items.map((item) => (
              <NavLink key={item.path} to={item.path} end className="nav__link">
                <Icon name={item.icon} />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__rollout">
          <span>Overall rollout</span>
          <strong>{ROLLOUT_PCT}%</strong>
        </div>
        <div className="sidebar__track">
          <div className="sidebar__fill" style={{ width: `${ROLLOUT_PCT}%` }} />
        </div>
        <div className="sidebar__user">
          <span className="avatar" style={{ background: '#8F7FD6' }}>
            MH
          </span>
          <div className="two-line">
            <span className="sidebar__user-name">Mona Hassan</span>
            <span className="sidebar__user-role">Finance manager</span>
          </div>
        </div>
        <Link to="/sign-in" className="sidebar__signout">
          Sign out
        </Link>
      </div>
    </aside>
  );
}

function Topbar() {
  const { pathname } = useLocation();
  const match = findNav(pathname);
  const isDashboard = pathname === '/';
  const crumb = isDashboard ? 'Overview' : match?.group.crumb ?? 'Overview';
  const current = match?.item.label ?? 'Dashboard';

  return (
    <header className="topbar">
      <div className="crumbs">
        {crumb}
        <span className="crumbs__sep">/</span>
        <span className="crumbs__current">{current}</span>
      </div>
      <div className="topbar__actions">
        <label className="search">
          <Icon name="search" size={16} />
          <span className="sr-only">Search</span>
          <input placeholder="Search orders, staff, items…" />
        </label>
        <button type="button" className="date-btn" aria-label="Date range">
          <Icon name="calendar" size={16} />
          Nov 2026
        </button>
        <button type="button" className="icon-btn" aria-label="Notifications">
          <Icon name="bell" />
          <span className="icon-btn__dot" />
        </button>
      </div>
    </header>
  );
}

export function AppLayout() {
  return (
    <div className="shell">
      <Sidebar />
      <div className="content">
        <Topbar />
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
