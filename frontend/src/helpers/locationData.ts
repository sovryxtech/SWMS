import type { Province, District, Palika, Ward } from '@/types/location'
export type { Province, District, Palika, Ward }
import rawData from '@/data/nepal_locations.json'
import { provinceNeNames, districtNeNames } from './locationNeNames'
import { palikaNeNames } from './palikaNeNames'

const data = rawData as Record<string, Record<string, Record<string, string[]>>>

const palikaTypeNe: Record<Palika['type'], string> = {
  municipality: 'नगरपालिका',
  rural_municipality: 'गाउँपालिका',
  sub_metropolitan: 'उप-महानगरपालिका',
  metropolitan: 'महानगरपालिका',
}

const suffixPatterns = [
  / rural municipality$/i,
  / sub-metropolitan city$/i,
  / sub-metropolitian city$/i,
  / metropolitan city$/i,
  / metropolitian city$/i,
  / municipality$/i,
  / sub-metropoltian city$/i,
]

function hasDevanagari(s: string): boolean {
  return /[\u0900-\u097F]/.test(s)
}

function stripEnglishSuffix(name: string): string {
  let base = name.trim()
  for (const pattern of suffixPatterns) {
    base = base.replace(pattern, '').trim()
    if (base !== name.trim()) break
  }
  return base
}

function generatePalikaNameNe(name: string, type: Palika['type']): string {
  const base = stripEnglishSuffix(name)
  return `${base} ${palikaTypeNe[type]}`
}

function parseType(name: string): Palika['type'] {
  const lower = name.toLowerCase().trim()
  if (lower.includes('metropolitan') && !lower.includes('sub')) return 'metropolitan'
  if (lower.includes('sub')) return 'sub_metropolitan'
  if (lower.includes('rural')) return 'rural_municipality'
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
  provinces.push({ id: provinceId, name: provinceName, nameNe: provinceNeNames[provinceName], code: `P${provinceId}` })

  for (const [districtName, palikasData] of Object.entries(districtsData)) {
    districtId++
    districts.push({ id: districtId, province_id: provinceId, name: districtName, nameNe: districtNeNames[districtName], code: `D${String(districtId).padStart(2, '0')}` })

    for (const [palikaName, wardNumbers] of Object.entries(palikasData)) {
      palikaId++
      const trimmed = palikaName.trim()
      const type = parseType(palikaName)
      palikas.push({
        id: palikaId,
        district_id: districtId,
        name: stripEnglishSuffix(trimmed),
        nameNe: palikaNeNames[trimmed] ?? stripEnglishSuffix(trimmed),
        type,
        code: null
      })

      for (const wn of wardNumbers) {
        wardId++
        wards.push({ id: wardId, palika_id: palikaId, ward_number: Number(wn), name: `Ward No. ${wn}`, nameNe: `वडा नं. ${wn}` })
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
