import { formatDateToBS, adToBs, toNepaliNumber } from '@/lib/nepali';
import { useLocale } from '@/i18n';

interface NepaliDateDisplayProps {
  date: string | null | undefined;
  /** 'full'  → "२०८१ बैशाख १२, बिहिबार"
   *  'short' → "२०८१-०१-१२"
   *  'ad'    → always show AD regardless of locale
   */
  format?: 'full' | 'short' | 'ad';
  className?: string;
  /** When true, shows both BS and AD below each other */
  dual?: boolean;
}

function formatAD(dateStr: string, short = false): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    if (short) return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

function formatBSShort(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const bs = adToBs(d.getFullYear(), d.getMonth() + 1, d.getDate());
    if (!bs) return dateStr;
    return `${toNepaliNumber(bs.year)}-${toNepaliNumber(String(bs.month).padStart(2, '0'))}-${toNepaliNumber(String(bs.day).padStart(2, '0'))}`;
  } catch {
    return dateStr;
  }
}

export function NepaliDateDisplay({
  date,
  format = 'full',
  className = '',
  dual = false,
}: NepaliDateDisplayProps) {
  const { locale } = useLocale();

  if (!date) {
    return <span className={className} aria-label="No date">—</span>;
  }

  const nepaliFont: React.CSSProperties = {
    fontFamily: "'Noto Sans Devanagari', 'Segoe UI', system-ui, sans-serif",
  };

  if (format === 'ad') {
    return <span className={className}>{formatAD(date)}</span>;
  }

  const bsFull = formatDateToBS(date, locale);
  const bsShort = formatBSShort(date);
  const adFull = formatAD(date);
  const adShort = formatAD(date, true);

  const mainDisplay = locale === 'ne'
    ? (format === 'short' ? bsShort : bsFull)
    : (format === 'short' ? adShort : adFull);

  const subDisplay = locale === 'ne' ? adShort : bsShort;

  if (dual) {
    return (
      <span className={`flex flex-col ${className}`}>
        <span
          style={locale === 'ne' ? nepaliFont : {}}
          title={`BS: ${bsFull} | AD: ${adFull}`}
        >
          {mainDisplay}
        </span>
        <span
          className="text-[10px] text-slate-400"
          style={locale !== 'ne' ? nepaliFont : {}}
        >
          {subDisplay}
        </span>
      </span>
    );
  }

  return (
    <span
      className={className}
      style={locale === 'ne' ? nepaliFont : {}}
      title={locale === 'ne' ? `AD: ${adFull}` : `BS: ${bsFull}`}
    >
      {mainDisplay}
    </span>
  );
}
