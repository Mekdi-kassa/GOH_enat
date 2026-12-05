// Lists tr('key') usages with no entry, and entries missing Amharic.
// Usage: node scripts/check-i18n.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { STRINGS } from '../src/core/i18n.js';

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.jsx?$/.test(f)) out.push(p);
  }
  return out;
}

const used = new Set();
for (const file of walk('src')) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/\btr\(\s*['"]([a-z0-9_]+)['"]/gi)) used.add(m[1]);
}
const missingKeys = [...used].filter((k) => !STRINGS[k]);
const missingAm = Object.keys(STRINGS).filter((k) => !STRINGS[k].am);
console.log(`keys used: ${used.size}, defined: ${Object.keys(STRINGS).length}`);
console.log('Used but undefined:', missingKeys.length ? missingKeys : 'none');
console.log('Defined without Amharic:', missingAm.length ? missingAm : 'none');
process.exitCode = missingKeys.length || missingAm.length ? 1 : 0;
