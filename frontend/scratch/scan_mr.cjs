const fs = require('fs');
const path = require('path');
const dir = 'src/portals/meter-reader/pages';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

files.forEach(file => {
  const content = fs.readFileSync(path.join(dir, file), 'utf8');
  const lines = content.split('\n');
  const hardcoded = [];

  lines.forEach((line, i) => {
    const skip = line.includes('//') || line.includes('className') ||
      line.includes('type=') || line.includes('import ') || line.includes('href=') ||
      line.includes('aria-') || line.includes('fill=') || line.includes('style=') ||
      line.includes('console.') || line.includes('id=') || line.includes('key=');
    if (skip) return;

    // JSX text without t()
    const jsxText = line.match(/>([A-Z][a-z][^<>{}]*[a-z])</);
    if (jsxText && !line.includes('t(') && jsxText[1].trim().length > 3) {
      hardcoded.push({ line: i+1, text: jsxText[1].trim().substring(0, 70) });
    }

    // placeholder without t()
    if (line.includes('placeholder=') && !line.includes('t(') && !line.includes('{t')) {
      const m = line.match(/placeholder=["']([^"']{4,})['"]/);
      if (m) hardcoded.push({ line: i+1, text: 'PH: ' + m[1] });
    }
  });

  if (hardcoded.length > 0) {
    console.log('\n=== ' + file + ' ===');
    hardcoded.slice(0, 20).forEach(h => console.log('  L' + h.line + ': ' + h.text));
  }
});
