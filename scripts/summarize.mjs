/* =========================================================
   PULSO · Redactor con IA (paso 2 del pipeline)
   Lee data/raw-news.json, elige las historias más importantes,
   descarga el artículo original y pide a la IA que redacte una
   noticia propia en español: resumen, desarrollo, contexto,
   explicación por niveles y grado de confirmación.
   Guarda el resultado en data/news.json (lo que carga la app).

   Ahorro: una historia ya redactada no se vuelve a enviar a la IA.
   Uso: npm run summarize   (opciones: --max=10  --out=ruta.json)
   ========================================================= */
import { readFile, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { chatJSON, PROVIDER, MODEL, RateLimitError, ConfigError } from './llm.mjs';
import { dedupe } from './dedupe.mjs';
import { SOURCES } from './sources.mjs';

const arg = name => (process.argv.find(a => a.startsWith(`--${name}=`)) || '').split('=').slice(1).join('=');
const MAX = Number(arg('max')) || 10;
const KEEP_DAYS = 3;          // las noticias se conservan 3 días
const SCHEMA_VERSION = 2;     // súbelo si cambia la estructura y quieres regenerar las noticias en portada
const ARTICLE_CHARS = 6000;   // texto del artículo que se envía a la IA (controla el gasto de tokens)
const RAW = new URL('../data/raw-news.json', import.meta.url);
const OUT = arg('out') ? pathToFileURL(resolve(arg('out'))) : new URL('../data/news.json', import.meta.url);
const CATEGORIES = ['modelos', 'empresas', 'chips', 'herramientas', 'regulacion', 'investigacion', 'dinero'];
const EVIDENCE = ['confirmado', 'anuncio', 'informe', 'analisis', 'rumor'];

/* ---------- Glosario: los mismos términos que ve la app ---------- */
const GLOSSARY = JSON.parse(readFileSync(new URL('../data/glossary.json', import.meta.url), 'utf8')).terms;
const normTxt = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const CORE_TERMS = ['llm', 'agente', 'modelo-abierto', 'gpu', 'inferencia', 'entrenamiento', 'benchmark', 'api', 'alucinacion', 'multimodal'];

/* Formas con las que se nombra cada término (en español y en inglés) */
const termKeys = id => {
  const t = GLOSSARY[id];
  return [t.term.replace(/\s*\(.*\)\s*/, ''), t.en, ...(t.aliases || [])].filter(k => k && k.length >= 3);
};
/* Términos del glosario que aparecen en un texto (sin gastar IA) */
function candidateTerms(text) {
  const t = ` ${normTxt(text).replace(/[^a-z0-9ñ]+/g, ' ')} `;
  const found = Object.keys(GLOSSARY).filter(id => termKeys(id).some(k => t.includes(` ${normTxt(k).replace(/[^a-z0-9ñ]+/g, ' ').trim()} `)));
  return [...new Set([...found, ...CORE_TERMS])].slice(0, 40);
}

/* ---------- Descargar el artículo original ---------- */
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const decode = s => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
const stripHtml = s => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

async function fetchArticle(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'PulsoNewsReader/0.3 (proyecto educativo)', Accept: 'text/html' } });
    if (!res.ok) return '';
    let html = await res.text();
    html = html.replace(/<(script|style|noscript|svg|nav|footer|header|aside|form)[\s\S]*?<\/\1>/gi, ' ');
    const article = (html.match(/<article[\s\S]*?<\/article>/i) || [html])[0];
    const paragraphs = (article.match(/<p[\s>][\s\S]*?<\/p>/gi) || []).map(stripHtml).filter(p => p.length > 60);
    return paragraphs.join('\n').slice(0, ARTICLE_CHARS);
  } catch { return ''; } finally { clearTimeout(timer); }
}

