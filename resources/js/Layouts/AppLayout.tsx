import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { SampleDataNote } from '@/components/ui';
import { findNav, navGroups } from '@/data/navigation';
import { useCan } from '@/lib/auth';
import { useI18n, type Lang } from '@/lib/i18n';

const ROLLOUT_PCT = 74;

export function switchLanguage(locale: Lang) {
  router.post('/locale', { locale }, { preserveScroll: true, preserveState: false });
}

export function LanguageToggle({ className = 'lang' }: { className?: string }) {
  const { lang, t } = useI18n();
  return (
    <div className={className} role="group" aria-label={t('Language')}>
      <button type="button" aria-pressed={lang === 'en'} lang="en" onClick={() => lang !== 'en' && switchLanguage('en')}>
        EN
      </button>
      <button type="button" aria-pressed={lang === 'ar'} lang="ar" onClick={() => lang !== 'ar' && switchLanguage('ar')}>
        عربي
      </button>
    </div>
  );
}

function Sidebar() {
  const { url, props } = usePage();
  const { t } = useI18n();
  const can = useCan();
  const user = props.auth.user;
  const path = url.split('?')[0];

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand__mark">E</span>
        <div className="two-line">
          <span className="brand__name">{t('ERP Suite')}</span>
          <span className="brand__sub">{t('All 5 phases')}</span>
        </div>
      </div>

      <nav className="nav" aria-label={t('Main')}>
        {navGroups.map((group) => {
          const items = group.items.filter((i) => can(i.permission));
          if (items.length === 0) return null;
          return (
            <div className="nav__group" key={group.label}>
              <span className="nav__label">{t(group.label)}</span>
              {items.map((item) => {
                const active = item.path === '/' ? path === '/' : path === item.path || path.startsWith(item.path + '/');
                return (
                  <Link key={item.path} href={item.path} className={`nav__link${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}>
                    <Icon name={item.icon} />
                    {t(item.label)}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__rollout">
          <span>{t('Overall rollout')}</span>
          <strong>{ROLLOUT_PCT}%</strong>
        </div>
        <div className="sidebar__track">
          <div className="sidebar__fill" style={{ width: `${ROLLOUT_PCT}%` }} />
        </div>
        {user && (
          <div className="sidebar__user">
            <span className="avatar" style={{ background: '#8F7FD6' }}>
              {user.initials}
            </span>
            <div className="two-line">
              <span className="sidebar__user-name">{user.name}</span>
              <span className="sidebar__user-role">{t(user.roles[0] ?? user.job_title ?? '')}</span>
            </div>
          </div>
        )}
        <Link href="/sign-out" method="post" as="button" className="sidebar__signout">
          {t('Sign out')}
        </Link>
      </div>
    </aside>
  );
}

function Topbar() {
  const { url } = usePage();
  const { t, lang } = useI18n();
  const match = findNav(url);
  const isDashboard = url.split('?')[0] === '/';
  const crumb = isDashboard ? 'Overview' : (match?.group.crumb ?? 'Overview');
  const current = match?.item.label ?? 'Dashboard';
  const monthLabel = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { month: 'short', year: 'numeric' }).format(new Date());

  return (
    <header className="topbar">
      <div className="crumbs">
        {t(crumb)}
        <span className="crumbs__sep">/</span>
        <span className="crumbs__current">{t(current)}</span>
      </div>
      <div className="topbar__actions">
        <label className="search">
          <Icon name="search" size={16} />
          <span className="sr-only">{t('Search')}</span>
          <input placeholder={t('Search orders, staff, items…')} />
        </label>
        <button type="button" className="date-btn" aria-label={t('Date range')}>
          <Icon name="calendar" size={16} />
          {monthLabel}
        </button>
        <LanguageToggle className="lang lang--compact" />
        <button type="button" className="icon-btn" aria-label={t('Notifications')}>
          <Icon name="bell" />
          <span className="icon-btn__dot" />
        </button>
      </div>
    </header>
  );
}

function Flash() {
  const { flash } = usePage().props;
  const [hidden, setHidden] = useState<string | null>(null);
  const message = flash.error ?? flash.success;
  useEffect(() => setHidden(null), [message]);
  if (!message || hidden === message) return null;
  return (
    <div className={`flash ${flash.error ? 'flash--error' : 'flash--success'}`} role="status">
      <span>{message}</span>
      <button type="button" className="flash__close" aria-label="×" onClick={() => setHidden(message)}>
        ×
      </button>
    </div>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { url } = usePage();
  const match = findNav(url);
  return (
    <div className="shell">
      <Sidebar />
      <div className="content">
        <Topbar />
        <main className="page">
          <Flash />
          {match && !match.item.live && <SampleDataNote />}
          {children}
        </main>
      </div>
    </div>
  );
}
