/* =========================================================
   PULSO · Resumidor con IA (paso 2 del pipeline)
   Lee data/raw-news.json, elige las historias más importantes y
   pide a la IA que las convierta en tarjetas de Pulso en español.
   Guarda el resultado en data/news.json (lo que carga la app).

   Ahorro: si una historia ya se resumió antes, NO se vuelve a
   llamar a la IA (caché). Cada noticia se resume una sola vez.

   Uso: npm run summarize   (opcional: --max=10)
   ========================================================= */
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { chatJSON, PROVIDER, MODEL, RateLimitError, ConfigError } from './llm.mjs';
import { dedupe } from './dedupe.mjs';

const MAX = Number((process.argv.find(a => a.startsWith('--max=')) || '').split('=')[1]) || 10;
const KEEP_DAYS = 3; // las noticias resumidas se conservan 3 días
const RAW = new URL('../data/raw-news.json', import.meta.url);
const OUT = new URL('../data/news.json', import.meta.url);

/* Conceptos del glosario de la app (mismos ids que js/data.js) y
   palabras con las que se suelen nombrar en un texto. Sirven para
   subrayar automáticamente los términos tocables, sin gastar IA. */
const CONCEPTS = {
  llm: ['LLM', 'LLMs', 'modelos de lenguaje', 'modelo de lenguaje'],
  token: ['tokens', 'token'],
  'ventana-contexto': ['ventana de contexto'],
  prompt: ['prompts', 'prompt'],
  'prompt-sistema': ['prompt de sistema'],
  temperatura: ['temperatura'],
  alucinacion: ['alucinaciones', 'alucinación', 'alucina'],
  parametros: ['parámetros'],
  entrenamiento: ['entrenamiento', 'entrenar', 'entrenado'],
  inferencia: ['inferencia'],
  gpu: ['GPUs', 'GPU', 'chips', 'chip'],
  'fine-tuning': ['fine-tuning', 'ajuste fino'],
  rag: ['RAG'],
  embeddings: ['embeddings'],
  api: ['API', 'APIs'],
  agente: ['agentes', 'agente'],
  subagente: ['subagentes', 'subagente'],
  mcp: ['MCP'],
  skill: ['skills', 'skill'],
  'ia-local': ['IA local', 'en local'],
  'modelo-abierto': ['modelos abiertos', 'modelo abierto', 'código abierto', 'open source'],
  multimodal: ['multimodales', 'multimodal'],
  benchmark: ['benchmarks', 'benchmark'],
  razonamiento: ['razonamiento'],
  'vibe-coding': ['vibe coding'],
};
const CATEGORIES = ['modelos', 'empresas', 'chips', 'herramientas', 'regulacion', 'investigacion', 'dinero'];

/* ---------- El prompt (lo más importante de todo el pipeline) ---------- */
const SYSTEM = `Eres el editor jefe de Pulso, una app que explica las noticias de inteligencia artificial en español de España (tuteando) a personas que quieren aprender IA.

REGLAS
1. Usa SOLO los datos de la noticia que te doy. NO inventes cifras, fechas, nombres, citas ni detalles. Si un dato no aparece, no lo menciones.
2. En "context" y "explain" puedes usar conocimiento general sobre IA, pero nunca hechos nuevos sobre esta noticia concreta.
3. Escribe todo en español, aunque la fuente esté en inglés. Mantén los nombres propios de empresas y productos.
4. Frases cortas, claras y sin sensacionalismo.
5. PERSONAS REALES: no atribuyas delitos, acusaciones ni intenciones que la fuente no afirme de forma explícita. Usa «presunto/a» y atribuye a la fuente («según TechCrunch…»). Si dudas, omítelo.
6. No pongas nombres de personas que no aparezcan en el texto de la fuente.

CAMPOS
- title: titular en español, informativo, máximo 90 caracteres.
- category: una de ${CATEGORIES.join(', ')}.
- emoji: un único emoji que represente la noticia.
- importance: 3 = afecta a toda la industria o a millones de personas; 2 = relevante para quien sigue la IA; 1 = de nicho.
- hype: 0 a 100. 0 = hechos comprobados; 100 = promesas sin pruebas o mucho marketing.
- hypeNote: una frase que justifique el hype.
- bullets: exactamente 3 frases con lo esencial (máximo 25 palabras cada una).
- why: por qué le importa a alguien que aprende IA (1-2 frases).
- context: antecedentes generales para entenderla (1-2 frases).
- explain.principiante: explicación con una analogía cotidiana, sin tecnicismos (2-3 frases).
- explain.intermedio: explicación con los conceptos técnicos básicos (2-3 frases).
- explain.experto: implicaciones técnicas o de negocio (2-3 frases).
- concepts: de 1 a 3 ids del glosario relacionados con la noticia, elegidos de: ${Object.keys(CONCEPTS).join(', ')}.
- quiz: una pregunta para comprobar que se entendió la noticia, 3 opciones (solo una correcta), "answer" es el índice (0, 1 o 2) de la correcta y "explain" explica por qué.`;

const SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    category: { type: 'string', enum: CATEGORIES },
    emoji: { type: 'string' },
    importance: { type: 'integer', minimum: 1, maximum: 3 },
    hype: { type: 'integer', minimum: 0, maximum: 100 },
    hypeNote: { type: 'string' },
    bullets: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 3 },
    why: { type: 'string' },
    context: { type: 'string' },
    explain: {
      type: 'object',
      properties: { principiante: { type: 'string' }, intermedio: { type: 'string' }, experto: { type: 'string' } },
      required: ['principiante', 'intermedio', 'experto'],
    },
    concepts: { type: 'array', items: { type: 'string', enum: Object.keys(CONCEPTS) }, minItems: 1, maxItems: 3 },
    quiz: {
      type: 'object',
      properties: {
        q: { type: 'string' },
        options: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 3 },
        answer: { type: 'integer', minimum: 0, maximum: 2 },
        explain: { type: 'string' },
      },
      required: ['q', 'options', 'answer', 'explain'],
    },
  },
  required: ['title', 'category', 'emoji', 'importance', 'hype', 'hypeNote', 'bullets', 'why', 'context', 'explain', 'concepts', 'quiz'],
};

function storyPrompt(s) {
  const others = s.coverage.filter(c => c.link !== s.link).map(c => `- ${c.source}: ${c.title}`).join('\n');
  return `NOTICIA
Fuente principal: ${s.source} (${s.sourceType})
Titular original: ${s.title}
Fecha: ${s.published || 'desconocida'}
Texto disponible: ${s.snippet || '(solo el titular)'}
${others ? `\nOtros medios que la cubren:\n${others}` : ''}

Convierte esta noticia en una tarjeta de Pulso siguiendo las reglas.`;
}

/* ---------- Utilidades ---------- */
const idOf = link => 'r' + createHash('sha1').update(link).digest('hex').slice(0, 10);
const words = s => String(s).split(/\s+/).filter(Boolean).length;
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* Subraya la primera aparición de cada concepto en los textos: [[id|palabra]] */
function linkConcepts(card) {
  const used = new Set();
  const link = text => {
    let out = String(text);
    for (const id of card.concepts) {
      if (used.has(id)) continue;
      for (const alias of CONCEPTS[id] || []) {
        const re = new RegExp(`(^|[^\\p{L}\\[|])(${escRe(alias)})(?![\\p{L}\\]])`, 'iu');
        if (re.test(out)) {
          out = out.replace(re, (m, pre, word) => `${pre}[[${id}|${word}]]`);
          used.add(id);
          break;
        }
      }
    }
    return out;
  };
  card.bullets = card.bullets.map(link);
  card.why = link(card.why);
  card.context = link(card.context);
  for (const k of Object.keys(card.explain)) card.explain[k] = link(card.explain[k]);
  return card;
}

