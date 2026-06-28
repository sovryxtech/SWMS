import { toNepaliNumber } from '@/lib/nepali';
import { useLocale } from '@/i18n';

interface NepaliNumberDisplayProps {
  value: number | string | null | undefined;
  className?: string;
}

export function NepaliNumberDisplay({ value, className = '' }: NepaliNumberDisplayProps) {
  const { locale } = useLocale();

  if (value == null) return <span className={className}>—</span>;

  const num = typeof value === 'string' ? parseFloat(value) : value;

  if (locale === 'ne') {
    return <span className={className} style={{ fontFeatureSettings: "'tnum'" }}>{toNepaliNumber(num)}</span>;
  }

  return <span className={className}>{num.toLocaleString('en-US')}</span>;
}
