import { useI18n } from '@/lib/i18n';

export interface Line {
  item_id?: number | '';
  account_id?: number | '';
  description: string;
  quantity: string;
  unit_price: string;
  tax_rate: string;
}

export const emptyLine = (): Line => ({ description: '', quantity: '1', unit_price: '', tax_rate: '14' });

export function lineTotals(lines: Line[]) {
  let subtotal = 0;
  let tax = 0;
  for (const l of lines) {
    const base = Math.round((Number(l.quantity) || 0) * (Number(l.unit_price) || 0) * 100);
    subtotal += base;
    tax += Math.round((base * (Number(l.tax_rate) || 0)) / 100);
  }
  return { subtotal: subtotal / 100, tax: tax / 100, total: (subtotal + tax) / 100 };
}

interface Option {
  id: number;
  label: string;
  price?: number;
}

/** Editable line table shared by invoices (pick an item) and bills (pick an expense account). */
export function LineItems({
  lines,
  onChange,
  pick,
  options,
  errors,
}: {
  lines: Line[];
  onChange: (lines: Line[]) => void;
  pick: 'item_id' | 'account_id';
  options: Option[];
  errors: Record<string, string | undefined>;
}) {
  const { t, money } = useI18n();
  const set = (i: number, patch: Partial<Line>) => onChange(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const totals = lineTotals(lines);

  return (
    <div className="table-wrap">
      <table className="tb tb--form">
        <thead>
          <tr>
            <th>{t(pick === 'item_id' ? 'Item' : 'Expense account')}</th>
            <th>{t('Description')}</th>
            <th className="num">{t('Qty')}</th>
            <th className="num">{t('Unit price')}</th>
            <th className="num">{t('VAT %')}</th>
            <th className="num">{t('Amount')}</th>
            <th aria-label={t('Remove')} />
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => {
            const err = (f: string) => errors[`lines.${i}.${f}`];
            return (
              <tr key={i}>
                <td>
                  <select
                    value={l[pick] ?? ''}
                    aria-label={t(pick === 'item_id' ? 'Item' : 'Expense account')}
                    aria-invalid={!!err(pick)}
                    onChange={(e) => {
                      const id = e.target.value ? Number(e.target.value) : '';
                      const opt = options.find((o) => o.id === id);
                      set(i, {
                        [pick]: id,
                        ...(opt && !l.description ? { description: opt.label.replace(/^\S+ · /, '') } : {}),
                        ...(opt?.price !== undefined && !l.unit_price ? { unit_price: String(opt.price) } : {}),
                      });
                    }}
                  >
                    <option value="">{t(pick === 'item_id' ? 'Free text' : 'Choose…')}</option>
                    {options.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input value={l.description} aria-label={t('Description')} aria-invalid={!!err('description')} onChange={(e) => set(i, { description: e.target.value })} />
                </td>
                <td className="num">
                  <input inputMode="decimal" dir="ltr" value={l.quantity} aria-label={t('Qty')} aria-invalid={!!err('quantity')} onChange={(e) => set(i, { quantity: e.target.value })} />
                </td>
                <td className="num">
                  <input inputMode="decimal" dir="ltr" value={l.unit_price} aria-label={t('Unit price')} aria-invalid={!!err('unit_price')} onChange={(e) => set(i, { unit_price: e.target.value })} />
                </td>
                <td className="num">
                  <input inputMode="decimal" dir="ltr" value={l.tax_rate} aria-label={t('VAT %')} aria-invalid={!!err('tax_rate')} onChange={(e) => set(i, { tax_rate: e.target.value })} style={{ width: 64 }} />
                </td>
                <td className="num strong">{money((Number(l.quantity) || 0) * (Number(l.unit_price) || 0), { decimals: true })}</td>
                <td>
                  <button type="button" className="btn btn--sm" disabled={lines.length === 1} onClick={() => onChange(lines.filter((_, j) => j !== i))} aria-label={t('Remove line :n', { n: i + 1 })}>
                    ×
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={7}>
              <button type="button" className="btn btn--sm" onClick={() => onChange([...lines, emptyLine()])}>
                + {t('Add line')}
              </button>
            </td>
          </tr>
          <tr>
            <td colSpan={5} className="num muted">{t('Subtotal')}</td>
            <td className="num">{money(totals.subtotal, { decimals: true })}</td>
            <td />
          </tr>
          <tr>
            <td colSpan={5} className="num muted">{t('VAT')}</td>
            <td className="num">{money(totals.tax, { decimals: true })}</td>
            <td />
          </tr>
          <tr>
            <td colSpan={5} className="num strong">{t('Total')}</td>
            <td className="num strong">{money(totals.total, { decimals: true })}</td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
