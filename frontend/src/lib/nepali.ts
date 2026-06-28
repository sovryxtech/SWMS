// ─── Nepali Number Conversion ───

const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
const ENGLISH_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function toNepaliNumber(num: number | string | null | undefined): string {
  if (num == null) return '';
  const str = String(num);
  return str
    .split('')
    .map((ch) => {
      const idx = ENGLISH_DIGITS.indexOf(ch);
      return idx >= 0 ? NEPALI_DIGITS[idx] : ch;
    })
    .join('');
}

export function toEnglishNumber(nepaliStr: string): string {
  return nepaliStr
    .split('')
    .map((ch) => {
      const idx = NEPALI_DIGITS.indexOf(ch);
      return idx >= 0 ? ENGLISH_DIGITS[idx] : ch;
    })
    .join('');
}

// ─── Bikram Sambat Date Conversion ───

const BS_MONTHS_NE = [
  'बैशाख', 'जेठ', 'असार', 'साउन',
  'भदौ', 'असोज', 'कार्तिक', 'मंसिर',
  'पुष', 'माघ', 'फागुन', 'चैत',
];

const BS_MONTHS_EN = [
  'Baisakh', 'Jestha', 'Asar', 'Shrawan',
  'Bhadra', 'Ashwin', 'Kartik', 'Mangsir',
  'Poush', 'Magh', 'Falgun', 'Chaitra',
];

const NEPALI_DAYS = [
  'आइतबार', 'सोमबार', 'मङ्गलबार', 'बुधबार',
  'बिहिबार', 'शुक्रबार', 'शनिबार',
];

const ENGLISH_DAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday',
  'Thursday', 'Friday', 'Saturday',
];

interface BSDateResult {
  year: number;
  month: number;
  day: number;
  monthName: string;
  dayName: string;
  formatted: string;
  shortFormatted: string;
}

// Monthly days for BS years 2056-2087 (index 0 = 2056)
const BS_MONTH_DAYS = [
  [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
];

const REF_BS_YEAR = 2056;
const REF_AD = { year: 2000, month: 1, day: 1 };

function daysBetweenAD(y1: number, m1: number, d1: number, y2: number, m2: number, d2: number): number {
  const date1 = Date.UTC(y1, m1 - 1, d1);
  const date2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((date2 - date1) / (86400000));
}

export function adToBs(year: number, month: number, day: number): BSDateResult | null {
  const diff = daysBetweenAD(REF_AD.year, REF_AD.month, REF_AD.day, year, month, day);

  let bsYear = REF_BS_YEAR;
  let bsMonth = 10;
  let bsDay = 17;
  let remaining = diff;

  while (remaining > 0) {
    const idx = bsYear - REF_BS_YEAR;
    if (idx < 0 || idx >= BS_MONTH_DAYS.length) return null;
    const daysInMonth = BS_MONTH_DAYS[idx][bsMonth - 1];
    const daysLeft = daysInMonth - bsDay + 1;

    if (remaining >= daysLeft) {
      remaining -= daysLeft;
      bsDay = 1;
      bsMonth++;
      if (bsMonth > 12) {
        bsMonth = 1;
        bsYear++;
      }
    } else {
      bsDay += remaining;
      remaining = 0;
    }
  }

  const monthName = BS_MONTHS_NE[bsMonth - 1] ?? '';
  const d = new Date(Date.UTC(year, month - 1, day));
  const dayIndex = d.getUTCDay();
  const dayName = NEPALI_DAYS[dayIndex] ?? '';

  return {
    year: bsYear,
    month: bsMonth,
    day: bsDay,
    monthName,
    dayName,
    formatted: `${bsYear} ${monthName} ${bsDay}, ${dayName}`,
    shortFormatted: `${bsYear}-${String(bsMonth).padStart(2, '0')}-${String(bsDay).padStart(2, '0')}`,
  };
}

export function formatDateToBS(dateStr: string, locale: 'en' | 'ne' = 'ne'): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const bs = adToBs(d.getFullYear(), d.getMonth() + 1, d.getDate());
  if (!bs) return new Date(dateStr).toLocaleDateString('en-US');
  if (locale === 'en') {
    const enMonth = BS_MONTHS_EN[bs.month - 1] ?? '';
    const enDay = ENGLISH_DAYS[new Date(dateStr).getDay()] ?? '';
    return `${bs.year} ${enMonth} ${bs.day}, ${enDay}`;
  }
  return bs.formatted;
}

