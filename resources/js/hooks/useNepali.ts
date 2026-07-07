/**
 * useNepali — convenience hook for locale-aware number/date formatting.
 *
 * Usage:
 *   const { num, currency, date } = useNepali();
 *   num(1234)           → "१,२३४"  (ne) | "1,234"  (en)
 *   currency(5000)      → "रू ५,०००" (ne) | "Rs. 5,000" (en)
 *   date('2024-01-15')  → "२०८० पौष १", etc.
 */
import { useCallback } from 'react';
import { useLocale } from '@/i18n';
import {
  toNepaliNumber,
  formatDateToBS,
  formatNepaliCurrency,
  adToBs,
} from '@/lib/nepali';

export function useNepali() {
  const { locale } = useLocale();
  const isNe = locale === 'ne';

  /** Format a plain number */
  const num = useCallback(
    (value: number | string | null | undefined, decimals = 0): string => {
      if (value == null) return '—';
      const n = typeof value === 'string' ? parseFloat(value) : value;
      if (isNaN(n)) return String(value);
      if (isNe) {
        return toNepaliNumber(n.toFixed(decimals));
      }
      return n.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    },
    [isNe],
  );

  /** Format a currency value */
  const currency = useCallback(
    (value: number | null | undefined): string => {
      if (value == null) return '—';
      return formatNepaliCurrency(value, locale);
    },
    [locale],
  );

  /** Format a date string (ISO) to BS or AD depending on locale */
  const date = useCallback(
    (dateStr: string | null | undefined, format: 'full' | 'short' = 'full'): string => {
      if (!dateStr) return '—';
      if (format === 'short') {
        try {
          const d = new Date(dateStr);
          if (isNaN(d.getTime())) return dateStr;
          if (isNe) {
            const bs = adToBs(d.getFullYear(), d.getMonth() + 1, d.getDate());
            if (!bs) return dateStr;
            return `${toNepaliNumber(bs.year)}-${toNepaliNumber(String(bs.month).padStart(2, '0'))}-${toNepaliNumber(String(bs.day).padStart(2, '0'))}`;
          }
          return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
        } catch {
          return dateStr;
        }
      }
      return formatDateToBS(dateStr, locale);
    },
    [isNe, locale],
  );

  return { num, currency, date, isNe, locale };
}
