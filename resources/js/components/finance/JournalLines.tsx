import { useI18n } from '@/lib/i18n';

export interface JournalLine {
  account: string;
  debit: number;
  credit: number;
}

export function JournalLines({ lines }: { lines: JournalLine[] }) {
  const { t, money } = useI18n();
  return (
    <div className="table-wrap">
      <table className="tb tb--compact">
        <thead>
          <tr>
            <th>{t('Account')}</th>
            <th className="num">{t('Debit')}</th>
            <th className="num">{t('Credit')}</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i}>
              <td>{t(l.account.replace(/^\d+ · /, '')) === l.account.replace(/^\d+ · /, '') ? l.account : `${l.account.split(' · ')[0]} · ${t(l.account.replace(/^\d+ · /, ''))}`}</td>
              <td className="num">{l.debit ? money(l.debit, { decimals: true }) : ''}</td>
              <td className="num">{l.credit ? money(l.credit, { decimals: true }) : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