/* ---------- El prompt del redactor ---------- */
const SYSTEM = `Eres redactor jefe de Pulso, una publicación que explica la actualidad de la inteligencia artificial en español de España a personas que quieren entenderla y aprender. Escribes con rigor, claridad y sin sensacionalismo, como una buena publicación de divulgación tecnológica.

REGLAS
1. Usa SOLO los datos de la fuente. No inventes cifras, fechas, nombres, citas ni detalles. Si un dato no aparece, no lo menciones.
2. Redacta con tus propias palabras. No copies frases del artículo original.
3. En «context» y «explain» puedes usar conocimiento general sobre IA, pero nunca hechos nuevos sobre esta noticia.
4. Todo en español de España, aunque la fuente esté en inglés. Mantén los nombres propios de empresas y productos.
5. Tono sobrio y profesional: frases claras, sin exclamaciones, sin adjetivos grandilocuentes ni coloquialismos.
6. PERSONAS REALES: no atribuyas delitos, acusaciones ni intenciones que la fuente no afirme de forma explícita. Usa «presunto/a» y atribuye a la fuente («según TechCrunch…»). Si dudas, omítelo.
7. No incluyas nombres de personas que no aparezcan en la fuente.

CAMPOS
- title: titular informativo en español, máximo 90 caracteres, sin dos puntos innecesarios.
- dek: subtítulo de una o dos frases que amplía el titular con el dato más relevante.
- category: una de ${CATEGORIES.join(', ')}.
- importance: 3 = afecta a toda la industria o a millones de personas; 2 = relevante para quien sigue la IA; 1 = de nicho.
- evidence: grado de confirmación de lo que se cuenta. confirmado = hechos verificables o documentos públicos; anuncio = lo afirma la propia empresa y aún no está verificado; informe = lo publica un medio a partir de sus fuentes; analisis = opinión o interpretación; rumor = filtración o especulación.
- evidenceNote: una frase que justifique ese grado de confirmación.
- bullets: exactamente 3 puntos clave, de 25 palabras como máximo cada uno.
- body: entre 2 y 4 párrafos (de 40 a 90 palabras cada uno) que cuenten qué ha pasado, con los detalles concretos de la fuente, en orden de importancia.
- why: por qué importa, para quien sigue o aprende IA (2 o 3 frases).
- context: antecedentes generales necesarios para entenderla (2 o 3 frases).
- watch: qué conviene vigilar a partir de ahora: próximos pasos, dudas abiertas o qué falta por confirmar (1 o 2 frases).
- explain.principiante: explicación con una analogía cotidiana y sin tecnicismos (2 o 3 frases).
- explain.intermedio: explicación con los conceptos técnicos básicos (2 o 3 frases).
- explain.experto: implicaciones técnicas, de mercado o regulatorias (2 o 3 frases).
- concepts: de 1 a 4 identificadores de términos del glosario directamente relacionados con la noticia, elegidos SOLO de la lista que se te da.`;

const SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' }, dek: { type: 'string' },
    category: { type: 'string', enum: CATEGORIES },
    importance: { type: 'integer', minimum: 1, maximum: 3 },
    evidence: { type: 'string', enum: EVIDENCE }, evidenceNote: { type: 'string' },
    bullets: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 3 },
    body: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 4 },
    why: { type: 'string' }, context: { type: 'string' }, watch: { type: 'string' },
    explain: {
      type: 'object',
      properties: { principiante: { type: 'string' }, intermedio: { type: 'string' }, experto: { type: 'string' } },
      required: ['principiante', 'intermedio', 'experto'],
    },
    concepts: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 4 },
  },
  required: ['title', 'dek', 'category', 'importance', 'evidence', 'evidenceNote', 'bullets', 'body', 'why', 'context', 'watch', 'explain', 'concepts'],
};

function storyPrompt(s, candidates) {
  const others = s.coverage.filter(c => c.link !== s.link).map(c => `- ${c.source}: ${c.title}`).join('\n');
  return `NOTICIA
Fuente principal: ${s.source} (${s.sourceType})
Titular original: ${s.title}
Fecha: ${s.published || 'desconocida'}
${others ? `Otros medios que la cubren:\n${others}\n` : ''}
<articulo>
${s.article || s.snippet || '(solo el titular)'}
</articulo>

Términos del glosario disponibles para «concepts»: ${candidates.join(', ')}

Redacta la noticia de Pulso siguiendo las reglas.`;
}

/* ---------- Utilidades ---------- */
const idOf = link => 'r' + createHash('sha1').update(link).digest('hex').slice(0, 10);
const words = s => String(s).split(/\s+/).filter(Boolean).length;
const str = v => (typeof v === 'string' ? v.trim() : '');

