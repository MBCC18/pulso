/* =========================================================
   PULSO · Arranque, rutas y navegación
   1. Carga el glosario (data/glossary.json) y las noticias (data/news.json).
   2. Decide qué pantalla mostrar según la dirección (#/noticias, #/glosario/rag…).
   3. Conecta los clics con las acciones registradas en Actions.
   ========================================================= */
const App = (() => {
  const NAV = [
    { id: 'portada', href: '#/', label: 'Portada', icon: 'home' },
    { id: 'noticias', href: '#/noticias', label: 'Noticias', icon: 'news' },
    { id: 'aprender', href: '#/aprender', label: 'Aprender', icon: 'book' },
    { id: 'glosario', href: '#/glosario', label: 'Glosario', icon: 'glossary' },
    { id: 'prompts', href: '#/prompts', label: 'Prompts', icon: 'prompt' },
  ];
  const SECONDARY = [
    { id: 'biblioteca', href: '#/biblioteca', label: 'Biblioteca', icon: 'library' },
    { id: 'ajustes', href: '#/ajustes', label: 'Ajustes', icon: 'settings' },
    { id: 'acerca', href: '#/acerca', label: 'Cómo funciona', icon: 'info' },
  ];
  const view = document.getElementById('view');
  let lastKey = null;

  /* ---------- Carga de datos ---------- */
  async function loadGlossary() {
    try {
      const res = await fetch('data/glossary.json');
      if (!res.ok) return;
      const data = await res.json();
      GLOSSARY_CATEGORIES.push(...data.categories);
      Object.assign(CONCEPTS, data.terms);
    } catch (e) { /* sin glosario, los términos se muestran como texto normal */ }
  }

  async function loadNews() {
    try {
      const res = await fetch('data/news.json', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const cats = CATEGORIES.map(c => c.id);
      // SEGURIDAD: las noticias vienen de webs externas; solo aceptamos datos con la forma esperada
      const safeLink = u => (/^https?:\/\//i.test(String(u || '')) ? String(u) : '');
      const str = v => (typeof v === 'string' ? v : '');
      const items = (data.items || [])
        .filter(i => /^[a-z0-9]{1,20}$/i.test(i.id) && str(i.title) && cats.includes(i.cat) && Array.isArray(i.bullets))
        .map(i => ({
          ...i,
          link: safeLink(i.link),
          coverage: (i.coverage || []).map(c => ({ source: str(c.source), title: str(c.title), link: safeLink(c.link) })).filter(c => c.link),
          body: Array.isArray(i.body) ? i.body.filter(p => typeof p === 'string') : null,
          published: i.published || data.generatedAt,
          sources: Number(i.sources) || 1,
          importance: Number(i.importance) || 1,
        }));
      NEWS.splice(0, NEWS.length, ...items);
      window.PULSO_NEWS_META = { generatedAt: data.generatedAt, model: data.model, sourcesList: Array.isArray(data.sourcesList) ? data.sourcesList : null };
    } catch (e) { /* sin conexión y sin copia guardada: la portada lo explica */ }
  }

  /* ---------- Preferencias visuales ---------- */
  function applyPrefs() {
    const { theme, textSize } = Store.state;
    const root = document.documentElement;
    if (theme === 'auto') root.removeAttribute('data-theme'); else root.dataset.theme = theme;
    root.dataset.text = textSize;
    const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.querySelector('meta[name="theme-color"]').content = dark ? '#121821' : '#f4f6f8';
  }

  /* ---------- Navegación ---------- */
  function renderChrome() {
    const link = (n, cls) => `<a class="${cls}" href="${n.href}" data-nav="${n.id}">${icon(n.icon)}<span>${n.label}</span></a>`;
    document.getElementById('sidebar').innerHTML = `
      <a class="brand" href="#/" aria-label="Pulso, portada">${LOGO_MARK}<span>Pulso</span></a>
      <a class="side-search" href="#/buscar">${icon('search')}<span>Buscar</span><kbd>/</kbd></a>
      <nav class="side-nav" aria-label="Principal">${NAV.map(n => link(n, 'nav-link')).join('')}</nav>
      <nav class="side-nav side-secondary" aria-label="Secundaria">${SECONDARY.map(n => link(n, 'nav-link')).join('')}</nav>`;
    document.getElementById('topbar').innerHTML = `
      <a class="brand" href="#/" aria-label="Pulso, portada">${LOGO_MARK}<span>Pulso</span></a>
      <div class="topbar-actions">
        <a class="icon-btn" href="#/buscar" aria-label="Buscar">${icon('search')}</a>
        <button class="icon-btn" data-action="open-menu" aria-label="Más opciones">${icon('menu')}</button>
      </div>`;
    document.getElementById('tabbar').innerHTML = NAV.map(n => link(n, 'tab')).join('');
  }

  function parse() {
    const [name, id, sub] = location.hash.replace(/^#\/?/, '').split('/');
    return { name: name || 'portada', id: id ? decodeURIComponent(id) : '', sub: sub ? decodeURIComponent(sub) : '' };
  }

  const ROUTES = {
    portada: () => Views.home(),
    noticias: r => Views.news(r),
    noticia: r => Views.article(r),
    aprender: () => Views.learn(),
    leccion: r => Views.lesson(r),
    glosario: r => (CONCEPTS[r.id] ? Views.term(r) : Views.glossary(r)),
    prompts: r => Views.prompts(r),
    buscar: r => Views.search(r),
    biblioteca: () => Views.library(),
    ajustes: () => Views.settings(),
    acerca: () => Views.about(),
  };
  const SECTION_OF = { noticia: 'noticias', leccion: 'aprender', buscar: 'buscar' };

  const TITLES = { portada: '', noticias: 'Noticias', aprender: 'Aprender', glosario: 'Glosario', prompts: 'Taller de prompts', buscar: 'Buscar', biblioteca: 'Biblioteca', ajustes: 'Ajustes', acerca: 'Cómo funciona' };

  function render() {
    const r = parse();
    const key = `${r.name}/${r.id}/${r.sub}`;
    const changed = key !== lastKey;
    lastKey = key;
    view.innerHTML = (ROUTES[r.name] || ROUTES.portada)(r);
    Views.mountCore(r); Views.mountLearn(r); Views.mountPrompts(r);

    const section = SECTION_OF[r.name] || r.name;
    document.querySelectorAll('[data-nav]').forEach(a => {
      const on = a.dataset.nav === section;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const h1 = view.querySelector('h1');
    document.title = r.name === 'portada' ? 'Pulso · Noticias y aprendizaje de IA' : `${h1 ? h1.textContent.trim() : TITLES[r.name] || 'Pulso'} · Pulso`;
    if (changed) {
      window.scrollTo(0, 0);
      stopSpeak();
      if (r.name !== 'portada') view.focus({ preventScroll: true });
    }
  }

  /* ---------- Clics ---------- */
  function onClick(e) {
    const concept = e.target.closest('[data-concept]');
    if (concept && !e.ctrlKey && !e.metaKey) { e.preventDefault(); Views.openTerm(concept.dataset.concept); return; }
    const act = e.target.closest('[data-action]');
    if (act) {
      const fn = Actions[act.dataset.action];
      if (fn) { e.preventDefault(); fn(act, e); }
    }
  }

  /* ---------- App instalable y modo sin conexión ---------- */
  function setupPWA() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => { /* sin modo sin conexión; la app sigue funcionando */ });
    }
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.PULSO_INSTALL = e; if (parse().name === 'ajustes') render(); });
    window.addEventListener('appinstalled', () => { window.PULSO_INSTALL = null; toast('Pulso se ha instalado en tu dispositivo'); });
    window.addEventListener('offline', () => toast('Sin conexión. Se muestran las últimas noticias guardadas.'));
  }

  async function init() {
    applyPrefs();
    renderChrome();
    view.innerHTML = '<p class="loading">Cargando…</p>';
    await Promise.all([loadGlossary(), loadNews()]);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeSheet();
      if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); location.hash = '#/buscar'; }
    });
    window.addEventListener('hashchange', render);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyPrefs);
    render();
    setupPWA();
    // Las voces llegan con retraso en algunos navegadores: al tenerlas, refrescamos Ajustes
    loadVoices().then(() => { if (parse().name === 'ajustes') render(); });
  }

  return { render, applyPrefs, init };
})();

App.init();
