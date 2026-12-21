// One-time extractor: pulls the website's hardcoded data literals out of
// IC-Streaming-Web-main/index.html and writes them as JSON into src/data/.
// Usage: node scripts/extract-data.mjs [path/to/index.html]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = process.argv[2] ?? path.resolve(here, '../../IC-Streaming-Web-main/index.html');
const outDir = path.resolve(here, '../src/data');
const html = fs.readFileSync(src, 'utf8');

/** Return the bracketed literal that starts at `start` (an opening [ or {), string-aware. */
function sliceLiteral(text, start) {
  const open = text[start];
  const close = open === '[' ? ']' : '}';
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'" || c === '`') {
      const q = c;
      i++;
      while (i < text.length && text[i] !== q) {
        if (text[i] === '\\') i++;
        i++;
      }
      continue;
    }
    if (c === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      continue;
    }
    if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  throw new Error(`Unterminated literal at ${start}`);
}

function extract(name) {
  const re = new RegExp(`const ${name}\\s*=\\s*([\\[{])`);
  const m = re.exec(html);
  if (!m) throw new Error(`Could not find const ${name}`);
  const start = m.index + m[0].length - 1;
  const literal = sliceLiteral(html, start);
  // The file is the project's own source; evaluate the literal in an empty sandbox.
  return vm.runInNewContext(`(${literal})`, Object.freeze({}), { timeout: 2000 });
}

const targets = {
  shows: 'shows',
  catalogSections: 'catalogSections',
  catalogMetaOverrides: 'CATALOG_META_OVERRIDES',
  cinemaHeroSlides: 'cinemaHeroSlides',
  dayTemplates: 'baseDayTemplates',
  trendingOrder: 'trendingOrder',
  popularOrder: 'popularOrder',
  canonicalIdMap: 'CANONICAL_ID_MAP',
  articles: 'newestArticles',
};

fs.mkdirSync(outDir, { recursive: true });
const summary = {};
for (const [file, name] of Object.entries(targets)) {
  const data = extract(name);
  fs.writeFileSync(path.join(outDir, `${file}.json`), JSON.stringify(data, null, 1));
  summary[file] = Array.isArray(data) ? data.length : Object.keys(data).length;
}
console.log('Extracted:', summary);
const items = extract('catalogSections').reduce((n, s) => n + s.items.length, 0);
console.log(`Catalog titles: ${items}`);
