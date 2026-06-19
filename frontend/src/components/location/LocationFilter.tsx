import { useState, useEffect, useCallback } from 'react'
import { fetchProvinces, fetchDistricts, fetchPalikas, fetchWards } from '@/modules/locations/services/locationService'
import type { Province, District, Palika, Ward } from '@/types/location'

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
  const [provinces, setProvinces] = useState<Province[]>([])
  const [districts, setDistricts] = useState<District[]>([])
  const [palikas, setPalikas] = useState<Palika[]>([])
  const [wards, setWards] = useState<Ward[]>([])

  useEffect(() => { fetchProvinces().then(setProvinces) }, [])

  useEffect(() => {
    if (value.province_id) {
      fetchDistricts(value.province_id).then(setDistricts)
    } else {
      setTimeout(() => setDistricts([]))
    }
  }, [value.province_id])

  useEffect(() => {
    if (value.district_id) {
      fetchPalikas(value.district_id).then(setPalikas)
    } else {
      setTimeout(() => setPalikas([]))
    }
  }, [value.district_id])

  useEffect(() => {
    if (value.palika_id) {
      fetchWards(value.palika_id).then(setWards)
    } else {
      setTimeout(() => setWards([]))
    }
  }, [value.palika_id])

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
        <option value="">All Provinces</option>
        {provinces.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>

      <select
        value={value.district_id ?? ''}
        onChange={(e) => handleDistrict(e.target.value)}
        disabled={!value.province_id}
        className="min-w-[140px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      >
        <option value="">All Districts</option>
        {districts.map((d) => (
          <option key={d.id} value={d.id}>{d.name}</option>
        ))}
      </select>

      <select
        value={value.palika_id ?? ''}
        onChange={(e) => handlePalika(e.target.value)}
        disabled={!value.district_id}
        className="min-w-[160px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      >
        <option value="">All Palikas</option>
        {palikas.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>

      <select
        value={value.ward_id ?? ''}
        onChange={(e) => handleWard(e.target.value)}
        disabled={!value.palika_id}
        className="min-w-[120px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      >
        <option value="">All Wards</option>
        {wards.map((w) => (
          <option key={w.id} value={w.id}>{w.name}</option>
        ))}
      </select>
    </div>
  )
}