/* Comprueba y corrige lo que devuelve la IA (los modelos pequeños a veces fallan). */
function validate(c) {
  const str = v => (typeof v === 'string' ? v.trim() : '');
  const card = {
    title: str(c.title),
    cat: CATEGORIES.includes(c.category) ? c.category : 'modelos',
    emoji: (/[<>&"'`=\w]/.test(str(c.emoji)) ? '' : str(c.emoji).slice(0, 4)) || '📰', // solo emojis, nunca código
    importance: Math.min(3, Math.max(1, Math.round(Number(c.importance) || 1))),
    hype: Math.min(100, Math.max(0, Math.round(Number(c.hype) || 50))),
    hypeNote: str(c.hypeNote),
    bullets: (Array.isArray(c.bullets) ? c.bullets : []).map(str).filter(Boolean).slice(0, 3),
    why: str(c.why),
    context: str(c.context),
    explain: {
      principiante: str(c.explain?.principiante),
      intermedio: str(c.explain?.intermedio),
      experto: str(c.explain?.experto),
    },
    concepts: [...new Set((c.concepts || []).filter(id => CONCEPTS[id]))].slice(0, 3),
    quiz: {
      q: str(c.quiz?.q),
      // Quitamos letras tipo "A. " que a veces añade el modelo (la app pone las suyas)
      options: (c.quiz?.options || []).map(o => str(o).replace(/^[A-Da-d1-4][.)\-:]\s+/, '')).filter(Boolean).slice(0, 3),
      answer: Number(c.quiz?.answer),
      explain: str(c.quiz?.explain),
    },
  };
  const problems = [];
  if (!card.title) problems.push('sin título');
  if (card.bullets.length < 2) problems.push('pocos puntos clave');
  if (!card.explain.principiante || !card.explain.intermedio || !card.explain.experto) problems.push('falta alguna explicación');
  if (card.quiz.options.length !== 3 || ![0, 1, 2].includes(card.quiz.answer) || !card.quiz.q) problems.push('quiz incorrecto');
  if (!card.concepts.length) card.concepts = ['llm'];
  return { card, problems };
}

/* =========================================================
   VERIFICACIÓN (las IA pequeñas a veces inventan datos)
   ========================================================= */
const normTxt = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const sourceText = s => [s.source, s.title, s.snippet, ...s.coverage.map(c => `${c.source}: ${c.title}`)].join(' ');
const SENSITIVE = /\b(espion\w*|spy|acusa\w*|accus\w*|demanda\w*|lawsuit|sued|fraude|fraud|delito|crimen|crime|escandalo|scandal|arrest\w*|detenid\w*|condena\w*|muerte|death|suicid\w*|abuso|abuse)\b/;
const NAME_OK = new Set(['ia', 'eeuu', 'ee', 'uu', 'ue', 'internet', 'europa', 'china', 'gobierno']);

/* Defensa 1 (gratis, sin IA): nombres propios que no están en la fuente. */
function unknownNames(card, story) {
  const src = normTxt(sourceText(story));
  const text = [card.title, ...card.bullets, card.why, card.hypeNote].join(' ');
  // Palabras en mayúscula que NO empiezan frase (las que siguen a una minúscula o coma)
  const names = text.match(/(?<=[\p{Ll},;:)]\s)\p{Lu}[\p{L}\d-]{2,}/gu) || [];
  return [...new Set(names)].filter(n => !NAME_OK.has(normTxt(n)) && !src.includes(normTxt(n)));
}

