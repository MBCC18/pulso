/* =========================================================
   PULSO · Conector de IA
   Una sola función, chatJSON(), que habla con el proveedor elegido.
   Cambiar de proveedor = cambiar la variable PULSO_AI (sin tocar código).

     ollama  (por defecto) → IA local en tu PC. Gratis y sin límites.
     groq                 → plan gratuito en la nube. Necesita GROQ_API_KEY.
     gemini               → plan gratuito de Google. Necesita GEMINI_API_KEY.

   Las claves van en variables de entorno o en un archivo .env (que Git ignora).
   ⚠️ groq y gemini están preparados pero aún sin probar: los probaremos
   cuando crees la cuenta gratuita (fase 3).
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
  groq: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  gemini: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
};
export const MODEL = MODELS[PROVIDER];

/**
 * Pide al modelo una respuesta en JSON y la devuelve ya convertida en objeto.
 * @param {{system: string, user: string, schema: object, temperature?: number}} opts
 */
export async function chatJSON({ system, user, schema, temperature = 0.2 }) {
  if (PROVIDER === 'ollama') return ollama({ system, user, schema, temperature });
  if (PROVIDER === 'groq') return groq({ system, user, schema, temperature });
  if (PROVIDER === 'gemini') return gemini({ system, user, schema, temperature });
  throw new Error(`Proveedor desconocido: ${PROVIDER}`);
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
      // num_ctx = memoria de contexto. 4096 tokens bastan para una noticia y
      // permiten que el modelo quepa mejor en una GPU de 4 GB (más rápido).
      options: { temperature, num_ctx: Number(process.env.OLLAMA_CTX) || 4096 },
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    }),
  });
  if (!res.ok) throw new Error(`Ollama respondió ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return parseJSON(data.message.content);
}

async function groq({ system, user, schema, temperature }) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error('Falta GROQ_API_KEY (ponla en el archivo .env)');
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: MODELS.groq,
      temperature,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: `${system}\n\nResponde SOLO con un objeto JSON que siga este esquema:\n${JSON.stringify(schema)}` },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Groq respondió ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return parseJSON(data.choices[0].message.content);
}

async function gemini({ system, user, schema, temperature }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('Falta GEMINI_API_KEY (ponla en el archivo .env)');
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELS.gemini}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: `${system}\n\nEsquema JSON de salida:\n${JSON.stringify(schema)}` }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { temperature, responseMimeType: 'application/json' },
    }),
  });
  if (!res.ok) throw new Error(`Gemini respondió ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return parseJSON(data.candidates[0].content.parts[0].text);
}
