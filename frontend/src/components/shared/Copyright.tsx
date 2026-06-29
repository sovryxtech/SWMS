import { useT } from '@/i18n'

export function Copyright() {
  const t = useT()
  return (
    <div className="mt-8 border-t border-slate-200 pt-6">
      <p className="text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Sovryxtech Company. {t('allRightsReserved')}
      </p>
    </div>
  )
}