/* Defensa 2: una segunda llamada a la IA que actúa de verificador. */
const VERIFY_SYSTEM = `Eres el verificador de datos de Pulso. Comparas una tarjeta-resumen con el texto de la fuente y detectas afirmaciones que NO están respaldadas por la fuente o que la distorsionan: nombres, cifras, fechas, acusaciones, quién hizo qué a quién.
Sé muy estricto con las personas reales: atribuir un delito, una acusación o una intención que la fuente no afirma es un error grave.
Las analogías y las explicaciones generales sobre cómo funciona la IA están permitidas.
Si todo está respaldado, devuelve supported=true y problems vacío. Si no, supported=false y una lista breve de problemas concretos.`;
const VERIFY_SCHEMA = {
  type: 'object',
  properties: { supported: { type: 'boolean' }, problems: { type: 'array', items: { type: 'string' } } },
  required: ['supported', 'problems'],
};
async function verify(card, story) {
  const res = await chatJSON({
    system: VERIFY_SYSTEM,
    schema: VERIFY_SCHEMA,
    temperature: 0,
    user: `FUENTE\n${sourceText(story)}\n\nTARJETA\nTítulo: ${card.title}\nPuntos clave:\n- ${card.bullets.join('\n- ')}\nPor qué importa: ${card.why}\nNota de hype: ${card.hypeNote}\n\n¿Está todo respaldado por la fuente?`,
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
let calls = 0;
let created = 0;
let failed = 0;
let quotaExhausted = false;
let fatalError = null;

for (const [n, s] of chosen.entries()) {
  if (quotaExhausted || fatalError) {
    // Sin cuota: conservamos la versión anterior si existía y seguimos
    const id = idOf(s.link);
    if (cache.has(id)) fresh.push({ ...cache.get(id), sources: s.sourcesCount, coverage: s.coverage });
    continue;
  }
  const id = idOf(s.link);
  const label = `[${n + 1}/${chosen.length}]`;
  if (cache.has(id)) {
    fresh.push({ ...cache.get(id), sources: s.sourcesCount, coverage: s.coverage });
    console.log(`${label} ♻️  ya resumida: ${s.title.slice(0, 70)}`);
    continue;
  }
  const t0 = Date.now();
  let result = null;
  let feedback = '';
  for (let attempt = 1; attempt <= 3 && !result; attempt++) {
    try {
      calls++;
      const prompt = storyPrompt(s) + (feedback ? `\n\nTu intento anterior tenía estos errores. Corrígelos y elimina todo lo que no esté en la fuente:\n${feedback}` : '');
      const { card, problems } = validate(await chatJSON({ system: SYSTEM, user: prompt, schema: SCHEMA }));
      if (problems.length) throw new Error(problems.join(', '));
      const names = unknownNames(card, s);
      if (names.length) { feedback = `- Nombres que no aparecen en la fuente: ${names.join(', ')}`; throw new Error(`nombres inventados: ${names.join(', ')}`); }
      calls++;
      const issues = await verify(card, s);
      if (issues.length) { feedback = issues.map(p => `- ${p}`).join('\n'); throw new Error(`verificador: ${issues.join(' | ').slice(0, 160)}`); }
      result = card;
    } catch (e) {
      if (e instanceof RateLimitError) {
        console.log(`${label} 🛑 Se agotó el límite gratuito de ${PROVIDER} por ahora. Guardo lo que hay y paro (no se cobra nada).`);
        quotaExhausted = true;
        break;
      }
      if (e instanceof ConfigError) {
        console.log(`${label} ❌ ${e.message}`);
        fatalError = e.message;
        break;
      }
      console.log(`${label} ⚠️  intento ${attempt}: ${e.message}`);
    }
  }
  if (quotaExhausted || fatalError) continue;
  if (!result) { failed++; console.log(`${label} ✗ descartada (no superó la verificación): ${s.title.slice(0, 70)}`); continue; }
  created++;
  const text = [result.bullets.join(' '), result.why, result.context].join(' ');
  // Temas delicados: la app mostrará un aviso para leer la fuente antes de sacar conclusiones
  result.sensitive = SENSITIVE.test(normTxt(`${result.title} ${text} ${s.title}`));
  fresh.push(linkConcepts({
    id,
    ...result,
    link: s.link,
    source: s.source,
    sources: s.sourcesCount,
    published: s.published,
    readMin: Math.max(2, Math.round(words(text) / 120) + 1),
    originalTitle: s.title,
    coverage: s.coverage,
    ai: { provider: PROVIDER, model: MODEL },
  }));
  console.log(`${label} ✓ ${((Date.now() - t0) / 1000).toFixed(0)} s · ${result.emoji} ${result.title}`);
}

// Conservar las resumidas en los últimos días que no han salido en esta tanda
const cutoff = Date.now() - KEEP_DAYS * 86400000;
const freshIds = new Set(fresh.map(i => i.id));
const kept = previous.items.filter(i => !freshIds.has(i.id) && i.published && new Date(i.published) >= cutoff);

const items = dedupe([...fresh, ...kept]);
if (items.length < fresh.length + kept.length) console.log(`🧹 ${fresh.length + kept.length - items.length} noticias repetidas eliminadas`);
await writeFile(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), provider: PROVIDER, model: MODEL, items }, null, 2));
const reused = fresh.length - created;
console.log(`\n${created} noticias nuevas · ${reused} ya resumidas (caché) · ${failed} descartadas · ${kept.length} conservadas · ${calls} llamadas a la IA`);
console.log('Guardado en data/news.json');

// Resumen visible en la página de la ejecución de GitHub Actions
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFile } = await import('node:fs/promises');
  await appendFile(process.env.GITHUB_STEP_SUMMARY, [
    `## 📰 Pulso · actualización de noticias`,
    `| IA | Nuevas | Desde caché | Descartadas | Llamadas a la IA |`,
    `|---|---|---|---|---|`,
    `| ${PROVIDER} · ${MODEL} | ${created} | ${reused} | ${failed} | ${calls} |`,
    quotaExhausted ? `\n> 🛑 Se agotó el límite gratuito: se conservan las noticias anteriores. No se cobra nada.` : '',
    fatalError ? `\n> ❌ **Error de configuración:** ${fatalError.replace(/\n/g, ' ')}` : '',
    '',
  ].join('\n'));
}

// Si la IA falló en TODAS las noticias nuevas (por ejemplo, clave incorrecta), marcamos error
// para que GitHub lo muestre en rojo y te avise por correo.
if (fatalError || (failed > 0 && created === 0 && !quotaExhausted)) {
  console.error('\n❌ La IA no pudo resumir ninguna noticia nueva. Revisa la clave o el modelo.');
  process.exitCode = 1;
}
