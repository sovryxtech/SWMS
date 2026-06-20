/**
 * Location data hooks — backed by static Nepal data (no API/DB required).
 * Uses the complete nepal_locations.json data.
 */
import {
  getProvinces, getDistricts, getPalikas, getWards,
  type Province, type District, type Palika, type Ward,
} from '@/helpers/locationData'

export type ProvinceOption = Province
export type DistrictOption = District
export type PalikaOption   = Palika
export type WardOption     = Ward

export function useProvinces(): ProvinceOption[] {
  return getProvinces()
}

export function useDistricts(provinceId: number | null): DistrictOption[] {
  if (!provinceId) return []
  return getDistricts(provinceId)
}

export function usePalikas(districtId: number | null): PalikaOption[] {
  if (!districtId) return []
  return getPalikas(districtId)
}

export function useWards(palikaId: number | null): WardOption[] {
  if (!palikaId) return []
  return getWards(palikaId)
}