/* Enlaza al glosario la primera aparición de cada término: [[id|palabra]] */
function linkConcepts(card) {
  const used = new Set();
  const link = text => {
    let out = String(text);
    for (const id of card.concepts) {
      if (used.has(id)) continue;
      for (const alias of (GLOSSARY[id].aliases || [])) {
        const re = new RegExp(`(^|[^\\p{L}\\[|])(${escRe(alias)})(?![\\p{L}\\]])`, 'iu');
        if (re.test(out)) { out = out.replace(re, (m, pre, word) => `${pre}[[${id}|${word}]]`); used.add(id); break; }
      }
    }
    return out;
  };
  card.bullets = card.bullets.map(link);
  card.body = card.body.map(link);
  card.why = link(card.why);
  card.context = link(card.context);
  card.watch = link(card.watch);
  for (const k of Object.keys(card.explain)) card.explain[k] = link(card.explain[k]);
  return card;
}

/* Comprueba y corrige lo que devuelve la IA */
function validate(c, candidates) {
  const card = {
    title: str(c.title), dek: str(c.dek),
    cat: CATEGORIES.includes(c.category) ? c.category : 'modelos',
    importance: Math.min(3, Math.max(1, Math.round(Number(c.importance) || 1))),
    evidence: EVIDENCE.includes(c.evidence) ? c.evidence : 'informe',
    evidenceNote: str(c.evidenceNote),
    bullets: (Array.isArray(c.bullets) ? c.bullets : []).map(str).filter(Boolean).slice(0, 3),
    body: (Array.isArray(c.body) ? c.body : []).map(str).filter(Boolean).slice(0, 4),
    why: str(c.why), context: str(c.context), watch: str(c.watch),
    explain: { principiante: str(c.explain?.principiante), intermedio: str(c.explain?.intermedio), experto: str(c.explain?.experto) },
    concepts: [...new Set((c.concepts || []).filter(id => GLOSSARY[id] && candidates.includes(id)))].slice(0, 4),
  };
  const problems = [];
  if (!card.title) problems.push('sin título');
  if (!card.dek) problems.push('sin subtítulo');
  if (card.bullets.length < 3) problems.push('faltan puntos clave');
  if (card.body.length < 2) problems.push('el desarrollo necesita al menos 2 párrafos');
  if (!card.explain.principiante || !card.explain.intermedio || !card.explain.experto) problems.push('falta alguna explicación');
  if (!card.concepts.length) card.concepts = candidates.slice(0, 1);
  return { card, problems };
}

/* =========================================================
   VERIFICACIÓN (los modelos a veces inventan o distorsionan)
   ========================================================= */
const sourceText = s => [s.source, s.title, s.article || s.snippet, ...s.coverage.map(c => `${c.source}: ${c.title}`)].join('\n');
const SENSITIVE = /\b(espion\w*|spy|acusa\w*|accus\w*|demanda\w*|lawsuit|sued|fraude|fraud|delito|crimen|crime|escandalo|scandal|arrest\w*|detenid\w*|condena\w*|muerte|death|suicid\w*|abuso|abuse)\b/;
const NAME_OK = new Set(['ia', 'eeuu', 'ee', 'uu', 'ue', 'internet', 'europa', 'china', 'gobierno', 'pulso']);

/* Defensa 1 (gratis, sin IA): nombres propios que no aparecen literalmente en la fuente.
   No descarta por sí sola, porque muchos son traducciones («Estados Unidos» por «U.S.»);
   se los pasa al verificador como pistas para que los revise con criterio. */
function unknownNames(card, story) {
  const src = normTxt(sourceText(story));
  const text = [card.title, card.dek, ...card.bullets, ...card.body, card.why, card.watch, card.evidenceNote].join(' ');
  const names = text.match(/(?<=[\p{Ll},;:)]\s)\p{Lu}[\p{L}\d-]{2,}/gu) || [];
  return [...new Set(names)].filter(n => !NAME_OK.has(normTxt(n)) && !src.includes(normTxt(n)));
}

