/**
 * Static Nepal administrative data — Province → District → Palika → Ward
 * No database required. IDs are stable numeric keys used throughout the app.
 */

export interface Province  { id: number; name: string; code: string }
export interface District  { id: number; province_id: number; name: string; code: string }
export interface Palika    { id: number; district_id: number; name: string; type: string }
export interface Ward      { id: number; palika_id: number; ward_number: number; name: string }

// ─── Provinces ────────────────────────────────────────────────────────────────
export const PROVINCES: Province[] = [
  { id: 1, code: 'P1', name: 'Koshi Province' },
  { id: 2, code: 'P2', name: 'Madhesh Province' },
  { id: 3, code: 'P3', name: 'Bagmati Province' },
  { id: 4, code: 'P4', name: 'Gandaki Province' },
  { id: 5, code: 'P5', name: 'Lumbini Province' },
  { id: 6, code: 'P6', name: 'Karnali Province' },
  { id: 7, code: 'P7', name: 'Sudurpashchim Province' },
]

// ─── Districts ────────────────────────────────────────────────────────────────
export const DISTRICTS: District[] = [
  // Koshi (1)
  { id: 101, province_id: 1, code: 'TAP', name: 'Taplejung' },
  { id: 102, province_id: 1, code: 'PAN', name: 'Panchthar' },
  { id: 103, province_id: 1, code: 'ILA', name: 'Ilam' },
  { id: 104, province_id: 1, code: 'JHA', name: 'Jhapa' },
  { id: 105, province_id: 1, code: 'MON', name: 'Morang' },
  { id: 106, province_id: 1, code: 'SUN', name: 'Sunsari' },
  { id: 107, province_id: 1, code: 'DHK', name: 'Dhankuta' },
  { id: 108, province_id: 1, code: 'TER', name: 'Terhathum' },
  { id: 109, province_id: 1, code: 'SAN', name: 'Sankhuwasabha' },
  { id: 110, province_id: 1, code: 'BHO', name: 'Bhojpur' },
  { id: 111, province_id: 1, code: 'SOL', name: 'Solukhumbu' },
  { id: 112, province_id: 1, code: 'OKH', name: 'Okhaldhunga' },
  { id: 113, province_id: 1, code: 'KHO', name: 'Khotang' },
  { id: 114, province_id: 1, code: 'UDA', name: 'Udayapur' },
  // Madhesh (2)
  { id: 201, province_id: 2, code: 'SAP', name: 'Saptari' },
  { id: 202, province_id: 2, code: 'SIR', name: 'Siraha' },
  { id: 203, province_id: 2, code: 'DHA', name: 'Dhanusha' },
  { id: 204, province_id: 2, code: 'MAH', name: 'Mahottari' },
  { id: 205, province_id: 2, code: 'SAR', name: 'Sarlahi' },
  { id: 206, province_id: 2, code: 'RAU', name: 'Rautahat' },
  { id: 207, province_id: 2, code: 'BAR', name: 'Bara' },
  { id: 208, province_id: 2, code: 'PAR', name: 'Parsa' },
  // Bagmati (3)
  { id: 301, province_id: 3, code: 'SIN', name: 'Sindhupalchok' },
  { id: 302, province_id: 3, code: 'KAV', name: 'Kavrepalanchok' },
  { id: 303, province_id: 3, code: 'KTM', name: 'Kathmandu' },
  { id: 304, province_id: 3, code: 'BHK', name: 'Bhaktapur' },
  { id: 305, province_id: 3, code: 'LAL', name: 'Lalitpur' },
  { id: 306, province_id: 3, code: 'NUW', name: 'Nuwakot' },
  { id: 307, province_id: 3, code: 'RAS', name: 'Rasuwa' },
  { id: 308, province_id: 3, code: 'DHD', name: 'Dhading' },
  { id: 309, province_id: 3, code: 'MAK', name: 'Makwanpur' },
  { id: 310, province_id: 3, code: 'RAM', name: 'Ramechhap' },
  { id: 311, province_id: 3, code: 'DOL', name: 'Dolakha' },
  { id: 312, province_id: 3, code: 'SIN2', name: 'Sindhuli' },
  { id: 313, province_id: 3, code: 'CHI', name: 'Chitwan' },
  // Gandaki (4)
  { id: 401, province_id: 4, code: 'GOR', name: 'Gorkha' },
  { id: 402, province_id: 4, code: 'KAS', name: 'Kaski' },
  { id: 403, province_id: 4, code: 'MAN', name: 'Manang' },
  { id: 404, province_id: 4, code: 'MUS', name: 'Mustang' },
  { id: 405, province_id: 4, code: 'MYA', name: 'Myagdi' },
  { id: 406, province_id: 4, code: 'PBT', name: 'Parbat' },
  { id: 407, province_id: 4, code: 'BAS', name: 'Baglung' },
  { id: 408, province_id: 4, code: 'TAN', name: 'Tanahun' },
  { id: 409, province_id: 4, code: 'SYA', name: 'Syangja' },
  { id: 410, province_id: 4, code: 'LAM', name: 'Lamjung' },
  { id: 411, province_id: 4, code: 'NAW', name: 'Nawalpur' },
  // Lumbini (5)
  { id: 501, province_id: 5, code: 'RUP', name: 'Rupandehi' },
  { id: 502, province_id: 5, code: 'KAP', name: 'Kapilvastu' },
  { id: 503, province_id: 5, code: 'ARG', name: 'Arghakhanchi' },
  { id: 504, province_id: 5, code: 'GUL', name: 'Gulmi' },
  { id: 505, province_id: 5, code: 'PAL', name: 'Palpa' },
  { id: 506, province_id: 5, code: 'DAN', name: 'Dang' },
  { id: 507, province_id: 5, code: 'BAN', name: 'Banke' },
  { id: 508, province_id: 5, code: 'BAR2', name: 'Bardiya' },
  { id: 509, province_id: 5, code: 'ROL', name: 'Rolpa' },
  { id: 510, province_id: 5, code: 'PRY', name: 'Pyuthan' },
  { id: 511, province_id: 5, code: 'EAS', name: 'Eastern Rukum' },
  { id: 512, province_id: 5, code: 'NAW2', name: 'Nawalparasi East' },
  // Karnali (6)
  { id: 601, province_id: 6, code: 'SUR', name: 'Surkhet' },
  { id: 602, province_id: 6, code: 'DAI', name: 'Dailekh' },
  { id: 603, province_id: 6, code: 'JAJ', name: 'Jajarkot' },
  { id: 604, province_id: 6, code: 'DOL2', name: 'Dolpa' },
  { id: 605, province_id: 6, code: 'HUM', name: 'Humla' },
  { id: 606, province_id: 6, code: 'JUM', name: 'Jumla' },
  { id: 607, province_id: 6, code: 'KAL', name: 'Kalikot' },
  { id: 608, province_id: 6, code: 'MUG', name: 'Mugu' },
  { id: 609, province_id: 6, code: 'SAL', name: 'Salyan' },
  { id: 610, province_id: 6, code: 'WES', name: 'Western Rukum' },
  // Sudurpashchim (7)
  { id: 701, province_id: 7, code: 'KAI', name: 'Kailali' },
  { id: 702, province_id: 7, code: 'KAN', name: 'Kanchanpur' },
  { id: 703, province_id: 7, code: 'DOD', name: 'Doti' },
  { id: 704, province_id: 7, code: 'ACH', name: 'Achham' },
  { id: 705, province_id: 7, code: 'BAJ', name: 'Bajura' },
  { id: 706, province_id: 7, code: 'BAJ2', name: 'Bajhang' },
  { id: 707, province_id: 7, code: 'DAR', name: 'Darchula' },
  { id: 708, province_id: 7, code: 'BAI', name: 'Baitadi' },
  { id: 709, province_id: 7, code: 'DAD', name: 'Dadeldhura' },
]

