import { toNepaliNumber, formatNepaliCurrency } from '@/lib/nepali';
import { useLocale } from '@/i18n';

interface NepaliNumberDisplayProps {
  value: number | string | null | undefined;
  /** If true, formats as currency (Rs. / रू) */
  currency?: boolean;
  /** Decimal places (default: 0 for integers, 2 for currency) */
  decimals?: number;
  className?: string;
}

export function NepaliNumberDisplay({
  value,
  currency = false,
  decimals,
  className = '',
}: NepaliNumberDisplayProps) {
  const { locale } = useLocale();

  if (value == null || value === '') {
    return <span className={className}>—</span>;
  }

  const num = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(num)) {
    return <span className={className}>{value}</span>;
  }

  const nepaliFont: React.CSSProperties = {
    fontFamily: "'Noto Sans Devanagari', 'Segoe UI', system-ui, sans-serif",
    fontFeatureSettings: "'tnum'",
  };

  if (currency) {
    const formatted = formatNepaliCurrency(num, locale);
    return (
      <span
        className={className}
        style={locale === 'ne' ? nepaliFont : { fontVariantNumeric: 'tabular-nums' }}
      >
        {formatted}
      </span>
    );
  }

  const dp = decimals ?? 0;

  if (locale === 'ne') {
    const formatted = num.toFixed(dp);
    return (
      <span className={className} style={nepaliFont}>
        {toNepaliNumber(formatted)}
      </span>
    );
  }

  return (
    <span className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {num.toLocaleString('en-US', {
        minimumFractionDigits: dp,
        maximumFractionDigits: dp,
      })}
    </span>
  );
}
