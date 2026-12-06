/* =========================================================
   PULSO · Piezas de interfaz compartidas
   Iconos, escapado seguro de texto, fechas, avisos, panel
   lateral (sheet), voz y portapapeles.
   Views y Actions son los registros que rellenan los archivos views-*.js.
   ========================================================= */
const Views = {};
const Actions = {};

const ICONS = {
  home: '<path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/>',
  news: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M8 9h8M8 12.5h8M8 16h5"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Z"/><path d="M12 6.5v13"/>',
  glossary: '<path d="M6 4h11a1 1 0 0 1 1 1v15H7a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1Z"/><path d="M5 18a2 2 0 0 1 2-2h11"/><path d="M9 8h5"/>',
  prompt: '<path d="m5 8 4 4-4 4"/><path d="M12 16h7"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  external: '<path d="M14 5h5v5"/><path d="m19 5-8 8"/><path d="M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4"/>',
  bookmark: '<path d="M7 4h10v16l-5-3.5L7 20Z"/>',
  headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6" rx="1"/><rect x="16.5" y="14" width="4" height="6" rx="1"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="1"/>',
  share: '<path d="M12 4v11"/><path d="m8 8 4-4 4 4"/><path d="M6 13v6h12v-6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 8.5V5.5a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  library: '<path d="M5 4v16M9.5 4v16"/><path d="m13.5 5 4.5-1 2.5 15.5-4.5 1Z"/>',
  alert: '<path d="M12 4 21 19H3Z"/><path d="M12 10v4M12 16.8h.01"/>',
};

