import { formatDateToBS } from '@/lib/nepali';
import { useLocale } from '@/i18n';

interface NepaliDateDisplayProps {
  date: string;
  format?: 'full' | 'short';
  className?: string;
}

export function NepaliDateDisplay({ date, format = 'full', className = '' }: NepaliDateDisplayProps) {
  const { locale } = useLocale();

  if (!date) return <span className={className}>—</span>;

  const bsDate = formatDateToBS(date, locale);

  if (format === 'short') {
    const adDate = new Date(date).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
    return (
      <span className={className} title={`${adDate} (BS: ${bsDate})`}>
        {locale === 'ne' ? bsDate : adDate}
      </span>
    );
  }

  const adDate = new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <span className={className}>
      {locale === 'ne' ? bsDate : adDate}
    </span>
  );
}
