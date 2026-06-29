const fs = require('fs');
const path = require('path');

const rawLocations = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/nepal_locations.json'), 'utf8'));

const suffixPatterns = [
  / rural municipality$/i,
  / sub-metropolitan city$/i,
  / sub-metropolitian city$/i,
  / metropolitan city$/i,
  / metropolitian city$/i,
  / municipality$/i,
  / sub-metropoltian city$/i,
];

function stripEnglishSuffix(name) {
  let base = name.trim();
  for (const pattern of suffixPatterns) {
    base = base.replace(pattern, '').trim();
    if (base !== name.trim()) break;
  }
  return base;
}

// Levenshtein distance function
function levenshtein(a, b) {
  const tmp = [];
  let i, j, alen = a.length, blen = b.length;
  if (alen === 0) return blen;
  if (blen === 0) return alen;
  for (i = 0; i <= alen; i++) tmp[i] = [i];
  for (j = 0; j <= blen; j++) tmp[0][j] = j;
  for (i = 1; i <= alen; i++) {
    for (j = 1; j <= blen; j++) {
      tmp[i][j] = Math.min(
        tmp[i - 1][j] + 1,
        tmp[i][j - 1] + 1,
        tmp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return tmp[alen][blen];
}

// Super-normalize string for fuzzy phonetic matching
function normalizeKey(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/ph/g, 'f')
    .replace(/w/g, 'v')
    .replace(/sh/g, 's')
    .replace(/x/g, 'ks')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/y/g, 'i')
    .replace(/(.)\1+/g, '$1') // remove double letters
    .replace(/a+$/, '') // remove trailing a
    .replace(/h/g, ''); // remove h
}

// Manual overrides for exact matches
const overrides = {
  'Amachodingmo Rural Municipality': 'आमाछोदिङ्मो',
  'Lisangkhu-Pakhar Rural Municipality': 'लिसंखु पाखर',
  'Waragung-Muktikhsetra Rural Municipality': 'वारागुङ मुक्तिक्षेत्र',
  'Dodhara Chandani Municipality': 'दोधारा चाँदनी',
};

Promise.all([
  fetch('https://raw.githubusercontent.com/sagautam5/local-states-nepal/master/dataset/municipalities/en.json').then(r => r.json()),
  fetch('https://raw.githubusercontent.com/sagautam5/local-states-nepal/master/dataset/municipalities/np.json').then(r => r.json())
]).then(([enList, npList]) => {
  const repoItems = enList.map((item, idx) => ({
    id: item.id,
    name: item.name,
    nameNp: npList[idx] ? npList[idx].name : '',
    normName: normalizeKey(item.name)
  }));

  const repoMap = {};
  repoItems.forEach(item => {
    repoMap[item.normName] = item.nameNp;
  });

  const nepalLocationsMap = {};
  const unmatched = [];

  for (const [p, pv] of Object.entries(rawLocations)) {
    for (const [dist, dv] of Object.entries(pv)) {
      for (const rawName of Object.keys(dv)) {
        const trimmedRaw = rawName.trim();
        if (overrides[trimmedRaw]) {
          nepalLocationsMap[trimmedRaw] = overrides[trimmedRaw];
          continue;
        }

        const baseName = stripEnglishSuffix(rawName);
        const normBase = normalizeKey(baseName);
        
        let match = repoMap[normBase];
        if (!match) {
          // Substring match in repoMap keys
          const foundKey = Object.keys(repoMap).find(k => k.includes(normBase) || normBase.includes(k));
          if (foundKey) {
            match = repoMap[foundKey];
          }
        }

        // If still no match, use Levenshtein distance on normalized base names
        if (!match) {
          let bestDist = Infinity;
          let bestMatch = null;
          
          repoItems.forEach(item => {
            const d = levenshtein(normBase, item.normName);
            if (d < bestDist) {
              bestDist = d;
              bestMatch = item.nameNp;
            }
          });
          
          if (bestDist <= 3) {
            match = bestMatch;
          }
        }

        if (match) {
          nepalLocationsMap[trimmedRaw] = match;
        } else {
          unmatched.push(rawName);
        }
      }
    }
  }

  console.log('Total mapped:', Object.keys(nepalLocationsMap).length);
  console.log('Total unmatched:', unmatched.length);

  const fileContent = `export const palikaNeNames: Record<string, string> = ${JSON.stringify(nepalLocationsMap, null, 2)};\n`;
  fs.writeFileSync(path.join(__dirname, '../src/helpers/palikaNeNames.ts'), fileContent, 'utf8');
  console.log('File palikaNeNames.ts written successfully!');
}).catch(console.error);
