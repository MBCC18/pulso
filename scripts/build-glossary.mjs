/* =========================================================
   PULSO · Construir el glosario
   El glosario se escribe por categorías en content/glossary/*.json
   (más fácil de mantener) y este script lo une en data/glossary.json,
   que es lo que cargan la app y el resumidor de noticias.
   Además comprueba errores: ids repetidos, campos vacíos y
   términos relacionados que no existen.
   Uso: npm run glossary
   ========================================================= */
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../content/glossary/', import.meta.url);
const categories = JSON.parse(readFileSync(new URL('categorias.json', dir), 'utf8'));
const terms = {};
const errors = [];

for (const cat of categories) {
  let list;
  try { list = JSON.parse(readFileSync(new URL(`${cat.id}.json`, dir), 'utf8')); }
  catch (e) { errors.push(`${cat.id}.json: ${e.message}`); continue; }
  for (const t of list) {
    if (!/^[a-z0-9-]+$/.test(t.id || '')) errors.push(`${cat.id}: id no válido «${t.id}»`);
    if (terms[t.id]) errors.push(`id repetido «${t.id}» (en ${terms[t.id].cat} y ${cat.id})`);
    for (const f of ['term', 'short', 'long']) if (!t[f]) errors.push(`${t.id}: falta «${f}»`);
    terms[t.id] = { ...t, cat: cat.id };
  }
}

for (const t of Object.values(terms)) {
  for (const r of t.related || []) if (!terms[r]) errors.push(`${t.id}: relacionado inexistente «${r}»`);
}

if (errors.length) {
  console.error(`❌ ${errors.length} problema(s) en el glosario:\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}

// Orden alfabético estable (así los cambios en Git son fáciles de leer)
const sorted = Object.fromEntries(Object.entries(terms).sort(([, a], [, b]) => a.term.localeCompare(b.term, 'es')));
writeFileSync(new URL('../data/glossary.json', import.meta.url), JSON.stringify({ categories, terms: sorted }, null, 1));
const counts = categories.map(c => `${c.label}: ${Object.values(terms).filter(t => t.cat === c.id).length}`);
console.log(`✓ Glosario: ${Object.keys(terms).length} términos en ${categories.length} categorías\n  ${counts.join('\n  ')}`);
