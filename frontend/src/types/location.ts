export interface Province {
  id: number
  name: string
  nameNe?: string
  code: string
}

export interface District {
  id: number
  province_id: number
  name: string
  nameNe?: string
  code: string
}

export interface Palika {
  id: number
  district_id: number
  name: string
  nameNe?: string
  type: 'municipality' | 'rural_municipality' | 'sub_metropolitan' | 'metropolitan'
  code: string | null
}

export interface Ward {
  id: number
  palika_id: number
  ward_number: number
  name: string
  nameNe?: string
}

export interface LocationSelections {
  province_id: number | null
  district_id: number | null
  palika_id: number | null
  ward_id: number | null
}