function icon(name, cls = '') {
  return `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/* La marca: una línea de pulso dentro de un cuadrado (también es el icono de la app) */
const LOGO_MARK = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="var(--accent)"/><path d="M5 17h5l3-8 6 14 3-6h5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** Escapa texto para meterlo en HTML sin riesgos. */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Convierte [[id|texto]] en enlaces al glosario.
    SEGURIDAD: primero se escapa TODO el texto y después solo se
    permiten <b>, <code> y <br>. Cualquier otra etiqueta queda como texto. */
function rich(text) {
  const safe = esc(text).replace(/&lt;(\/?)(b|code)&gt;|&lt;br\s*\/?&gt;/g, (m, close, tag) => (tag ? `<${close}${tag}>` : '<br>'));
  return safe.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, id, label) => {
    const txt = label || id.replace(/-/g, ' ');
    return CONCEPTS[id] ? `<a class="term" href="#/glosario/${id}" data-concept="${id}">${txt}</a>` : txt;
  });
}

/** Texto plano (para leer en voz alta o para buscar). */
function plain(text) {
  return String(text ?? '')
    .replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, id, label) => label || id.replace(/-/g, ' '))
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '');
}

const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/* ---------- Fechas ---------- */
function timeAgo(date) {
  const min = Math.max(1, Math.round((Date.now() - new Date(date)) / 60000));
  if (min < 60) return `hace ${min} min`;
  if (min < 1440) { const h = Math.round(min / 60); return `hace ${h} ${h === 1 ? 'hora' : 'horas'}`; }
  const d = Math.round(min / 1440);
  return `hace ${d} ${d === 1 ? 'día' : 'días'}`;
}
const fmtLongDate = (d = new Date()) => new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
const fmtClock = d => new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' }).format(new Date(d));
function dayLabel(d) {
  const date = new Date(d), today = new Date();
  const key = x => `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
  const yest = new Date(); yest.setDate(today.getDate() - 1);
  if (key(date) === key(today)) return 'Hoy';
  if (key(date) === key(yest)) return 'Ayer';
  const s = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const capitalize = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- Avisos breves ---------- */
function toast(text) {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  root.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

/* ---------- Panel superpuesto (definiciones rápidas, menú) ---------- */
let sheetReturnFocus = null;
function openSheet(html, label = 'Panel') {
  const root = document.getElementById('sheet-root');
  sheetReturnFocus = document.activeElement;
  root.innerHTML = `<div class="sheet-wrap"><div class="sheet-backdrop" data-action="close-sheet"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">
      <button class="sheet-close icon-btn" data-action="close-sheet" aria-label="Cerrar">${icon('x')}</button>
      ${html}
    </div></div>`;
  document.body.classList.add('locked');
  root.querySelector('.sheet').focus();
}
function closeSheet() {
  const root = document.getElementById('sheet-root');
  if (!root.firstElementChild) return;
  root.innerHTML = '';
  document.body.classList.remove('locked');
  if (sheetReturnFocus && sheetReturnFocus.focus) sheetReturnFocus.focus();
}

/* =========================================================
   VOZ (Web Speech API: gratis, usa las voces del propio dispositivo)
   La calidad depende del dispositivo: iPhone/Mac tienen voces «Mejoradas»
   y «Premium», Android las de Google y Microsoft Edge voces «Natural».
   Elegimos la más natural disponible y dejamos cambiarla en Ajustes.
   ========================================================= */
const VOICE_REGION = { ES: 'España', MX: 'México', US: 'Estados Unidos', AR: 'Argentina', CO: 'Colombia', CL: 'Chile', PE: 'Perú', VE: 'Venezuela', '419': 'Latinoamérica' };
let voiceCache = [];

/** Carga las voces en español (algunos navegadores las entregan con retraso). */
function loadVoices() {
  return new Promise(resolve => {
    if (!('speechSynthesis' in window)) return resolve([]);
    const get = () => speechSynthesis.getVoices().filter(v => /^es([-_]|$)/i.test(v.lang));
    const now = get();
    if (now.length) return resolve(voiceCache = now);
    const done = () => resolve(voiceCache = get());
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 2500);
  });
}

/** Puntuación de naturalidad según el nombre y el tipo de voz. */
function voiceQuality(v) {
  const n = v.name;
  let s = 0;
  if (/natural|neural/i.test(n)) s += 100;
  if (/premium/i.test(n)) s += 90;
  if (/enhanced|mejorad/i.test(n)) s += 70;
  if (/google/i.test(n)) s += 50;
  if (!v.localService) s += 15;
  if (/espeak|compact/i.test(n)) s -= 60;
  return s;
}
const isNaturalVoice = v => voiceQuality(v) >= 50;

function voiceLabel(v) {
  const region = VOICE_REGION[(v.lang.split(/[-_]/)[1] || '').toUpperCase()] || v.lang;
  let name = v.name
    .replace(/^Microsoft\s+/i, '').replace(/\s+Online/i, '').replace(/\s*\((Natural|Neural)\)/i, '')
    .replace(/\s*-\s*Spanish.*$/i, '').replace(/^Google\s+español(\s+de\s+.+)?$/i, 'Google').trim();
  if (/premium/i.test(v.name)) name = name.replace(/\s*\(premium\)/i, '') + ', premium';
  else if (/enhanced|mejorad/i.test(v.name)) name = name.replace(/\s*\((enhanced|mejorada)\)/i, '') + ', mejorada';
  return `${name} (${region})`;
}

/** Voces ordenadas: primero las más naturales; a igualdad, las de España. */
function sortedVoices() {
  return [...voiceCache].sort((a, b) => voiceQuality(b) - voiceQuality(a) || (b.lang === 'es-ES') - (a.lang === 'es-ES') || a.name.localeCompare(b.name));
}
function currentVoice() {
  const uri = Store.state.voiceURI;
  return voiceCache.find(v => v.voiceURI === uri) || sortedVoices()[0] || null;
}

/** Adapta el texto para que suene natural al leerlo en voz alta. */
function speechText(text) {
  return plain(text)
    .replace(/https?:\/\/\S+?(?=[.,;:)]*(\s|$))/g, '')
    .replace(/\s*%/g, ' por ciento')
    .replace(/\s&\s/g, ' y ')
    .replace(/\s+[—–]\s+/g, ', ')
    .replace(/\bvs\.?\s/gi, 'frente a ')
    .replace(/[«»"“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/* Divide el texto en frases: suena más natural y evita que Chrome corte las lecturas largas */
function speechChunks(text) {
  const sentences = speechText(text).split(/(?<=[.!?…:;])\s+/);
  const chunks = [];
  for (const s of sentences) {
    const last = chunks[chunks.length - 1];
    if (last && last.length + s.length < 180) chunks[chunks.length - 1] = `${last} ${s}`;
    else chunks.push(s);
  }
  return chunks.filter(Boolean);
}

let speakingId = null;
let speakToken = 0;
function speak(text, id = 'x', onend) {
  if (!('speechSynthesis' in window)) { toast('Tu navegador no permite leer en voz alta'); return false; }
  speechSynthesis.cancel();
  const token = ++speakToken;
  const chunks = speechChunks(text);
  const voice = currentVoice();
  speakingId = id;
  let i = 0;
  const next = () => {
    if (token !== speakToken) return;
    if (i >= chunks.length) { if (speakingId === id) speakingId = null; if (onend) onend(); return; }
    const u = new SpeechSynthesisUtterance(chunks[i++]);
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : 'es-ES';
    u.rate = Store.state.speechRate || 1;
    u.onend = next;
    u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') next(); };
    speechSynthesis.speak(u);
  };
  next();
  return true;
}
function stopSpeak() {
  speakToken++;
  speakingId = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

async function copyText(text, done = 'Copiado') {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch (e) { toast('No se pudo copiar. Selecciona el texto y cópialo a mano.'); }
}
