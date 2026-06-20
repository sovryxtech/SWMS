import type { Province, District, Palika, Ward } from '@/types/location'
import rawData from '@/data/nepal_locations.json'

const data = rawData as Record<string, Record<string, Record<string, string[]>>>

function parseType(name: string): Palika['type'] {
  const lower = name.toLowerCase().trim()
  if (lower.includes('metropolitan') && !lower.includes('sub')) return 'metropolitan'
  if (lower.includes('sub')) return 'sub_metropolitan'
  if (lower.includes('municipality')) return 'municipality'
  return 'rural_municipality'
}

let provinceId = 0
let districtId = 0
let palikaId = 0
let wardId = 0

const provinces: Province[] = []
const districts: District[] = []
const palikas: Palika[] = []
const wards: Ward[] = []

for (const [provinceName, districtsData] of Object.entries(data)) {
  provinceId++
  provinces.push({ id: provinceId, name: provinceName, code: `P${provinceId}` })

  for (const [districtName, palikasData] of Object.entries(districtsData)) {
    districtId++
    districts.push({ id: districtId, province_id: provinceId, name: districtName, code: `D${String(districtId).padStart(2, '0')}` })

    for (const [palikaName, wardNumbers] of Object.entries(palikasData)) {
      palikaId++
      palikas.push({ id: palikaId, district_id: districtId, name: palikaName.trim(), type: parseType(palikaName), code: null })

      for (const wn of wardNumbers) {
        wardId++
        wards.push({ id: wardId, palika_id: palikaId, ward_number: Number(wn), name: `Ward No. ${wn}` })
      }
    }
  }
}

export function getProvinces(): Province[] {
  return provinces
}

export function getDistricts(provinceId: number): District[] {
  return districts.filter((d) => d.province_id === provinceId)
}

export function getPalikas(districtId: number): Palika[] {
  return palikas.filter((p) => p.district_id === districtId)
}

export function getWards(palikaId: number): Ward[] {
  return wards.filter((w) => w.palika_id === palikaId)
}

export function getProvinceName(id: number | null): string {
  return provinces.find((p) => p.id === id)?.name ?? ''
}

export function getDistrictName(id: number | null): string {
  return districts.find((d) => d.id === id)?.name ?? ''
}

export function getPalikaName(id: number | null): string {
  return palikas.find((p) => p.id === id)?.name ?? ''
}
