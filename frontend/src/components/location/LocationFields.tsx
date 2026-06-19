import { useState, useEffect, useCallback } from 'react'
import { fetchProvinces, fetchDistricts, fetchPalikas, fetchWards } from '@/modules/locations/services/locationService'
import type { Province, District, Palika, Ward } from '@/types/location'

interface Props {
  provinceId: number | null
  districtId: number | null
  palikaId: number | null
  wardId: number | null
  areaName?: string | null
  onChange: (vals: { province_id: number | null; district_id: number | null; palika_id: number | null; ward_id: number | null; area_name?: string | null }) => void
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
  provinceLabel = 'Province', districtLabel = 'District',
  palikaLabel = 'Palika', wardLabel = 'Ward No.', areaLabel = 'Area / Tole',
}: Props) {
  const [provinces, setProvinces] = useState<Province[]>([])
  const [districts, setDistricts] = useState<District[]>([])
  const [palikas, setPalikas] = useState<Palika[]>([])
  const [wards, setWards] = useState<Ward[]>([])

  useEffect(() => { fetchProvinces().then(setProvinces) }, [])

  useEffect(() => {
    if (provinceId) {
      fetchDistricts(provinceId).then(setDistricts)
    } else {
      setTimeout(() => setDistricts([]))
    }
  }, [provinceId])

  useEffect(() => {
    if (districtId) {
      fetchPalikas(districtId).then(setPalikas)
    } else {
      setTimeout(() => setPalikas([]))
    }
  }, [districtId])

  useEffect(() => {
    if (palikaId) {
      fetchWards(palikaId).then(setWards)
    } else {
      setTimeout(() => setWards([]))
    }
  }, [palikaId])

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

  const selectedWard = wards.find((w) => w.id === wardId)

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">{provinceLabel}</label>
        <select
          value={provinceId ?? ''}
          onChange={(e) => handleProvince(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
        >
          <option value="">Select {provinceLabel}</option>
          {provinces.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">{districtLabel}</label>
        <select
          value={districtId ?? ''}
          onChange={(e) => handleDistrict(e.target.value)}
          disabled={!provinceId}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          <option value="">Select {districtLabel}</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">{palikaLabel}</label>
        <select
          value={palikaId ?? ''}
          onChange={(e) => handlePalika(e.target.value)}
          disabled={!districtId}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          <option value="">Select {palikaLabel}</option>
          {palikas.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">{wardLabel}</label>
        <select
          value={wardId ?? ''}
          onChange={(e) => handleWard(e.target.value)}
          disabled={!palikaId}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          <option value="">Select {wardLabel}</option>
          {wards.map((w) => (
            <option key={w.id} value={w.id}>{w.name}</option>
          ))}
        </select>
        {selectedWard && (
          <p className="mt-1 text-xs text-slate-400">{selectedWard.ward_number}{getOrdinalSuffix(selectedWard.ward_number)} ward of selected palika</p>
        )}
      </div>

      {showArea && (
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">{areaLabel}</label>
          <input
            type="text"
            value={areaName ?? ''}
            onChange={(e) => handleAreaChange(e.target.value)}
            placeholder={`Enter ${areaLabel.toLowerCase()}`}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
      )}
    </div>
  )
}

function getOrdinalSuffix(n: number): string {
  if (n >= 11 && n <= 13) return 'th'
  const s = n % 10
  if (s === 1) return 'st'
  if (s === 2) return 'nd'
  if (s === 3) return 'rd'
  return 'th'
}
