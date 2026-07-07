import api from '@/api/client'
import type { Province, District, Palika, Ward } from '@/types/location'

const endpoints = {
  provinces: '/locations/provinces',
  districts: '/locations/districts',
  palikas: '/locations/palikas',
  wards: '/locations/wards',
}

export async function fetchProvinces(): Promise<Province[]> {
  const res = await api.get(endpoints.provinces)
  return res.data?.data ?? []
}

export async function fetchDistricts(provinceId: number | null): Promise<District[]> {
  const params = provinceId ? { province_id: provinceId } : {}
  const res = await api.get(endpoints.districts, { params })
  return res.data?.data ?? []
}

export async function fetchPalikas(districtId: number | null): Promise<Palika[]> {
  const params = districtId ? { district_id: districtId } : {}
  const res = await api.get(endpoints.palikas, { params })
  return res.data?.data ?? []
}

export async function fetchWards(palikaId: number | null): Promise<Ward[]> {
  const params = palikaId ? { palika_id: palikaId } : {}
  const res = await api.get(endpoints.wards, { params })
  return res.data?.data ?? []
}
