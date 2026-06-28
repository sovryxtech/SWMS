import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import en from './translations/en';
import ne from './translations/ne';
import type { TranslationKeys } from './translations/en';

type Locale = 'en' | 'ne';

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKeys, replacements?: Record<string, string | number>) => string;
  isRtl: boolean;
}

const translations: Record<Locale, Record<TranslationKeys, string>> = { en, ne };

const STORAGE_KEY = 'swms_locale';

function getInitialLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'ne') return stored;
  } catch { /* ignore */ }
  return 'en';
}

export const I18nContext = createContext<I18nContextValue>({
  locale: 'en',
  setLocale: () => {},
  t: (key) => key,
  isRtl: false,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  const setLocale = useCallback((newLocale: Locale) => {
    console.log('[I18nProvider] setLocale called with:', newLocale);
    setLocaleState(newLocale);
    try {
      localStorage.setItem(STORAGE_KEY, newLocale);
      console.log('[I18nProvider] localStorage set to:', newLocale);
    } catch (e) { console.warn('[I18nProvider] localStorage failed:', e); }
    document.documentElement.lang = newLocale === 'ne' ? 'ne' : 'en';
    console.log('[I18nProvider] html lang set to:', document.documentElement.lang);
  }, []);

  const t = useCallback(
    (key: TranslationKeys, replacements?: Record<string, string | number>) => {
      const translation = translations[locale]?.[key] ?? translations.en[key] ?? key;
      if (!replacements) return translation;
      return translation.replace(/{(\w+)}/g, (_, k) =>
        replacements[k]?.toString() ?? `{${k}}`
      );
    },
    [locale],
  );

  useEffect(() => {
    document.documentElement.lang = locale === 'ne' ? 'ne' : 'en';
  }, [locale]);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, isRtl: false }}>
      {children}
    </I18nContext.Provider>
  );
}