/* Defensa 2: un segundo modelo contrasta cada afirmación con la fuente */
const VERIFY_SYSTEM = `Eres el verificador de datos de Pulso. Comparas una noticia redactada con el texto de la fuente y detectas afirmaciones que NO están respaldadas por la fuente o que la distorsionan: nombres, cifras, fechas, acusaciones, quién hizo qué a quién.
Sé muy estricto con las personas reales: atribuir un delito, una acusación o una intención que la fuente no afirma es un error grave.
Las analogías y las explicaciones generales sobre cómo funciona la IA están permitidas. Las diferencias de redacción que no cambian el sentido no son errores.
Si todo está respaldado, devuelve supported=true y problems vacío. Si no, supported=false y una lista breve de problemas concretos.`;
const VERIFY_SCHEMA = { type: 'object', properties: { supported: { type: 'boolean' }, problems: { type: 'array', items: { type: 'string' } } }, required: ['supported', 'problems'] };

async function verify(card, story, names = []) {
  const hint = names.length ? `\n\nATENCIÓN: estos nombres de la noticia no aparecen literalmente en la fuente: ${names.join(', ')}. Pueden ser traducciones correctas; si alguno es una persona, empresa o dato inventado, señálalo como problema.` : '';
  const res = await chatJSON({
    system: VERIFY_SYSTEM, schema: VERIFY_SCHEMA, temperature: 0,
    user: `FUENTE\n${sourceText(story).slice(0, 5000)}${hint}\n\nNOTICIA REDACTADA\nTitular: ${card.title}\nSubtítulo: ${card.dek}\nPuntos clave:\n- ${card.bullets.join('\n- ')}\nDesarrollo:\n${card.body.join('\n')}\nPor qué importa: ${card.why}\nQué vigilar: ${card.watch}\nGrado de confirmación: ${card.evidence} (${card.evidenceNote})\n\n¿Está todo respaldado por la fuente?`,
  });
  return res.supported && !(res.problems || []).length ? [] : (res.problems || ['afirmaciones no respaldadas']);
}

/* ---------- Elegir las historias más importantes ---------- */
function score(s) {
  const hours = s.published ? (Date.now() - new Date(s.published)) / 3.6e6 : 48;
  return s.sourcesCount * 3 + (s.sourceType === 'oficial' ? 2 : 0) + (hours < 12 ? 2 : hours < 24 ? 1 : 0);
}

/* ---------- Programa principal ---------- */
const raw = JSON.parse(await readFile(RAW, 'utf8'));
let previous = { items: [] };
try { previous = JSON.parse(await readFile(OUT, 'utf8')); } catch { /* primera vez */ }

const cache = new Map(previous.items.map(i => [i.id, i]));
const chosen = [...raw.stories].sort((a, b) => score(b) - score(a)).slice(0, MAX);

console.log(`IA: ${PROVIDER} · modelo ${MODEL} · ${chosen.length} historias\n`);
const fresh = [];
let calls = 0, created = 0, failed = 0, fullArticles = 0;
let quotaExhausted = false, fatalError = null;