// ─── Palikas (selected key municipalities; expand as needed) ─────────────────
export const PALIKAS: Palika[] = [
  // Jhapa (104)
  { id: 10401, district_id: 104, name: 'Bhadrapur Municipality', type: 'Municipality' },
  { id: 10402, district_id: 104, name: 'Mechinagar Municipality', type: 'Municipality' },
  { id: 10403, district_id: 104, name: 'Birtamod Municipality', type: 'Municipality' },
  { id: 10404, district_id: 104, name: 'Damak Municipality', type: 'Municipality' },
  { id: 10405, district_id: 104, name: 'Kankai Municipality', type: 'Municipality' },
  { id: 10406, district_id: 104, name: 'Arjundhara Municipality', type: 'Municipality' },
  { id: 10407, district_id: 104, name: 'Shivasataxi Municipality', type: 'Municipality' },
  { id: 10408, district_id: 104, name: 'Gauriganj Rural Municipality', type: 'Rural Municipality' },
  { id: 10409, district_id: 104, name: 'Haldibari Rural Municipality', type: 'Rural Municipality' },
  // Morang (105)
  { id: 10501, district_id: 105, name: 'Biratnagar Metropolitan City', type: 'Metropolitan City' },
  { id: 10502, district_id: 105, name: 'Urlabari Municipality', type: 'Municipality' },
  { id: 10503, district_id: 105, name: 'Rangeli Municipality', type: 'Municipality' },
  { id: 10504, district_id: 105, name: 'Letang Municipality', type: 'Municipality' },
  { id: 10505, district_id: 105, name: 'Pathari Sanischare Municipality', type: 'Municipality' },
  { id: 10506, district_id: 105, name: 'Sundarharaicha Municipality', type: 'Municipality' },
  // Sunsari (106)
  { id: 10601, district_id: 106, name: 'Itahari Sub-Metropolitan City', type: 'Sub-Metropolitan City' },
  { id: 10602, district_id: 106, name: 'Dharan Sub-Metropolitan City', type: 'Sub-Metropolitan City' },
  { id: 10603, district_id: 106, name: 'Inaruwa Municipality', type: 'Municipality' },
  { id: 10604, district_id: 106, name: 'Duhabi Municipality', type: 'Municipality' },
  { id: 10605, district_id: 106, name: 'Barahakshetra Municipality', type: 'Municipality' },
  // Kathmandu (303)
  { id: 30301, district_id: 303, name: 'Kathmandu Metropolitan City', type: 'Metropolitan City' },
  { id: 30302, district_id: 303, name: 'Kirtipur Municipality', type: 'Municipality' },
  { id: 30303, district_id: 303, name: 'Budhanilkantha Municipality', type: 'Municipality' },
  { id: 30304, district_id: 303, name: 'Kageshwori Manahara Municipality', type: 'Municipality' },
  { id: 30305, district_id: 303, name: 'Nagarjun Municipality', type: 'Municipality' },
  { id: 30306, district_id: 303, name: 'Shankharapur Municipality', type: 'Municipality' },
  { id: 30307, district_id: 303, name: 'Tarakeshwor Municipality', type: 'Municipality' },
  { id: 30308, district_id: 303, name: 'Tokha Municipality', type: 'Municipality' },
  { id: 30309, district_id: 303, name: 'Dakshinkali Municipality', type: 'Municipality' },
  { id: 30310, district_id: 303, name: 'Gokarneshwor Municipality', type: 'Municipality' },
  // Lalitpur (305)
  { id: 30501, district_id: 305, name: 'Lalitpur Metropolitan City', type: 'Metropolitan City' },
  { id: 30502, district_id: 305, name: 'Mahalaxmi Municipality', type: 'Municipality' },
  { id: 30503, district_id: 305, name: 'Godawari Municipality', type: 'Municipality' },
  { id: 30504, district_id: 305, name: 'Konjyosom Rural Municipality', type: 'Rural Municipality' },
  // Bhaktapur (304)
  { id: 30401, district_id: 304, name: 'Bhaktapur Municipality', type: 'Municipality' },
  { id: 30402, district_id: 304, name: 'Madhyapur Thimi Municipality', type: 'Municipality' },
  { id: 30403, district_id: 304, name: 'Suryabinayak Municipality', type: 'Municipality' },
  { id: 30404, district_id: 304, name: 'Changunarayan Municipality', type: 'Municipality' },
  // Chitwan (313)
  { id: 31301, district_id: 313, name: 'Bharatpur Metropolitan City', type: 'Metropolitan City' },
  { id: 31302, district_id: 313, name: 'Ratnanagar Municipality', type: 'Municipality' },
  { id: 31303, district_id: 313, name: 'Madi Municipality', type: 'Municipality' },
  { id: 31304, district_id: 313, name: 'Rapti Municipality', type: 'Municipality' },
  { id: 31305, district_id: 313, name: 'Bharatpur Metropolitan City Ward 1-29', type: 'Metropolitan City' },
  // Kaski (402)
  { id: 40201, district_id: 402, name: 'Pokhara Metropolitan City', type: 'Metropolitan City' },
  { id: 40202, district_id: 402, name: 'Annapurna Rural Municipality', type: 'Rural Municipality' },
  { id: 40203, district_id: 402, name: 'Machhapuchchhre Rural Municipality', type: 'Rural Municipality' },
  { id: 40204, district_id: 402, name: 'Madi Rural Municipality', type: 'Rural Municipality' },
  { id: 40205, district_id: 402, name: 'Rupa Rural Municipality', type: 'Rural Municipality' },
  // Rupandehi (501)
  { id: 50101, district_id: 501, name: 'Butwal Sub-Metropolitan City', type: 'Sub-Metropolitan City' },
  { id: 50102, district_id: 501, name: 'Tilottama Municipality', type: 'Municipality' },
  { id: 50103, district_id: 501, name: 'Sainamaina Municipality', type: 'Municipality' },
  { id: 50104, district_id: 501, name: 'Devdaha Municipality', type: 'Municipality' },
  { id: 50105, district_id: 501, name: 'Lumbini Sanskritik Municipality', type: 'Municipality' },
  { id: 50106, district_id: 501, name: 'Siyari Rural Municipality', type: 'Rural Municipality' },
  { id: 50107, district_id: 501, name: 'Rohini Rural Municipality', type: 'Rural Municipality' },
  { id: 50108, district_id: 501, name: 'Kotahimai Rural Municipality', type: 'Rural Municipality' },
  { id: 50109, district_id: 501, name: 'Marchawari Rural Municipality', type: 'Rural Municipality' },
  { id: 50110, district_id: 501, name: 'Om Satiya Rural Municipality', type: 'Rural Municipality' },
  // Banke (507)
  { id: 50701, district_id: 507, name: 'Nepalgunj Sub-Metropolitan City', type: 'Sub-Metropolitan City' },
  { id: 50702, district_id: 507, name: 'Kohalpur Municipality', type: 'Municipality' },
  { id: 50703, district_id: 507, name: 'Narainapur Rural Municipality', type: 'Rural Municipality' },
  { id: 50704, district_id: 507, name: 'Rapti Sonari Rural Municipality', type: 'Rural Municipality' },
  { id: 50705, district_id: 507, name: 'Khajura Rural Municipality', type: 'Rural Municipality' },
  // Surkhet (601)
  { id: 60101, district_id: 601, name: 'Birendranagar Municipality', type: 'Municipality' },
  { id: 60102, district_id: 601, name: 'Bheriganga Municipality', type: 'Municipality' },
  { id: 60103, district_id: 601, name: 'Gurtu Rural Municipality', type: 'Rural Municipality' },
  { id: 60104, district_id: 601, name: 'Chaukune Rural Municipality', type: 'Rural Municipality' },
  { id: 60105, district_id: 601, name: 'Panchapuri Municipality', type: 'Municipality' },
  { id: 60106, district_id: 601, name: 'Barahatal Rural Municipality', type: 'Rural Municipality' },
  { id: 60107, district_id: 601, name: 'Simta Rural Municipality', type: 'Rural Municipality' },
  // Kailali (701)
  { id: 70101, district_id: 701, name: 'Dhangadhi Sub-Metropolitan City', type: 'Sub-Metropolitan City' },
  { id: 70102, district_id: 701, name: 'Tikapur Municipality', type: 'Municipality' },
  { id: 70103, district_id: 701, name: 'Ghodaghodi Municipality', type: 'Municipality' },
  { id: 70104, district_id: 701, name: 'Bhajani Municipality', type: 'Municipality' },
  { id: 70105, district_id: 701, name: 'Gauriganga Municipality', type: 'Municipality' },
  { id: 70106, district_id: 701, name: 'Janaki Rural Municipality', type: 'Rural Municipality' },
  { id: 70107, district_id: 701, name: 'Bardagoriya Rural Municipality', type: 'Rural Municipality' },
  { id: 70108, district_id: 701, name: 'Kailari Rural Municipality', type: 'Rural Municipality' },
  { id: 70109, district_id: 701, name: 'Chure Rural Municipality', type: 'Rural Municipality' },
  { id: 70110, district_id: 701, name: 'Mohanyal Rural Municipality', type: 'Rural Municipality' },
  // Kanchanpur (702)
  { id: 70201, district_id: 702, name: 'Bhimdatta Municipality', type: 'Municipality' },
  { id: 70202, district_id: 702, name: 'Punarbas Municipality', type: 'Municipality' },
  { id: 70203, district_id: 702, name: 'Bedkot Municipality', type: 'Municipality' },
  { id: 70204, district_id: 702, name: 'Krishnapur Municipality', type: 'Municipality' },
  { id: 70205, district_id: 702, name: 'Belauri Municipality', type: 'Municipality' },
  { id: 70206, district_id: 702, name: 'Laljhadi Rural Municipality', type: 'Rural Municipality' },
]

