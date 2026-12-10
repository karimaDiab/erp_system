import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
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
}

export function PageHeader({ title, subtitle, actions = [] }: { title: string; subtitle: string; actions?: Action[] }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {actions.length > 0 && (
        <div className="page-head__actions">
          {actions.map((a) => (
            <Button key={a.label} icon={a.icon} primary={a.primary}>
              {a.label}
            </Button>
          ))}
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
}: {
  children: ReactNode;
  icon?: IconName;
  primary?: boolean;
  block?: boolean;
  onClick?: () => void;
}) {
  const cls = ['btn', primary && 'btn--primary', block && 'btn--block'].filter(Boolean).join(' ');
  return (
    <button type="button" className={cls} onClick={onClick}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  );
}

export function SmallButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" className="btn btn--sm" onClick={onClick}>
      {children}
    </button>
  );
}

/* ---------- Tabs ---------- */

export function Tabs({ tabs, label = 'Sections' }: { tabs: string[]; label?: string }) {
  const [active, setActive] = useState(tabs[0]);
  return (
    <nav className="tabs" aria-label={label} role="tablist">
      {tabs.map((t) => (
        <button key={t} type="button" role="tab" className="tabs__tab" aria-selected={t === active} onClick={() => setActive(t)}>
          {t}
        </button>
      ))}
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
  return (
    <div className="stat">
      <div className="stat__top">
        <span className="stat__label">{label}</span>
        <span className="stat__icon">
          <Icon name={icon} />
        </span>
      </div>
      <div className="stat__value">{value}</div>
      <div>
        <span className={`delta tone-${tone}`}>{delta}</span>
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

export function Card({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="card">
      <div className="card__head">
        <h2 className="card__title">{title}</h2>
        {typeof aside === 'string' ? <span className="card__meta">{aside}</span> : aside}
      </div>
      {children}
    </section>
  );
}

export function CardLink({ to, children }: { to: string; children: ReactNode }) {
  return to.startsWith('/') ? (
    <Link className="card__link" to={to}>
      {children}
    </Link>
  ) : (
    <a className="card__link" href={to}>
      {children}
    </a>
  );
}

/* ---------- Badge / avatar ---------- */

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`badge tone-${tone}`}>{children}</span>;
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
  return (
    <div className="two-line">
      <span className="two-line__title">{title}</span>
      {sub && <span className="two-line__sub">{sub}</span>}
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
  const chips = (
    <div className="chips" role="group" aria-label="Filter">
      {options.map((o) => (
        <button key={o} type="button" className="chip" aria-pressed={o === value} onClick={() => setValue(o)}>
          {o}
        </button>
      ))}
    </div>
  );
  return [value, chips] as const;
}

/* ---------- Table ---------- */

export interface Column<R> {
  header: string;
  render: (row: R) => ReactNode;
  align?: 'left' | 'right';
}

export function Table<R>({ columns, rows, rowKey }: { columns: Column<R>[]; rows: R[]; rowKey: (row: R) => string }) {
  return (
    <div className="table-wrap">
      <table className="tb">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.header} className={c.align === 'right' ? 'num' : undefined}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="tb__empty">
                Nothing matches this filter.
              </td>
            </tr>
          )}
          {rows.map((r) => (
            <tr key={rowKey(r)}>
              {columns.map((c) => (
                <td key={c.header} className={c.align === 'right' ? 'num' : undefined}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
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
  return (
    <div className="bars">
      {items.map((b, i) => (
        <div className="bar-row" key={i}>
          <div className="bar-row__head">
            <span className="bar-row__label">{b.label}</span>
            <span className="bar-row__value">{b.value}</span>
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
            {s.name}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${height}`} width="100%" role="img" aria-label={ariaLabel} style={{ display: 'block' }}>
        {[0, 1, 2, 3].map((i) => {
          const y = plotH - (plotH / 3) * i;
          return <line key={i} x1={0} x2={W} y1={y} y2={y} stroke="#E7E4F0" strokeWidth={1} />;
        })}
        {labels.map((label, gi) => {
          const cx = groupW * gi + groupW / 2;
          const x0 = cx - groupBars / 2;
          return (
            <g key={label}>
              {series.map((s, si) => {
                const h = (plotH * (s.values[gi] ?? 0)) / 100;
                return <rect key={s.name} x={x0 + si * (barW + gap)} y={plotH - h} width={barW} height={h} rx={3} fill={s.color} />;
              })}
              <text x={cx} y={height - 6} textAnchor="middle" fontSize={11} fill="#625E78" fontFamily="Inter,sans-serif">
                {label}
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
              <TwoLine title={s.title} sub={s.sub} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