for (const [n, s] of chosen.entries()) {
  const id = idOf(s.link);
  const label = `[${n + 1}/${chosen.length}]`;
  const cached = cache.get(id);
  const reuse = () => fresh.push({ ...cached, sources: s.sourcesCount, coverage: s.coverage });
  if (cached && (cached.schema >= SCHEMA_VERSION || quotaExhausted || fatalError)) {
    reuse();
    console.log(`${label} ♻️  ya redactada: ${s.title.slice(0, 70)}`);
    continue;
  }
  if (quotaExhausted || fatalError) continue;

  const t0 = Date.now();
  s.article = await fetchArticle(s.link);
  if (s.article.length < (s.snippet || '').length) s.article = '';
  if (s.article) fullArticles++;
  const candidates = candidateTerms(`${s.title} ${s.article || s.snippet}`);

  let result = null;
  let feedback = '';
  for (let attempt = 1; attempt <= 3 && !result; attempt++) {
    try {
      calls++;
      const prompt = storyPrompt(s, candidates) + (feedback ? `\n\nTu intento anterior tenía estos errores. Corrígelos y elimina todo lo que no esté en la fuente:\n${feedback}` : '');
      const { card, problems } = validate(await chatJSON({ system: SYSTEM, user: prompt, schema: SCHEMA }), candidates);
      if (problems.length) { feedback = problems.map(p => `- ${p}`).join('\n'); throw new Error(problems.join(', ')); }
      calls++;
      const issues = await verify(card, s, unknownNames(card, s));
      if (issues.length) { feedback = issues.map(p => `- ${p}`).join('\n'); throw new Error(`verificador: ${issues.join(' | ').slice(0, 160)}`); }
      result = card;
    } catch (e) {
      if (e instanceof RateLimitError) { console.log(`${label} 🛑 Se agotó el límite gratuito de ${PROVIDER} por ahora. Guardo lo que hay y paro (no se cobra nada).`); quotaExhausted = true; break; }
      if (e instanceof ConfigError) { console.log(`${label} ❌ ${e.message}`); fatalError = e.message; break; }
      console.log(`${label} ⚠️  intento ${attempt}: ${e.message}`);
    }
  }
  if (!result) {
    if (cached) { reuse(); continue; }             // si había una versión anterior, se conserva
    if (!quotaExhausted && !fatalError) { failed++; console.log(`${label} ✗ descartada (no superó la verificación): ${s.title.slice(0, 70)}`); }
    continue;
  }
  created++;
  const allText = [result.dek, ...result.bullets, ...result.body, result.why, result.context, result.watch].join(' ');
  result.sensitive = SENSITIVE.test(normTxt(`${result.title} ${allText} ${s.title}`));
  fresh.push(linkConcepts({
    id, schema: SCHEMA_VERSION, ...result,
    link: s.link, source: s.source, sources: s.sourcesCount, published: s.published,
    readMin: Math.max(2, Math.round(words(allText) / 200) + 1),
    originalTitle: s.title, coverage: s.coverage, fullArticle: !!s.article,
    ai: { provider: PROVIDER, model: MODEL },
  }));
  console.log(`${label} ✓ ${((Date.now() - t0) / 1000).toFixed(0)} s · ${s.article ? 'artículo completo' : 'solo extracto'} · ${result.title}`);
}

// Conservar las de los últimos días que no han salido en esta tanda
const cutoff = Date.now() - KEEP_DAYS * 86400000;
const freshIds = new Set(fresh.map(i => i.id));
const kept = previous.items.filter(i => !freshIds.has(i.id) && i.published && new Date(i.published) >= cutoff);

const items = dedupe([...fresh, ...kept]);
if (items.length < fresh.length + kept.length) console.log(`🧹 ${fresh.length + kept.length - items.length} noticias repetidas eliminadas`);
const sourcesList = SOURCES.map(({ name, type }) => ({ name, type }));
await writeFile(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), provider: PROVIDER, model: MODEL, sourcesList, items }, null, 2));
const reused = fresh.length - created;
console.log(`\n${created} nuevas (${fullArticles} con artículo completo) · ${reused} reutilizadas · ${failed} descartadas · ${kept.length} conservadas · ${calls} llamadas a la IA`);
console.log(`Guardado en ${OUT.pathname}`);

// Resumen visible en la página de la ejecución de GitHub Actions
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFile } = await import('node:fs/promises');
  await appendFile(process.env.GITHUB_STEP_SUMMARY, [
    `## Pulso · actualización de noticias`,
    `| IA | Nuevas | Con artículo completo | Reutilizadas | Descartadas | Llamadas a la IA |`,
    `|---|---|---|---|---|---|`,
    `| ${PROVIDER} · ${MODEL} | ${created} | ${fullArticles} | ${reused} | ${failed} | ${calls} |`,
    quotaExhausted ? `\n> Se agotó el límite gratuito: se conservan las noticias anteriores. No se cobra nada.` : '',
    fatalError ? `\n> **Error de configuración:** ${fatalError.replace(/\n/g, ' ')}` : '',
    '',
  ].join('\n'));
}

// Si la IA falló en TODAS las noticias nuevas (por ejemplo, clave incorrecta), marcamos error
if (fatalError || (failed > 0 && created === 0 && !quotaExhausted)) {
  console.error('\n❌ La IA no pudo redactar ninguna noticia nueva. Revisa la clave o el modelo.');
  process.exitCode = 1;
}
