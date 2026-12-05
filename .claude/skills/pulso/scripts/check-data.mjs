/* =========================================================
   Comprobador del contenido de Pulso
   Revisa: js/data.js (curso), data/glossary.json (glosario),
   js/prompts.js (taller de prompts) y data/news.json (noticias).
   Uso (desde la carpeta pulso/):  node .claude/skills/pulso/scripts/check-data.mjs
   No modifica nada: solo lee y avisa. Sale con código 1 si hay ERRORES.
   ========================================================= */
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const root = process.cwd();
const run = (file, names) => vm.runInNewContext(`${readFileSync(`${root}/${file}`, 'utf8')}\n;({ ${names} })`, {});
const D = run('js/data.js', 'CATEGORIES, UNITS');
const P = run('js/prompts.js', 'PROMPT_TECHNIQUES, PROMPT_TEMPLATES, PROMPT_EXERCISES, PROMPT_CRITERIA');

const errors = [], warnings = [];
const err = m => errors.push(m), warn = m => warnings.push(m);

let G = { categories: [], terms: {} };
if (!existsSync(`${root}/data/glossary.json`)) err('falta data/glossary.json: ejecuta «npm run glossary»');
else G = JSON.parse(readFileSync(`${root}/data/glossary.json`, 'utf8'));
const termIds = new Set(Object.keys(G.terms));
const catIds = new Set(D.CATEGORIES.map(c => c.id));
const lessonIds = new Set();

// Marcado [[id|texto]] y etiquetas HTML permitidas en cualquier texto
const ALLOWED_TAG = /^<\/?(b|code)>$|^<br\s*\/?>$/;
function checkText(text, where, missingIsError = true) {
  if (typeof text !== 'string') return;
  for (const [, id] of text.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
    if (!termIds.has(id)) (missingIsError ? err : warn)(`${where}: el término [[${id}]] no existe en el glosario (se verá como texto normal)`);
  }
  for (const [tag] of text.matchAll(/<\/?[a-z][^>]*>/gi)) {
    if (!ALLOWED_TAG.test(tag)) warn(`${where}: la etiqueta ${tag} no está permitida (solo <b>, <code>, <br>); se mostrará como texto`);
  }
}
function walk(value, where, missingIsError) {
  if (typeof value === 'string') return checkText(value, where, missingIsError);
  if (Array.isArray(value)) return value.forEach((v, i) => walk(v, `${where}[${i}]`, missingIsError));
  if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) walk(v, `${where}.${k}`, missingIsError);
}

// Curso: unidades y lecciones
for (const u of D.UNITS) {
  if (!catIds.has(u.cat)) warn(`unidad ${u.id}: la categoría de color "${u.cat}" no existe en CATEGORIES`);
  for (const l of u.lessons) {
    if (lessonIds.has(l.id)) err(`lección ${l.id}: id repetido`);
    lessonIds.add(l.id);
    if (!l.id.startsWith(`${u.id}-`)) warn(`lección ${l.id}: lo habitual es que el id empiece por "${u.id}-"`);
    if (!l.cards?.length) err(`lección ${l.id}: no tiene secciones (cards)`);
    (l.quiz || []).forEach((q, i) => {
      const where = `lección ${l.id}, pregunta ${i + 1}`;
      if (!Array.isArray(q.options) || q.options.length < 2) err(`${where}: necesita al menos 2 opciones`);
      else if (!(q.answer >= 0 && q.answer < q.options.length)) err(`${where}: "answer" (${q.answer}) no apunta a ninguna opción`);
      else if (q.answer !== 0) warn(`${where}: por convención la correcta va primero (answer: 0); la app ya las baraja`);
      if (!q.explain) warn(`${where}: falta "explain"`);
    });
  }
}
walk(D.UNITS, 'UNITS');

// Glosario (los errores graves ya los detiene «npm run glossary»; aquí, los enlaces con el curso)
for (const [id, t] of Object.entries(G.terms)) {
  if (t.lesson && !lessonIds.has(t.lesson)) err(`término ${id}: "lesson" apunta a "${t.lesson}", que no existe`);
  for (const r of t.related || []) if (!termIds.has(r)) err(`término ${id}: "related" apunta a "${r}", que no existe`);
}

// Taller de prompts
const techIds = new Set();
for (const t of P.PROMPT_TECHNIQUES) {
  if (techIds.has(t.id)) err(`técnica ${t.id}: id repetido`);
  techIds.add(t.id);
  for (const f of ['title', 'summary', 'body', 'weak', 'strong']) if (!t[f]) err(`técnica ${t.id}: falta "${f}"`);
}
for (const c of P.PROMPT_CRITERIA) if (!techIds.has(c.technique)) err(`criterio ${c.id}: la técnica "${c.technique}" no existe`);
const tplIds = new Set();
for (const t of P.PROMPT_TEMPLATES) {
  if (tplIds.has(t.id)) err(`plantilla ${t.id}: id repetido`);
  tplIds.add(t.id);
  if (!/\{\{[^}]+\}\}/.test(t.prompt)) warn(`plantilla ${t.id}: no tiene huecos {{…}} para rellenar`);
}
for (const e of P.PROMPT_EXERCISES) {
  for (const f of ['title', 'scenario', 'goal', 'solution']) if (!e[f]) err(`ejercicio ${e.id}: falta "${f}"`);
  if (!e.checks?.length) err(`ejercicio ${e.id}: falta la lista "checks"`);
}

// Noticias generadas por la IA: solo avisos (la app ya las muestra de forma segura)
let newsCount = 0;
const newsFile = `${root}/data/news.json`;
if (existsSync(newsFile)) {
  try {
    const json = JSON.parse(readFileSync(newsFile, 'utf8'));
    const items = json.items || [];
    newsCount = items.length;
    for (const n of items) {
      if (!catIds.has(n.cat)) warn(`noticia ${n.id}: la categoría "${n.cat}" no existe`);
      for (const c of n.concepts || []) if (!termIds.has(c)) warn(`noticia ${n.id}: el término "${c}" no existe en el glosario`);
    }
    walk(items, 'news.json', false);
  } catch (e) { err(`data/news.json no es JSON válido: ${e.message}`); }
}

const total = D.UNITS.reduce((a, u) => a + u.lessons.length, 0);
console.log(`Pulso · ${D.UNITS.length} unidades, ${total} lecciones · ${termIds.size} términos · ${P.PROMPT_TECHNIQUES.length} técnicas, ${P.PROMPT_TEMPLATES.length} plantillas, ${P.PROMPT_EXERCISES.length} ejercicios · ${newsCount} noticias`);
for (const w of warnings) console.log(`  ⚠️  ${w}`);
for (const e of errors) console.log(`  ❌ ${e}`);
console.log(errors.length ? `\n${errors.length} error(es), ${warnings.length} aviso(s).` : `\n✓ Sin errores (${warnings.length} aviso(s)).`);
process.exit(errors.length ? 1 : 0);