// ─── Wards (generate ward 1–N for each palika) ───────────────────────────────
function generateWards(palikaId: number, count: number, startId: number): Ward[] {
  return Array.from({ length: count }, (_, i) => ({
    id: startId + i,
    palika_id: palikaId,
    ward_number: i + 1,
    name: `Ward ${i + 1}`,
  }))
}

// Ward counts per palika (real counts for major ones, 9 default for rest)
const WARD_COUNTS: Record<number, number> = {
  30301: 32, // Kathmandu Metro
  30501: 29, // Lalitpur Metro
  30401: 7,  // Bhaktapur
  31301: 29, // Bharatpur Metro
  40201: 33, // Pokhara Metro
  50101: 19, // Butwal
  50701: 21, // Nepalgunj
  10501: 18, // Biratnagar Metro
  10601: 12, // Itahari
  10602: 19, // Dharan
  70101: 19, // Dhangadhi
}

function getWardCount(palikaId: number): number {
  return WARD_COUNTS[palikaId] ?? 9
}

let wardIdCounter = 1000000
export const WARDS: Ward[] = (() => {
  const all: Ward[] = []
  for (const p of PALIKAS) {
    const count = getWardCount(p.id)
    all.push(...generateWards(p.id, count, wardIdCounter))
    wardIdCounter += count
  }
  return all
})()

// ─── Lookup helpers ───────────────────────────────────────────────────────────
export const getDistrictsByProvince = (provinceId: number): District[] =>
  DISTRICTS.filter((d) => d.province_id === provinceId)

export const getPalikasByDistrict = (districtId: number): Palika[] =>
  PALIKAS.filter((p) => p.district_id === districtId)

export const getWardsByPalika = (palikaId: number): Ward[] =>
  WARDS.filter((w) => w.palika_id === palikaId)

export const getProvinceName  = (id: number | null): string => PROVINCES.find((p) => p.id === id)?.name ?? ''
export const getDistrictName  = (id: number | null): string => DISTRICTS.find((d) => d.id === id)?.name ?? ''
export const getPalikaName    = (id: number | null): string => PALIKAS.find((p)  => p.id === id)?.name ?? ''
export const getWardName      = (id: number | null): string => WARDS.find((w)    => w.id === id)?.name ?? ''