// ─── Roman to Nepali Transliteration ───

const ROMAN_MAP: Record<string, string> = {
  a: 'अ', aa: 'आ', A: 'आ',
  i: 'इ', ii: 'ई', I: 'ई',
  u: 'उ', uu: 'ऊ', U: 'ऊ',
  e: 'ए', E: 'ए',
  o: 'ओ', O: 'ओ',
  ai: 'ऐ', au: 'औ',
  ka: 'क', kha: 'ख', ga: 'ग', gha: 'घ', gna: 'ङ',
  cha: 'च', chha: 'छ', ja: 'ज', jha: 'झ', yna: 'ञ',
  Ta: 'ट', Tha: 'ठ', Da: 'ड', Dha: 'ढ', Nna: 'ण',
  ta: 'त', tha: 'थ', da: 'द', dha: 'ध', na: 'न',
  pa: 'प', pha: 'फ', ba: 'ब', bha: 'भ', ma: 'म',
  ya: 'य', ra: 'र', la: 'ल', wa: 'व',
  sha: 'श', ssa: 'ष', sa: 'स', ha: 'ह',
  ksha: 'क्ष', tra: 'त्र', gya: 'ज्ञ',
  ri: 'ऋ',
  kam: 'कं', kah: 'कः',
  anga: 'ं', ah: 'ः',
  ttha: 'ठ', ddha: 'ढ', dhya: 'ध्य',
  shra: 'श्र',
};

const COMMON_WORDS: Record<string, string> = {
  ram: 'राम', hari: 'हरि', shyam: 'श्याम', kumar: 'कुमार',
  prasad: 'प्रसाद', bahadur: 'बहादुर',
  kathmandu: 'काठमाडौं', lalitpur: 'ललितपुर', bhaktapur: 'भक्तपुर',
  pokhara: 'पोखरा', sundarijal: 'सुन्दरीजल', nepal: 'नेपाल',
  pani: 'पानी', ghar: 'घर', bato: 'बाटो', sadak: 'सडक',
  sarkar: 'सरकार', karyalaya: 'कार्यालय', prabidhik: 'प्राविधिक',
  sahayak: 'सहायक', samiti: 'समिति', bibhag: 'विभाग',
  nagar: 'नगर', gaun: 'गाउँ', palika: 'पालिका',
  wada: 'वडा', pramukh: 'प्रमुख', adhikrit: 'अधिकृत',
  karmachari: 'कर्मचारी', saharsa: 'सहर्ष',
  tapai: 'तपाई', mero: 'मेरो', timi: 'तिमी', hami: 'हामी',
  namaste: 'नमस्ते', dhanyabad: 'धन्यवाद',
  kripaya: 'कृपया', maf: 'माफ',
};

export function romanToNepali(text: string): string {
  if (!text || /[\u0900-\u097F]/.test(text)) return text;

  const words = text.trim().split(/\s+/);
  return words.map(convertWord).join(' ');
}

function convertWord(word: string): string {
  const lower = word.toLowerCase();
  if (COMMON_WORDS[lower]) return COMMON_WORDS[lower];

  let result = '';
  let i = 0;

  while (i < lower.length) {
    let matched = false;
    for (let len = 4; len >= 1; len--) {
      const sub = lower.slice(i, i + len);
      if (ROMAN_MAP[sub]) {
        result += ROMAN_MAP[sub];
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      result += lower[i];
      i++;
    }
  }

  return result;
}

export function transliterateSuggest(query: string): Array<{ nepali: string; roman: string }> {
  if (!query || /[\u0900-\u097F]/.test(query)) {
    return query ? [{ nepali: query, roman: query }] : [];
  }

  const lowerQuery = query.toLowerCase();
  const exact = romanToNepali(query);
  const suggestions: Array<{ nepali: string; roman: string }> = [];

  if (exact) suggestions.push({ nepali: exact, roman: query });

  for (const [roman, nepali] of Object.entries(COMMON_WORDS)) {
    if (roman.startsWith(lowerQuery) || roman.includes(lowerQuery)) {
      suggestions.push({ nepali, roman });
      if (suggestions.length >= 6) break;
    }
  }

  return suggestions;
}

// ─── Format helpers ───

export function formatNepaliCurrency(amount: number, locale: 'en' | 'ne' = 'ne'): string {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);

  if (locale === 'ne') {
    return `रू ${toNepaliNumber(formatted)}`;
  }
  return `Rs. ${formatted}`;
}
