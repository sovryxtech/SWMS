import { useContext } from 'react';
import { I18nContext } from './context';

export function useLocale() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useLocale must be used within an I18nProvider');
  }
  return ctx;
}

export function useT() {
  const { t } = useLocale();
  return t;
}
