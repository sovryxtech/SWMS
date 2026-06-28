import { useLocale } from '@/i18n';

export function LanguageToggle() {
  const { locale, setLocale } = useLocale();
  const isNepali = locale === 'ne';

  const toggle = () => setLocale(isNepali ? 'en' : 'ne');

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isNepali ? 'Switch to English' : 'नेपालीमा स्विच गर्नुहोस्'}
      title={isNepali ? 'Switch to English' : 'Switch to Nepali'}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:border-slate-300 select-none"
    >
      {/* Flag emoji as locale indicator */}
      <span aria-hidden="true" className="text-sm leading-none">
        {isNepali ? '🇬🇧' : '🇳🇵'}
      </span>
      <span
        style={
          isNepali
            ? {}
            : { fontFamily: "'Noto Sans Devanagari', 'Segoe UI', system-ui, sans-serif" }
        }
      >
        {isNepali ? 'English' : 'नेपाली'}
      </span>
    </button>
  );
}
