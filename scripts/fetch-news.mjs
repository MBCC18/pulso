/* =========================================================
   PULSO · Lector de noticias (paso 1 del pipeline)
   1. Descarga las fuentes RSS/Atom (gratis, sin claves).
   2. Se queda con lo reciente y lo que va de IA.
   3. Agrupa la misma historia contada por varios medios
      (así sabemos cuántas fuentes la cubren, sin gastar IA).
   4. Guarda el resultado en data/raw-news.json.
   El paso 2 (resumir con IA) leerá este archivo.
   Uso: npm run fetch   (opcional: --hours=48)
   ========================================================= */
import { writeFile, mkdir } from 'node:fs/promises';
import { SOURCES, AI_KEYWORDS } from './sources.mjs';

const HOURS = Number((process.argv.find(a => a.startsWith('--hours=')) || '').split('=')[1]) || 48;
const MAX_PER_SOURCE = 8;
const TIMEOUT_MS = 15000;

/* ---------- Utilidades de texto ---------- */
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
function decode(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}
const stripHtml = s => decode(decode(s)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function tag(block, name) {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? m[1] : '';
}
function linkOf(block) {
  const href = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i)
    || block.match(/<link[^>]*href=["']([^"']+)["']/i);
  if (href) return decode(href[1]);
  return stripHtml(tag(block, 'link'));
}

/* ---------- Lectura de un feed (RSS o Atom) ---------- */
function parseFeed(xml) {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocks.map(b => {
    const date = tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated') || tag(b, 'dc:date');
    // Nos quedamos con el texto más largo disponible (algunas fuentes incluyen el artículo entero)
    const body = [tag(b, 'content:encoded'), tag(b, 'content'), tag(b, 'description'), tag(b, 'summary')]
      .map(stripHtml).sort((x, y) => y.length - x.length)[0] || '';
    return {
      title: stripHtml(tag(b, 'title')),
      link: linkOf(b),
      published: date ? new Date(stripHtml(date)) : null,
      snippet: body.slice(0, 1500),
    };
  }).filter(i => i.title && /^https?:\/\//i.test(i.link)); // solo enlaces web normales (nada de "javascript:")
}

async function fetchSource(src) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(src.url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'PulsoNewsReader/0.2 (proyecto educativo)', Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseFeed(await res.text());
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- Filtros ---------- */
function isAboutAI(item) {
  const text = ' ' + norm(`${item.title} ${item.snippet}`).replace(/[^a-z0-9]+/g, ' ') + ' ';
  return AI_KEYWORDS.some(k => text.includes(' ' + norm(k) + ' '));
}

/* ---------- Agrupar la misma historia en varias fuentes ---------- */
const STOP = new Set('the a an of to in on for and or with is are at by from as its it this that new how why what de la el los las un una y o en con para por del al se su que es como mas sobre'.split(' '));
const words = t => new Set(norm(t).replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter(w => w.length > 2 && !STOP.has(w)));
/* Proporción de palabras importantes en común (0 a 1). Exige al menos 2 palabras
   compartidas para no unir historias distintas por una coincidencia suelta. */
function similarity(a, b) {
  const A = words(a), B = words(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter < 2 ? 0 : inter / Math.min(A.size, B.size);
}

function cluster(items) {
  const groups = [];
  for (const it of items) {
    const g = groups.find(g => g.items.some(x => x.sourceId !== it.sourceId && similarity(x.title, it.title) >= 0.4));
    if (g) g.items.push(it); else groups.push({ items: [it] });
  }
  return groups;
}

/* ---------- Programa principal ---------- */
const since = Date.now() - HOURS * 3600 * 1000;
const report = [];
const all = [];

await Promise.all(SOURCES.map(async src => {
  try {
    const items = (await fetchSource(src))
      .filter(i => !i.published || isNaN(i.published) || i.published.getTime() >= since)
      .filter(i => !src.filter || isAboutAI(i))
      .slice(0, MAX_PER_SOURCE)
      .map(i => ({ ...i, sourceId: src.id, source: src.name, sourceType: src.type }));
    all.push(...items);
    report.push({ source: src.name, ok: true, items: items.length });
  } catch (e) {
    report.push({ source: src.name, ok: false, error: e.name === 'AbortError' ? 'tiempo agotado' : e.message });
  }
}));

// Quitar duplicados exactos (mismo enlace)
const seen = new Set();
const unique = all.filter(i => (seen.has(i.link) ? false : seen.add(i.link)));

const stories = cluster(unique)
  .map((g, n) => {
    const sorted = g.items.sort((a, b) => (a.sourceType === 'oficial' ? -1 : 0) - (b.sourceType === 'oficial' ? -1 : 0));
    const main = sorted[0];
    const dates = g.items.map(i => i.published).filter(d => d && !isNaN(d)).map(d => d.getTime());
    return {
      id: `s${n + 1}`,
      title: main.title,
      link: main.link,
      source: main.source,
      sourceType: main.sourceType,
      published: dates.length ? new Date(Math.min(...dates)).toISOString() : null,
      snippet: main.snippet,
      sourcesCount: new Set(g.items.map(i => i.sourceId)).size,
      coverage: g.items.map(i => ({ source: i.source, title: i.title, link: i.link })),
    };
  })
  .sort((a, b) => b.sourcesCount - a.sourcesCount || (b.published || '').localeCompare(a.published || ''));

await mkdir(new URL('../data/', import.meta.url), { recursive: true });
await writeFile(new URL('../data/raw-news.json', import.meta.url), JSON.stringify({
  generatedAt: new Date().toISOString(),
  hours: HOURS,
  sources: report.sort((a, b) => a.source.localeCompare(b.source)),
  stories,
}, null, 2));

console.log(`\nFuentes (últimas ${HOURS} h):`);
for (const r of report) console.log(`  ${r.ok ? '✓' : '✗'} ${r.source.padEnd(22)} ${r.ok ? r.items + ' noticias' : r.error}`);
console.log(`\n${unique.length} noticias → ${stories.length} historias distintas`);
console.log('Las más cubiertas:');
for (const s of stories.slice(0, 5)) console.log(`  [${s.sourcesCount} fuentes] ${s.title}`);
console.log('\nGuardado en data/raw-news.json');
