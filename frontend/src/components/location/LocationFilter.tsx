import { useCallback } from 'react'
import { useProvinces, useDistricts, usePalikas, useWards } from '@/hooks/useLocationData'
import { useT, useLocale } from '@/i18n'

interface LocationFilterValue {
  province_id: number | null
  district_id: number | null
  palika_id: number | null
  ward_id: number | null
}

interface Props {
  value: LocationFilterValue
  onChange: (val: LocationFilterValue) => void
}

export default function LocationFilter({ value, onChange }: Props) {
  const t = useT()
  const { locale } = useLocale()
  const showNe = locale === 'ne'
  const displayName = (item: { name: string; nameNe?: string }) => showNe && item.nameNe ? item.nameNe : item.name
  const provinces = useProvinces()
  const districts = useDistricts(value.province_id)
  const palikas   = usePalikas(value.district_id)
  const wards     = useWards(value.palika_id)

  const handleProvince = useCallback((val: string) => {
    onChange({ province_id: val ? Number(val) : null, district_id: null, palika_id: null, ward_id: null })
  }, [onChange])

  const handleDistrict = useCallback((val: string) => {
    onChange({ province_id: value.province_id, district_id: val ? Number(val) : null, palika_id: null, ward_id: null })
  }, [onChange, value.province_id])

  const handlePalika = useCallback((val: string) => {
    onChange({ province_id: value.province_id, district_id: value.district_id, palika_id: val ? Number(val) : null, ward_id: null })
  }, [onChange, value.province_id, value.district_id])

  const handleWard = useCallback((val: string) => {
    onChange({ province_id: value.province_id, district_id: value.district_id, palika_id: value.palika_id, ward_id: val ? Number(val) : null })
  }, [onChange, value.province_id, value.district_id, value.palika_id])

  return (
    <div className="flex flex-wrap gap-2">
      <select
        value={value.province_id ?? ''}
        onChange={(e) => handleProvince(e.target.value)}
        className="min-w-[140px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
      >
        <option value="">{t('allProvinces')}</option>
        {provinces.map((p) => (
          <option key={p.id} value={p.id}>{displayName(p)}</option>
        ))}
      </select>

      <select
        value={value.district_id ?? ''}
        onChange={(e) => handleDistrict(e.target.value)}
        disabled={!value.province_id}
        className="min-w-[140px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      >
        <option value="">{t('allDistricts')}</option>
        {districts.map((d) => (
          <option key={d.id} value={d.id}>{displayName(d)}</option>
        ))}
      </select>

      <select
        value={value.palika_id ?? ''}
        onChange={(e) => handlePalika(e.target.value)}
        disabled={!value.district_id}
        className="min-w-[160px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      >
        <option value="">{t('allPalikas')}</option>
        {palikas.map((p) => (
          <option key={p.id} value={p.id}>{displayName(p)}</option>
        ))}
      </select>

      <select
        value={value.ward_id ?? ''}
        onChange={(e) => handleWard(e.target.value)}
        disabled={!value.palika_id}
        className="min-w-[120px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      >
        <option value="">{t('allWards')}</option>
        {wards.map((w) => (
          <option key={w.id} value={w.id}>{displayName(w)}</option>
        ))}
      </select>
    </div>
  )
}
