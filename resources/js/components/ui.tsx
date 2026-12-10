import { Link } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { useI18n, useTx } from '@/lib/i18n';
import { Icon, type IconName } from './Icon';

export type Tone = 'green' | 'amber' | 'red' | 'purple' | 'neutral';

export const colors = {
  brand: '#3A306F',
  accent: '#8F7FD6',
  warn: '#C8641E',
  dark: '#211A45',
} as const;

/* ---------- Page header ---------- */

export interface Action {
  label: string;
  icon?: IconName;
  primary?: boolean;
  /** Link target; without it the button is a placeholder for a later phase. */
  href?: string;
  onClick?: () => void;
}

export function PageHeader({ title, subtitle, actions = [] }: { title: ReactNode; subtitle?: ReactNode; actions?: Action[] }) {
  const tx = useTx();
  return (
    <div className="page-head">
      <div>
        <h1>{tx(title)}</h1>
        {subtitle && <p>{tx(subtitle)}</p>}
      </div>
      {actions.length > 0 && (
        <div className="page-head__actions">
          {actions.map((a) =>
            a.href ? (
              <Link key={a.label} href={a.href} className={a.primary ? 'btn btn--primary' : 'btn'}>
                {a.icon && <Icon name={a.icon} size={16} />}
                {tx(a.label)}
              </Link>
            ) : (
              <Button key={a.label} icon={a.icon} primary={a.primary} onClick={a.onClick}>
                {a.label}
              </Button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

export function Button({
  children,
  icon,
  primary,
  block,
  onClick,
  type = 'button',
  disabled,
}: {
  children: ReactNode;
  icon?: IconName;
  primary?: boolean;
  block?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
}) {
  const tx = useTx();
  const cls = ['btn', primary && 'btn--primary', block && 'btn--block'].filter(Boolean).join(' ');
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled}>
      {icon && <Icon name={icon} size={16} />}
      {tx(children)}
    </button>
  );
}

export function SmallButton({ children, onClick, disabled }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) {
  const tx = useTx();
  return (
    <button type="button" className="btn btn--sm" onClick={onClick} disabled={disabled}>
      {tx(children)}
    </button>
  );
}

/* ---------- Tabs ---------- */

/** Section tabs. Plain strings switch locally; `{ label, href }` items navigate. */
export function Tabs({ tabs, label = 'Sections', active }: { tabs: (string | { label: string; href: string })[]; label?: string; active?: string }) {
  const { t } = useI18n();
  const first = typeof tabs[0] === 'string' ? tabs[0] : tabs[0].label;
  const [local, setLocal] = useState(first);
  const current = active ?? local;
  return (
    <nav className="tabs" aria-label={t(label)}>
      {tabs.map((tab) =>
        typeof tab === 'string' ? (
          <button key={tab} type="button" className="tabs__tab" aria-selected={tab === current} onClick={() => setLocal(tab)}>
            {t(tab)}
          </button>
        ) : (
          <Link key={tab.label} href={tab.href} className="tabs__tab" aria-current={tab.label === current ? 'page' : undefined} aria-selected={tab.label === current}>
            {t(tab.label)}
          </Link>
        ),
      )}
    </nav>
  );
}

/* ---------- KPI cards ---------- */

export interface Stat {
  label: string;
  value: string;
  delta: string;
  tone: Tone;
  icon: IconName;
}

export function StatCard({ label, value, delta, tone, icon }: Stat) {
  const { t } = useI18n();
  return (
    <div className="stat">
      <div className="stat__top">
        <span className="stat__label">{t(label)}</span>
        <span className="stat__icon">
          <Icon name={icon} />
        </span>
      </div>
      <div className="stat__value">{t(value)}</div>
      <div>
        <span className={`delta tone-${tone}`}>{t(delta)}</span>
      </div>
    </div>
  );
}

export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid--kpi">
      {stats.map((s) => (
        <StatCard key={s.label} {...s} />
      ))}
    </div>
  );
}

/* ---------- Card ---------- */

export function Card({ title, aside, children }: { title: ReactNode; aside?: ReactNode; children: ReactNode }) {
  const tx = useTx();
  return (
    <section className="card">
      <div className="card__head">
        <h2 className="card__title">{tx(title)}</h2>
        {typeof aside === 'string' ? <span className="card__meta">{tx(aside)}</span> : aside}
      </div>
      {children}
    </section>
  );
}

export function CardLink({ to, children }: { to: string; children: ReactNode }) {
  const tx = useTx();
  return to.startsWith('/') ? (
    <Link className="card__link" href={to}>
      {tx(children)}
    </Link>
  ) : (
    <a className="card__link" href={to}>
      {tx(children)}
    </a>
  );
}

/* ---------- Badge / avatar ---------- */

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  const tx = useTx();
  return <span className={`badge tone-${tone}`}>{tx(children)}</span>;
}

const avatarColors = [colors.brand, colors.accent, colors.warn];

export function Avatar({ initials, color }: { initials: string; color?: string }) {
  const bg = color ?? avatarColors[(initials.charCodeAt(0) + initials.charCodeAt(1)) % avatarColors.length];
  return (
    <span className="avatar" style={{ background: bg }}>
      {initials}
    </span>
  );
}

export function TwoLine({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  const tx = useTx();
  return (
    <div className="two-line">
      <span className="two-line__title">{tx(title)}</span>
      {sub && <span className="two-line__sub">{tx(sub)}</span>}
    </div>
  );
}

export function Person({ initials, name, sub }: { initials: string; name: string; sub?: string }) {
  return (
    <div className="hstack">
      <Avatar initials={initials} />
      <TwoLine title={name} sub={sub} />
    </div>
  );
}

/* ---------- Filter chips ---------- */

export function useChips<T extends string>(options: readonly T[]) {
  const [value, setValue] = useState<T>(options[0]);
  return [value, <Chips options={options} value={value} onChange={setValue} />] as const;
}

export function Chips<T extends string>({ options, value, onChange, labels }: { options: readonly T[]; value: T; onChange: (v: T) => void; labels?: Partial<Record<T, string>> }) {
  const { t } = useI18n();
  return (
    <div className="chips" role="group" aria-label={t('Filter')}>
      {options.map((o) => (
        <button key={o} type="button" className="chip" aria-pressed={o === value} onClick={() => onChange(o)}>
          {t(labels?.[o] ?? o)}
        </button>
      ))}
    </div>
  );
}

/* ---------- Table ---------- */

export interface Column<R> {
  header: string;
  render: (row: R) => ReactNode;
  /** 'right' is kept for older call sites; both mean "end" so it mirrors in Arabic. */
  align?: 'start' | 'end' | 'left' | 'right';
}

export function Table<R>({
  columns,
  rows,
  rowKey,
  empty = 'Nothing matches this filter.',
  footer,
}: {
  columns: Column<R>[];
  rows: R[];
  rowKey: (row: R) => string | number;
  empty?: string;
  footer?: ReactNode;
}) {
  const { t } = useI18n();
  const tx = useTx();
  const isEnd = (c: Column<R>) => c.align === 'right' || c.align === 'end';
  return (
    <div className="table-wrap">
      <table className="tb">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.header} className={isEnd(c) ? 'num' : undefined}>
                {t(c.header)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="tb__empty">
                {t(empty)}
              </td>
            </tr>
          )}
          {rows.map((r) => (
            <tr key={rowKey(r)}>
              {columns.map((c) => (
                <td key={c.header} className={isEnd(c) ? 'num' : undefined}>
                  {tx(c.render(r))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && <tfoot>{footer}</tfoot>}
      </table>
    </div>
  );
}

/* ---------- List rows ---------- */

export function List({ children }: { children: ReactNode }) {
  return <div className="list">{children}</div>;
}

export function ListRow({ start, end }: { start: ReactNode; end?: ReactNode }) {
  return (
    <div className="list__row">
      {start}
      {end !== undefined && <div className="list__end">{end}</div>}
    </div>
  );
}

/* ---------- Progress ---------- */

export function Track({ pct, color = colors.brand }: { pct: number; color?: string }) {
  return (
    <div className="track" role="presentation">
      <div className="track__fill" style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} />
    </div>
  );
}

export interface BarItem {
  label: ReactNode;
  value: ReactNode;
  pct: number;
  color?: string;
}

export function BarList({ items, color }: { items: BarItem[]; color?: string }) {
  const tx = useTx();
  return (
    <div className="bars">
      {items.map((b, i) => (
        <div className="bar-row" key={i}>
          <div className="bar-row__head">
            <span className="bar-row__label">{tx(b.label)}</span>
            <span className="bar-row__value">{tx(b.value)}</span>
          </div>
          <Track pct={b.pct} color={b.color ?? color} />
        </div>
      ))}
    </div>
  );
}

/* ---------- Grouped bar chart ---------- */

export interface Series {
  name: string;
  color: string;
  /** Values as a percentage of the chart height (0–100). */
  values: number[];
}

export function BarChart({ labels, series, height = 200, ariaLabel }: { labels: string[]; series: Series[]; height?: number; ariaLabel: string }) {
  const { t, dir } = useI18n();
  // Time runs right-to-left in Arabic, like the text.
  const order = dir === 'rtl' ? labels.map((_, i) => labels.length - 1 - i) : labels.map((_, i) => i);
  const W = 640;
  const plotH = height - 24;
  const groupW = W / labels.length;
  const barW = 14;
  const gap = 4;
  const groupBars = series.length * barW + (series.length - 1) * gap;
  return (
    <div className="chart">
      <div className="legend">
        {series.map((s) => (
          <span className="legend__item" key={s.name}>
            <span className="legend__swatch" style={{ background: s.color }} />
            {t(s.name)}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${height}`} width="100%" role="img" aria-label={t(ariaLabel)} style={{ display: 'block' }}>
        {[0, 1, 2, 3].map((i) => {
          const y = plotH - (plotH / 3) * i;
          return <line key={i} x1={0} x2={W} y1={y} y2={y} stroke="#E7E4F0" strokeWidth={1} />;
        })}
        {order.map((li, gi) => {
          const label = labels[li];
          const cx = groupW * gi + groupW / 2;
          const x0 = cx - groupBars / 2;
          return (
            <g key={label}>
              {series.map((s, si) => {
                const h = (plotH * Math.max(0, Math.min(100, s.values[li] ?? 0))) / 100;
                return <rect key={s.name} x={x0 + si * (barW + gap)} y={plotH - h} width={barW} height={h} rx={3} fill={s.color} />;
              })}
              <text x={cx} y={height - 6} textAnchor="middle" fontSize={11} fill="#625E78" fontFamily="inherit">
                {t(label)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ---------- Stepper ---------- */

export interface Step {
  title: string;
  sub: string;
  state: 'done' | 'current' | 'todo';
}

export function Steps({ steps }: { steps: Step[] }) {
  const { t } = useI18n();
  return (
    <div className="steps">
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <div className="step" key={s.title}>
            <div className="step__rail">
              <span className={`step__dot${s.state === 'done' ? ' step__dot--done' : s.state === 'current' ? ' step__dot--current' : ''}`}>
                {s.state === 'done' ? <Icon name="tick" size={14} strokeWidth={2.4} /> : i + 1}
              </span>
              {!last && <div className={`step__line${s.state === 'done' ? ' step__line--done' : ''}`} />}
            </div>
            <div className="step__body">
              <TwoLine title={t(s.title)} sub={t(s.sub)} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Status, pagination, forms ---------- */

const statusTone: Record<string, Tone> = {
  draft: 'neutral', sent: 'purple', approved: 'purple', paid: 'green', overdue: 'red', void: 'neutral',
};
const statusLabel: Record<string, string> = {
  draft: 'Draft', sent: 'Sent', approved: 'Approved', paid: 'Paid', overdue: 'Overdue', void: 'Void',
};

export function StatusBadge({ status, daysOverdue }: { status: string; daysOverdue?: number }) {
  const { t } = useI18n();
  const label = status === 'overdue' && daysOverdue ? t('Overdue :daysd', { days: daysOverdue }) : t(statusLabel[status] ?? status);
  return <span className={`badge tone-${statusTone[status] ?? 'neutral'}`}>{label}</span>;
}

export function Pagination({ page }: { page: { current_page: number; last_page: number; total: number; from: number | null; to: number | null; prev_page_url: string | null; next_page_url: string | null } }) {
  const { t } = useI18n();
  if (page.last_page <= 1) return null;
  return (
    <div className="pager">
      <span className="muted">{t(':from–:to of :total', { from: page.from ?? 0, to: page.to ?? 0, total: page.total })}</span>
      <div className="hstack">
        {page.prev_page_url ? <Link className="btn btn--sm" href={page.prev_page_url} preserveScroll>{t('Previous')}</Link> : <span className="btn btn--sm" aria-disabled="true">{t('Previous')}</span>}
        {page.next_page_url ? <Link className="btn btn--sm" href={page.next_page_url} preserveScroll>{t('Next')}</Link> : <span className="btn btn--sm" aria-disabled="true">{t('Next')}</span>}
      </div>
    </div>
  );
}

export function Field({ label, error, children, hint }: { label: string; error?: string; children: ReactNode; hint?: string }) {
  const { t } = useI18n();
  return (
    <label className="field">
      <span className="field__label">{t(label)}</span>
      {children}
      {hint && !error && <span className="field__hint">{t(hint)}</span>}
      {error && <span className="field__error" role="alert">{t(error)}</span>}
    </label>
  );
}

export function SampleDataNote() {
  const { t } = useI18n();
  return (
    <div className="note" role="note">
      <Icon name="clock" size={16} />
      {t('Sample data: this module is wired to the database in a later phase.')}
    </div>
  );
}
