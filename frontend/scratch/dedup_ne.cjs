// Script to deduplicate ne.ts by keeping the LAST occurrence of each key
const fs = require('fs');

const content = fs.readFileSync('src/i18n/translations/ne.ts', 'utf8');
const lines = content.split('\n');

// Extract all key-value lines with their positions
const keyMap = new Map(); // key -> last line index

lines.forEach((line, idx) => {
  const m = line.match(/^  ([a-zA-Z_]+):\s*'.*?',?\s*$/);
  if (m) {
    keyMap.set(m[1], idx); // Keep last occurrence
  }
});

// Filter out duplicate earlier occurrences
const seenKeys = new Set();
const dedupedLines = [];
const skippedLines = [];

// Process in reverse so we keep the last occurrence
for (let i = lines.length - 1; i >= 0; i--) {
  const m = lines[i].match(/^  ([a-zA-Z_]+):\s*'.*?',?\s*$/);
  if (m) {
    const key = m[1];
    if (seenKeys.has(key)) {
      // This is an earlier duplicate - skip it
      skippedLines.push(i + 1);
      continue;
    }
    seenKeys.add(key);
  }
  dedupedLines.unshift(lines[i]);
}

console.log(`Removed ${skippedLines.length} duplicate lines:`, skippedLines);

fs.writeFileSync('src/i18n/translations/ne.ts', dedupedLines.join('\n'), 'utf8');
console.log('Done! ne.ts deduped successfully.');
