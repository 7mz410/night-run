// Every key of fr must exist, be non-empty, and keep the same {placeholders} and <tags> in each language.
// {s} (French plural suffix) is optional: languages may rephrase to avoid it.
import fs from 'node:fs';
const I18N = {};
for (const l of ['fr', 'en', 'nl', 'de', 'ar']) for (const f of [`i18n/${l}.js`, `i18n/studio-${l}.js`])
  new Function('I18N', fs.readFileSync(f, 'utf8'))(I18N);
const marks = s => [...s.matchAll(/\{(?!s\})\w+\}|<\/?\w+/g)].map(m => m[0]).filter((x, i, a) => a.indexOf(x) === i).sort().join(' ');
let bad = 0;
for (const l of ['en', 'nl', 'de', 'ar']) for (const [k, v] of Object.entries(I18N.fr)) {
  const x = I18N[l]?.[k];
  if (!x || !x.trim()) { bad++; console.log(`${l} missing/empty: ${k}`); }
  else if (marks(x) !== marks(v)) { bad++; console.log(`${l} placeholders/tags differ: ${k}`); }
}
console.log(bad ? `FAIL ${bad}` : 'OK');
process.exit(bad ? 1 : 0);
