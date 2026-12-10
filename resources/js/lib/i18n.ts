import { usePage } from '@inertiajs/react';
import { useCallback, useEffect, useMemo } from 'react';

export type Lang = 'en' | 'ar';

/**
 * UI text is written in English in the code; `t` looks it up in lang/ar.json
 * (sent by the server) and falls back to the English text.
 */
export function useI18n() {
  const { locale, translations } = usePage().props;
  const lang: Lang = locale === 'ar' ? 'ar' : 'en';

  // The server sets lang/dir on the first page load; keep them in step after in-app visits.
  useEffect(() => {
    const root = document.documentElement;
    if (root.lang !== lang) root.lang = lang;
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (root.dir !== dir) root.dir = dir;
  }, [lang]);

  const t = useCallback(
    (text: string, replace?: Record<string, string | number>) => {
      let out = translations[text] ?? (lang === 'ar' ? arabicFallback(text) : text);
      if (replace) {
        for (const [k, v] of Object.entries(replace)) out = out.replaceAll(`:${k}`, String(v));
      }
      return out;
    },
    [translations, lang],
  );

  const fmt = useMemo(() => makeFormatters(lang), [lang]);

  return { lang, dir: lang === 'ar' ? ('rtl' as const) : ('ltr' as const), t, ...fmt };
}

/** Translate plain strings, leave elements alone. */
export function useTx() {
  const { t } = useI18n();
  return useCallback(<T,>(v: T): T | string => (typeof v === 'string' ? t(v) : v), [t]);
}

function makeFormatters(lang: Lang) {
  // Latin digits in both languages keep figures easy to compare across reports.
  const tag = lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
  const num = new Intl.NumberFormat(tag, { maximumFractionDigits: 2 });
  const cents = new Intl.NumberFormat(tag, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const whole = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 });
  const currency = lang === 'ar' ? 'ج.م' : 'EGP';

  return {
    /** EGP 248,000 / 248,000 ج.م */
    money(value: number, opts: { decimals?: boolean } = {}) {
      const n = (opts.decimals ? cents : whole).format(value);
      return lang === 'ar' ? `${n} ${currency}` : `${currency} ${n}`;
    },
    /** EGP 3.42M */
    moneyShort(value: number) {
      const abs = Math.abs(value);
      const [div, suffix] = abs >= 1e6 ? [1e6, lang === 'ar' ? ' مليون' : 'M'] : abs >= 1e3 ? [1e3, lang === 'ar' ? ' ألف' : 'K'] : [1, ''];
      const n = new Intl.NumberFormat(tag, { maximumFractionDigits: div === 1 ? 0 : 2 }).format(value / div);
      return lang === 'ar' ? `${n}${suffix} ${currency}` : `${currency} ${n}${suffix}`;
    },
    number(value: number) {
      return num.format(value);
    },
    date(iso: string) {
      return new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')));
    },
    shortDate(iso: string) {
      return new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'short' }).format(new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')));
    },
    /** '2026-11' → 'Nov' */
    month(ym: string) {
      return new Intl.DateTimeFormat(tag, { month: 'short' }).format(new Date(`${ym}-01T00:00:00`));
    },
    time(iso: string) {
      return new Intl.DateTimeFormat(tag, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
    },
  };
}

const AR_MONTHS: Record<string, string> = {
  Jan: 'يناير', Feb: 'فبراير', Mar: 'مارس', Apr: 'أبريل', May: 'مايو', Jun: 'يونيو',
  Jul: 'يوليو', Aug: 'أغسطس', Sep: 'سبتمبر', Oct: 'أكتوبر', Nov: 'نوفمبر', Dec: 'ديسمبر',
};

/** For sample figures not in the dictionary: currency and month names. */
function arabicFallback(text: string) {
  return text
    .replace(/EGP ([\d.,]+)\s?([MkK]?)/g, (_, n: string, unit: string) => `${n}${unit === 'M' ? ' مليون' : unit ? ' ألف' : ''} ج.م`)
    .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m) => AR_MONTHS[m]);
}
