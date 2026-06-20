/**
 * Location data hooks — backed by static Nepal data (no API/DB required).
 * Drop-in replacement for the previous API-based version.
 */
import {
  PROVINCES, DISTRICTS, PALIKAS, WARDS,
  getDistrictsByProvince, getPalikasByDistrict, getWardsByPalika,
  type Province, type District, type Palika, type Ward,
} from '@/data/nepalLocations'

// Re-export types so existing imports keep working
export type ProvinceOption = Province
export type DistrictOption = District
export type PalikaOption   = Palika
export type WardOption     = Ward

export function useProvinces(): ProvinceOption[] {
  return PROVINCES
}

export function useDistricts(provinceId: number | null): DistrictOption[] {
  if (!provinceId) return []
  return getDistrictsByProvince(provinceId)
}

export function usePalikas(districtId: number | null): PalikaOption[] {
  if (!districtId) return []
  return getPalikasByDistrict(districtId)
}

export function useWards(palikaId: number | null): WardOption[] {
  if (!palikaId) return []
  return getWardsByPalika(palikaId)
}
