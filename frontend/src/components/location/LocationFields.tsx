import { useCallback } from 'react'
import { useProvinces, useDistricts, usePalikas, useWards } from '@/hooks/useLocationData'
import { useT, useLocale } from '@/i18n'

interface Props {
  provinceId: number | null
  districtId: number | null
  palikaId: number | null
  wardId: number | null
  areaName?: string | null
  onChange: (vals: {
    province_id: number | null
    district_id: number | null
    palika_id: number | null
    ward_id: number | null
    area_name?: string | null
  }) => void
  showArea?: boolean
  provinceLabel?: string
  districtLabel?: string
  palikaLabel?: string
  wardLabel?: string
  areaLabel?: string
}

export default function LocationFields({
  provinceId, districtId, palikaId, wardId, areaName,
  onChange, showArea,
  provinceLabel, districtLabel,
  palikaLabel, wardLabel, areaLabel,
}: Props) {
  const t = useT()
  const { locale } = useLocale()
  const showNe = locale === 'ne'
  const displayName = (item: { name: string; nameNe?: string }) => showNe && item.nameNe ? item.nameNe : item.name
  const resProvinceLabel = provinceLabel ?? t('province')
  const resDistrictLabel = districtLabel ?? t('district')
  const resPalikaLabel = palikaLabel ?? t('palika')
  const resWardLabel = wardLabel ?? t('ward')
  const resAreaLabel = areaLabel ?? t('areaTole')
  const provinces = useProvinces()
  const districts = useDistricts(provinceId)
  const palikas   = usePalikas(districtId)
  const wards     = useWards(palikaId)

  const handleProvince = useCallback((val: string) => {
    const id = val ? Number(val) : null
    onChange({ province_id: id, district_id: null, palika_id: null, ward_id: null, area_name: null })
  }, [onChange])

  const handleDistrict = useCallback((val: string) => {
    const id = val ? Number(val) : null
    onChange({ province_id: provinceId, district_id: id, palika_id: null, ward_id: null, area_name: areaName ?? null })
  }, [onChange, provinceId, areaName])

  const handlePalika = useCallback((val: string) => {
    onChange({ province_id: provinceId, district_id: districtId, palika_id: val ? Number(val) : null, ward_id: null, area_name: areaName ?? null })
  }, [onChange, provinceId, districtId, areaName])

  const handleWard = useCallback((val: string) => {
    onChange({ province_id: provinceId, district_id: districtId, palika_id: palikaId, ward_id: val ? Number(val) : null, area_name: areaName ?? null })
  }, [onChange, provinceId, districtId, palikaId, areaName])

  const handleAreaChange = useCallback((val: string) => {
    onChange({ province_id: provinceId, district_id: districtId, palika_id: palikaId, ward_id: wardId, area_name: val || null })
  }, [onChange, provinceId, districtId, palikaId, wardId])

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">{resProvinceLabel}</label>
        <select
          value={provinceId ?? ''}
          onChange={(e) => handleProvince(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
        >
          <option value="">{t('select')} {resProvinceLabel}</option>
          {provinces.map((p) => (
            <option key={p.id} value={p.id}>{displayName(p)}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">{resDistrictLabel}</label>
        <select
          value={districtId ?? ''}
          onChange={(e) => handleDistrict(e.target.value)}
          disabled={!provinceId}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          <option value="">{t('select')} {resDistrictLabel}</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>{displayName(d)}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">{resPalikaLabel}</label>
        <select
          value={palikaId ?? ''}
          onChange={(e) => handlePalika(e.target.value)}
          disabled={!districtId}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          <option value="">{t('select')} {resPalikaLabel}</option>
          {palikas.map((p) => (
            <option key={p.id} value={p.id}>{displayName(p)}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">{resWardLabel}</label>
        <select
          value={wardId ?? ''}
          onChange={(e) => handleWard(e.target.value)}
          disabled={!palikaId}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          <option value="">{t('select')} {resWardLabel}</option>
          {wards.map((w) => (
            <option key={w.id} value={w.ward_number}>{displayName(w)}</option>
          ))}
        </select>
      </div>

      {showArea && (
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">{resAreaLabel}</label>
          <input
            type="text"
            value={areaName ?? ''}
            onChange={(e) => handleAreaChange(e.target.value)}
            placeholder={t('enterAreaTole')}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
      )}
    </div>
  )
}
