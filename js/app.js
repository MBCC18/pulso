/* =========================================================
   PULSO · Arranque y navegación
   Decide qué pantalla mostrar según la URL (#/hoy, #/noticias…)
   y conecta los clics con las acciones de views.js.
   ========================================================= */
const App = (() => {
  const NAV = [
    { id: 'hoy', label: 'Hoy', icon: 'home' },
    { id: 'noticias', label: 'Noticias', icon: 'newspaper' },
    { id: 'aprender', label: 'Aprender', icon: 'book' },
    { id: 'glosario', label: 'Glosario', icon: 'library', sideOnly: true },
    { id: 'lab', label: 'Lab', side: 'Laboratorio', icon: 'flask' },
    { id: 'perfil', label: 'Perfil', icon: 'user' },
  ];
  const view = document.getElementById('view');
  let lastKey = null;

  function applyTheme() {
    const theme = Store.state.theme;
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'light' ? '#f5f5fa' : '#07070c';
  }

  function renderNav() {
    const light = Store.state.theme === 'light';
    document.getElementById('sidebar').innerHTML = `
      <a class="brand" href="#/hoy">${LOGO}<span>Pulso</span></a>
      <nav class="side-nav">${NAV.map(n => `<a class="nav-link" href="#/${n.id}" data-nav="${n.id}">${icon(n.icon)}<span>${n.side || n.label}</span></a>`).join('')}</nav>
      <div class="side-foot">
        <button class="nav-link" data-action="toggle-theme">${icon(light ? 'moon' : 'sun')}<span>${light ? 'Modo oscuro' : 'Modo claro'}</span></button>
        <p class="side-note">Beta · gratis y en la nube</p>
      </div>`;
    document.getElementById('tabbar').innerHTML = NAV.filter(n => !n.sideOnly)
      .map(n => `<a class="tab" href="#/${n.id}" data-tab="${n.id}">${icon(n.icon)}<span>${n.label}</span></a>`).join('');
  }

  function parse() {
    const [name, id] = location.hash.replace(/^#\/?/, '').split('/');
    return { name: name || 'hoy', id };
  }

  function render() {
    const r = parse();
    const key = `${r.name}/${r.id || ''}`;
    const changed = key !== lastKey;
    lastKey = key;

    const screens = {
      hoy: () => Views.hoy(),
      noticias: () => Views.feed(),
      noticia: () => Views.detail(r.id),
      aprender: () => Views.learn(),
      glosario: () => Views.glossary(),
      lab: () => Views.lab(),
      perfil: () => Views.profile(),
    };
    view.innerHTML = (screens[r.name] || screens.hoy)();
    Views.mount(r);

    if (changed) {
      window.scrollTo(0, 0);
      view.classList.remove('page-in');
      void view.offsetWidth;
      view.classList.add('page-in');
      stopSpeak();
    }

    const sideActive = r.name === 'noticia' ? 'noticias' : r.name;
    const tabActive = r.name === 'noticia' ? 'noticias' : r.name === 'glosario' ? 'aprender' : r.name;
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === sideActive));
    document.querySelectorAll('[data-tab]').forEach(a => a.classList.toggle('active', a.dataset.tab === tabActive));
    document.getElementById('rail').innerHTML = Views.rail();
  }

  /** Refresca solo los contadores (XP, racha) sin redibujar la pantalla. */
  function refreshChrome() {
    document.getElementById('rail').innerHTML = Views.rail();
    document.querySelectorAll('.view .head-chips').forEach(e => { e.outerHTML = Views.statChips(); });
  }

  function onClick(e) {
    const t = e.target;
    const concept = t.closest('[data-concept]');
    if (concept) { e.preventDefault(); Views.openConcept(concept.dataset.concept); return; }
    const act = t.closest('[data-action]');
    if (act) {
      const fn = Views.actions[act.dataset.action];
      if (fn) { e.preventDefault(); fn(act, e); }
      return;
    }
    const go = t.closest('[data-go]');
    if (go) { e.preventDefault(); location.hash = go.dataset.go; }
  }

  /** Si existe data/news.json (generado por la IA), sustituye a las noticias de ejemplo. */
  async function loadRealNews() {
    try {
      const res = await fetch('data/news.json', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const cats = CATEGORIES.map(c => c.id);
      const now = Date.now();
      // SEGURIDAD: las noticias vienen de webs externas; solo aceptamos datos con forma esperada
      const safeLink = u => (/^https?:\/\//i.test(String(u || '')) ? String(u) : '');
      const safeEmoji = e => (typeof e === 'string' && e.length <= 8 && !/[<>&"'`=\w]/.test(e) ? e : '📰');
      const items = (data.items || [])
        .filter(i => /^[a-z0-9]{1,20}$/i.test(i.id) && i.title && cats.includes(i.cat) && i.explain && i.quiz && Array.isArray(i.bullets))
        .map(i => ({
          ...i,
          emoji: safeEmoji(i.emoji),
          link: safeLink(i.link),
          coverage: (i.coverage || []).map(c => ({ ...c, link: safeLink(c.link) })).filter(c => c.link),
          minutesAgo: i.published ? Math.max(1, Math.round((now - new Date(i.published)) / 60000)) : 60,
        }));
      if (items.length < 3) return;
      NEWS.splice(0, NEWS.length, ...items);
      window.PULSO_NEWS_META = { generatedAt: data.generatedAt, model: data.model, provider: data.provider };
    } catch (e) { /* sin news.json: seguimos con las noticias de ejemplo */ }
  }

  async function init() {
    await loadRealNews();
    applyTheme();
    renderNav();

    Store.hooks.xp = n => { xpPop(n); refreshChrome(); };
    Store.hooks.achievement = a => setTimeout(() => toast(`${a.emoji} Logro desbloqueado: <b>${esc(a.title)}</b>`, 'achv'), 700);
    Store.hooks.levelup = L => setTimeout(() => { toast(`🚀 ¡Nivel ${L.n}: ${esc(L.name)}!`, 'achv'); confetti(); }, 400);

    document.addEventListener('click', onClick);
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (document.querySelector('.sheet-wrap')) closeSheet();
      else closeOverlay();
    });
    window.addEventListener('hashchange', render);

    render();
    if (!Store.state.onboarded) Views.openOnboarding();
    setupPWA();
  }

  /* ---------- App instalable y modo sin conexión ---------- */
  function setupPWA() {
    // El service worker solo funciona en http(s) (no al abrir el archivo directamente)
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => { /* sin modo offline, la app sigue funcionando */ });
    }
    // Android / Chrome / Edge: el navegador nos da un aviso de instalación que guardamos para nuestro botón
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      window.PULSO_INSTALL = e;
      render();
    });
    window.addEventListener('appinstalled', () => {
      window.PULSO_INSTALL = null;
      toast('🎉 Pulso instalada. Ya la tienes en tu pantalla de inicio');
      render();
    });
    window.addEventListener('offline', () => toast('📴 Sin conexión: verás las últimas noticias guardadas'));
    window.addEventListener('online', () => toast('🌐 Conexión recuperada'));
    if (!navigator.onLine) setTimeout(() => toast('📴 Sin conexión: verás las últimas noticias guardadas'), 800);
  }

  return { render, refreshChrome, applyTheme, renderNav, init };
})();

App.init();
