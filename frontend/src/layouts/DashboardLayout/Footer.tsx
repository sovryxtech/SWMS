import { useT } from '@/i18n'

export function Footer() {
  const t = useT()
  return (
    <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800">
      <div className="px-5 md:px-6 lg:px-7 max-w-full">
        <p className="text-sm text-center">
          © {new Date().getFullYear()} Sovryxtech Company. {t('allRightsReserved')}
        </p>
      </div>
    </footer>
  )
}
