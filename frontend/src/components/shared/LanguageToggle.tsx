import { useLocale } from '@/i18n';
import { Globe } from 'lucide-react';

export function LanguageToggle() {
  const { locale, setLocale } = useLocale();

  const toggle = () => {
    console.log('[Toggle] current locale:', locale, '→', locale === 'en' ? 'ne' : 'en');
    setLocale(locale === 'en' ? 'ne' : 'en');
  };

  return (
    <button
      type="button"
      onClick={toggle}
      data-locale={locale}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:border-slate-300"
      title={`Current: ${locale}`}
    >
      <Globe className="h-3.5 w-3.5" />
      <span>{locale === 'en' ? 'नेपाली' : 'English'}</span>
    </button>
  );
}
