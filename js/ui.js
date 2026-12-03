/* =========================================================
   PULSO · Piezas de interfaz reutilizables
   Iconos, avisos (toasts), ventanas superpuestas, confeti y voz.
   ========================================================= */

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>',
  newspaper: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 8.5h10M7 12h10M7 15.5h6"/>',
  book: '<path d="M2 4.5h6.5A3.5 3.5 0 0 1 12 8v12.5a2.5 2.5 0 0 0-2.5-2.5H2z"/><path d="M22 4.5h-6.5A3.5 3.5 0 0 0 12 8v12.5a2.5 2.5 0 0 1 2.5-2.5H22z"/>',
  library: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  flask: '<path d="M9 3h6M10 3v6.5L4.6 18.6A1.6 1.6 0 0 0 6 21h12a1.6 1.6 0 0 0 1.4-2.4L14 9.5V3"/><path d="M7.5 15h9"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  flame: '<path d="M12 2.5c.8 3.6 4.5 5.4 4.5 10a4.5 4.5 0 0 1-9 0c0-1.9.9-3.3 1.9-4.3.1 1.8.9 2.8 1.9 2.8 0-3-1-5.4.7-8.5z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sparkles: '<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  external: '<path d="M14 3h7v7M21 3l-9 9"/><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  'share-ios': '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
};

function icon(name, cls = '') {
  return `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

const LOGO = `<span class="logo"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h4l2.5-6 5 12 2.5-6H22"/></svg></span>`;

/** Escapa texto para meterlo en HTML sin riesgos. */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Convierte [[id|texto]] en términos tocables que abren el glosario.
    SEGURIDAD: primero se escapa TODO el texto (así un <script> llega como texto
    inofensivo) y después solo se permiten unas pocas etiquetas de formato. */
function rich(text) {
  const safe = esc(text).replace(/&lt;(\/?)(b|code)&gt;|&lt;br\s*\/?&gt;/g, (m, close, tag) => (tag ? `<${close}${tag}>` : '<br>'));
  return safe.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, id, label) => {
    const txt = label || id.replace(/-/g, ' ');
    return CONCEPTS[id] ? `<button class="term" data-concept="${id}">${txt}</button>` : txt;
  });
}

/** Versión en texto plano (para leer en voz alta o mostrar sin enlaces). */
function plain(text) {
  return String(text)
    .replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, id, label) => label || id.replace(/-/g, ' '))
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '');
}

const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function timeAgo(min) {
  if (min < 60) return `hace ${min} min`;
  if (min < 1440) return `hace ${Math.round(min / 60)} h`;
  return `hace ${Math.round(min / 1440)} d`;
}
const fmtDate = () => new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
const fmtDateShort = () => new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' }).format(new Date());
function greeting() {
  const h = new Date().getHours();
  if (h < 6) return 'Buenas noches';
  if (h < 13) return 'Buenos días';
  if (h < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Orden "aleatorio" pero siempre igual para la misma semilla. */
function seededOrder(len, seed) {
  let h = 0;
  for (const ch of String(seed)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  const arr = [...Array(len).keys()];
  for (let i = len - 1; i > 0; i--) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = h % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ---------- Avisos ---------- */
function toast(html, kind = '') {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.innerHTML = html;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function xpPop(n) {
  const el = document.createElement('div');
  el.className = 'xp-pop';
  el.textContent = `+${n} XP`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

function confetti() {
  const colors = ['#8b5cf6', '#22d3ee', '#f43f5e', '#eab308', '#10b981', '#f97316'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.setProperty('--x', (Math.random() * 200 - 100) + 'px');
    c.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
    c.style.setProperty('--d', (1.4 + Math.random() * 1.4) + 's');
    c.style.animationDelay = Math.random() * .25 + 's';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3200);
  }
}

/* ---------- Pantallas superpuestas ---------- */
let overlayState = null;

function openOverlay(html, opts = {}) {
  closeOverlay(true, true);
  const root = document.getElementById('overlay-root');
  root.innerHTML = `<div class="overlay" role="dialog" aria-modal="true">${html}</div>`;
  document.body.classList.add('locked');
  overlayState = { onClose: opts.onClose, locked: !!opts.locked };
  return root.firstElementChild;
}

function closeOverlay(silent = false, force = false) {
  const root = document.getElementById('overlay-root');
  if (!root.firstElementChild) return;
  if (overlayState && overlayState.locked && !force) return;
  const cb = overlayState && overlayState.onClose;
  overlayState = null;
  root.innerHTML = '';
  if (!document.querySelector('.sheet-wrap')) document.body.classList.remove('locked');
  if (cb) cb();
  if (!silent) App.render();
}

function openSheet(html) {
  const root = document.getElementById('sheet-root');
  const existing = root.querySelector('.sheet');
  if (existing) {
    existing.innerHTML = `<div class="sheet-handle"></div>${html}`;
    existing.scrollTop = 0;
    return;
  }
  root.innerHTML = `<div class="sheet-wrap"><div class="sheet-backdrop" data-action="close-sheet"></div><div class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div>${html}</div></div>`;
  document.body.classList.add('locked');
}

function closeSheet(silent = false) {
  const root = document.getElementById('sheet-root');
  if (!root.firstElementChild) return;
  root.innerHTML = '';
  const overlayOpen = !!document.querySelector('#overlay-root .overlay');
  if (!overlayOpen) document.body.classList.remove('locked');
  if (!silent && !overlayOpen) App.render();
}

/* ---------- Voz (Web Speech API, gratis y sin internet) ---------- */
function speak(text, onend) {
  if (!('speechSynthesis' in window)) { toast('Tu navegador no permite leer en voz alta'); return false; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'es-ES';
  const voice = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith('es'));
  if (voice) u.voice = voice;
  u.rate = 1.03;
  if (onend) u.onend = onend;
  speechSynthesis.speak(u);
  return true;
}
function stopSpeak() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}
