import { useState, useEffect } from 'react'
import api from '@/services/api'
import { endpoints } from '@/services/endpoints'

export interface ProvinceOption  { id: number; name: string; code: string }
export interface DistrictOption  { id: number; province_id: number; name: string; code: string }
export interface PalikaOption    { id: number; district_id: number; name: string; type: string }
export interface WardOption      { id: number; palika_id: number; ward_number: number; name: string }

// Simple in-memory cache so we don't re-fetch on every render
const cache: {
  provinces?: ProvinceOption[]
  districts: Record<number, DistrictOption[]>
  palikas: Record<number, PalikaOption[]>
  wards: Record<number, WardOption[]>
} = { districts: {}, palikas: {}, wards: {} }

async function fetchProvinces(): Promise<ProvinceOption[]> {
  if (cache.provinces) return cache.provinces
  const res = await api.get(endpoints.locations.provinces)
  const data: ProvinceOption[] = res.data?.data ?? res.data ?? []
  cache.provinces = data
  return data
}

async function fetchDistricts(provinceId: number): Promise<DistrictOption[]> {
  if (cache.districts[provinceId]) return cache.districts[provinceId]
  const res = await api.get(endpoints.locations.districts, { params: { province_id: provinceId } })
  const data: DistrictOption[] = res.data?.data ?? res.data ?? []
  cache.districts[provinceId] = data
  return data
}

async function fetchPalikas(districtId: number): Promise<PalikaOption[]> {
  if (cache.palikas[districtId]) return cache.palikas[districtId]
  const res = await api.get(endpoints.locations.palikas, { params: { district_id: districtId } })
  const data: PalikaOption[] = res.data?.data ?? res.data ?? []
  cache.palikas[districtId] = data
  return data
}

async function fetchWards(palikaId: number): Promise<WardOption[]> {
  if (cache.wards[palikaId]) return cache.wards[palikaId]
  const res = await api.get(endpoints.locations.wards, { params: { palika_id: palikaId } })
  const data: WardOption[] = res.data?.data ?? res.data ?? []
  cache.wards[palikaId] = data
  return data
}

export function useProvinces() {
  const [provinces, setProvinces] = useState<ProvinceOption[]>(cache.provinces ?? [])
  useEffect(() => {
    fetchProvinces().then(setProvinces).catch(() => {})
  }, [])
  return provinces
}

export function useDistricts(provinceId: number | null) {
  const [districts, setDistricts] = useState<DistrictOption[]>(
    provinceId ? (cache.districts[provinceId] ?? []) : []
  )
  useEffect(() => {
    if (!provinceId) { setDistricts([]); return }
    fetchDistricts(provinceId).then(setDistricts).catch(() => {})
  }, [provinceId])
  return districts
}

export function usePalikas(districtId: number | null) {
  const [palikas, setPalikas] = useState<PalikaOption[]>(
    districtId ? (cache.palikas[districtId] ?? []) : []
  )
  useEffect(() => {
    if (!districtId) { setPalikas([]); return }
    fetchPalikas(districtId).then(setPalikas).catch(() => {})
  }, [districtId])
  return palikas
}

export function useWards(palikaId: number | null) {
  const [wards, setWards] = useState<WardOption[]>(
    palikaId ? (cache.wards[palikaId] ?? []) : []
  )
  useEffect(() => {
    if (!palikaId) { setWards([]); return }
    fetchWards(palikaId).then(setWards).catch(() => {})
  }, [palikaId])
  return wards
}
