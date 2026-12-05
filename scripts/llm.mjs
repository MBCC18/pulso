/* =========================================================
   PULSO · Conector de IA
   Una sola función, chatJSON(), que habla con el proveedor elegido.
   Cambiar de proveedor = cambiar la variable PULSO_AI (sin tocar código).

     ollama  (por defecto) → IA local en tu PC. Gratis y sin límites.
     groq                 → plan gratuito en la nube. Necesita GROQ_API_KEY.
     gemini               → plan gratuito de Google. Necesita GEMINI_API_KEY.

   Las claves van en variables de entorno o en un archivo .env (que Git ignora).
   ⚠️ groq y gemini están preparados pero aún sin probar con una clave real.
   ========================================================= */
import { readFileSync, existsSync } from 'node:fs';

// Carga .env si existe (formato CLAVE=valor), sin dependencias externas.
const envFile = new URL('../.env', import.meta.url);
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

export const PROVIDER = process.env.PULSO_AI || 'ollama';
const MODELS = {
  ollama: process.env.OLLAMA_MODEL || 'gemma3:4b',
  // Los proveedores retiran modelos cada pocos meses: si falla, consulta
  // https://console.groq.com/docs/deprecations y cambia GROQ_MODEL (sin tocar código).
  groq: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
  gemini: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
};
export const MODEL = MODELS[PROVIDER];

/* Los planes gratuitos limitan cuántas peticiones por minuto puedes hacer.
   Esperamos un poco entre llamadas y, si aun así nos frenan (error 429),
   esperamos lo que diga el servidor y reintentamos. Nunca se paga más:
   como mucho, va más lento. */
// Groq gratis limita los tokens por minuto: ~20 s entre llamadas evita los frenazos.
const MIN_GAP_MS = Number(process.env.PULSO_DELAY_MS) || ({ ollama: 0, groq: 20000, gemini: 6000 }[PROVIDER] ?? 5000);
let lastCall = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));

export class RateLimitError extends Error {
  constructor(provider, retryAfter, body) {
    super(`${provider}: límite del plan gratuito alcanzado (429)`);
    this.retryAfter = retryAfter;
    this.body = body;
  }
}

/**
 * Pide al modelo una respuesta en JSON y la devuelve ya convertida en objeto.
 * @param {{system: string, user: string, schema: object, temperature?: number}} opts
 */
export async function chatJSON(opts) {
  const call = { ollama, groq, gemini }[PROVIDER];
  if (!call) throw new Error(`Proveedor desconocido: ${PROVIDER}`);
  const o = { temperature: 0.2, ...opts };
  for (let attempt = 1; ; attempt++) {
    const wait = lastCall + MIN_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    try {
      return await call(o);
    } catch (e) {
      if (!(e instanceof RateLimitError) || attempt >= 4) throw e;
      const secs = Math.min(90, Math.max(5, e.retryAfter || 20 * attempt));
      console.log(`   ⏳ límite por minuto alcanzado: espero ${secs} s y reintento…`);
      await sleep(secs * 1000);
    }
  }
}

/* Errores de configuración (clave mala, modelo retirado…): no tiene sentido reintentar. */
export class ConfigError extends Error {}

async function checkResponse(res, provider) {
  if (res.status === 429) {
    throw new RateLimitError(provider, Number(res.headers.get('retry-after')) || 0, await res.text());
  }
  if ([401, 403, 404].includes(res.status) || (res.status === 400 && /model/i.test(await res.clone().text()))) {
    throw new ConfigError(`${provider} respondió ${res.status} (¿clave o modelo incorrectos?): ${(await res.text()).slice(0, 300)}`);
  }
  if (!res.ok) throw new Error(`${provider} respondió ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

function parseJSON(text) {
  const clean = String(text).trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '');
  return JSON.parse(clean);
}

async function ollama({ system, user, schema, temperature }) {
  const res = await fetch(`${process.env.OLLAMA_HOST || 'http://localhost:11434'}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODELS.ollama,
      stream: false,
      format: schema, // "salida estructurada": obliga al modelo a seguir el esquema
      // num_ctx = memoria de contexto: el artículo completo, las instrucciones y una
      // respuesta larga necesitan unos 8.000 tokens. num_predict limita la respuesta
      // para cortar los bucles en los que a veces caen los modelos pequeños.
      options: { temperature, num_ctx: Number(process.env.OLLAMA_CTX) || 8192, num_predict: 3000 },
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    }),
  });
  await checkResponse(res, 'Ollama');
  const data = await res.json();
  return parseJSON(data.message.content);
}

async function groq({ system, user, schema, temperature }) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new ConfigError('Falta GROQ_API_KEY (en GitHub: secreto del repositorio; en local: archivo .env)');
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: MODELS.groq,
      temperature,
      // gpt-oss "piensa" antes de responder; con esfuerzo bajo gasta menos tokens del plan gratuito
      ...(/gpt-oss/.test(MODELS.groq) ? { reasoning_effort: 'low' } : {}),
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: `${system}\n\nResponde SOLO con un objeto JSON que siga este esquema:\n${JSON.stringify(schema)}` },
        { role: 'user', content: user },
      ],
    }),
  });
  await checkResponse(res, 'Groq');
  const data = await res.json();
  return parseJSON(data.choices[0].message.content);
}

async function gemini({ system, user, schema, temperature }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new ConfigError('Falta GEMINI_API_KEY (en GitHub: secreto del repositorio; en local: archivo .env)');
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELS.gemini}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: `${system}\n\nEsquema JSON de salida:\n${JSON.stringify(schema)}` }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { temperature, responseMimeType: 'application/json' },
    }),
  });
  await checkResponse(res, 'Gemini');
  const data = await res.json();
  return parseJSON(data.candidates[0].content.parts[0].text);
}
