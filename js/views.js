/* =========================================================
   PULSO · Pantallas
   Cada función devuelve el HTML de una pantalla.
   "actions" contiene lo que pasa al tocar botones con data-action.
   ========================================================= */
const Views = (() => {
  const S = () => Store.state;
  let feedCat = 'todas';
  let feedQuery = '';
  let explainLevel = null;
  let labIndex = 0;
  const labDrafts = {};
  const labResults = {};

  /* ---------- Utilidades de contenido ---------- */
  const catOf = id => CATEGORIES.find(c => c.id === id);
  const sortedNews = () => [...NEWS].sort((a, b) => b.importance - a.importance || a.minutesAgo - b.minutesAgo);
  const byRecent = () => [...NEWS].sort((a, b) => a.minutesAgo - b.minutesAgo);
  const allLessons = () => UNITS.flatMap(u => u.lessons.map(l => ({ ...l, unit: u })));
  const dayIndex = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const conceptOfDayId = () => { const ids = Object.keys(CONCEPTS); return ids[dayIndex() % ids.length]; };
  const conceptOfDay = () => CONCEPTS[conceptOfDayId()];
  const nextLesson = () => allLessons().find(l => !S().completedLessons.includes(l.id));

  function lessonState(id) {
    const all = allLessons();
    const i = all.findIndex(l => l.id === id);
    if (S().completedLessons.includes(id)) return 'done';
    if (i === 0 || S().completedLessons.includes(all[i - 1].id)) return 'current';
    return 'locked';
  }

  function trendingConcepts() {
    const count = {};
    NEWS.forEach(n => n.concepts.forEach(c => { count[c] = (count[c] || 0) + n.importance; }));
    return Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 6);
  }

  function importanceBadge(n) {
    const m = { 3: ['🔥 Clave', 'imp-3'], 2: ['Importante', 'imp-2'], 1: ['A seguir', 'imp-1'] }[n.importance];
    return `<span class="imp ${m[1]}">${m[0]}</span>`;
  }

  /* ---------- Noticias reales vs. de ejemplo ---------- */
  const META = () => window.PULSO_NEWS_META || null;
  const agoText = iso => timeAgo(Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000)));
  const medios = n => (n === 1 ? '1 medio' : `${n} medios`);
  function newsBanner() {
    const m = META();
    return m
      ? `<div class="demo-banner live"><span class="live-dot"></span>Noticias reales · resumidas por IA · actualizado ${agoText(m.generatedAt)}</div>`
      : `<div class="demo-banner">${icon('sparkles')} Prototipo · las noticias son de ejemplo (ficticias)</div>`;
  }
  const updatedLabel = () => (META() ? `Actualizado ${agoText(META().generatedAt)}` : 'Noticias de ejemplo');

  /* ---------- Instalar la app (PWA) ---------- */
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function installDismissed() {
    try { return localStorage.getItem('pulso.installDismissed') === '1'; } catch (e) { return false; }
  }
  function installCard(inSettings = false) {
    if (isStandalone()) return inSettings ? `<p class="muted">✓ Estás usando Pulso como app instalada.</p>` : '';
    if (!inSettings && installDismissed()) return '';
    const close = inSettings ? '' : `<button class="install-x" data-action="install-dismiss" aria-label="Ocultar">${icon('x')}</button>`;
    if (window.PULSO_INSTALL) {
      return `<section class="install-card">
        <img src="icons/icon-192.png" alt="" class="install-icon">
        <div class="install-text"><b>Instala Pulso</b><span>Pantalla completa, acceso directo y funciona sin conexión.</span></div>
        <button class="btn btn-primary" data-action="install">Instalar</button>${close}
      </section>`;
    }
    if (isIOS()) {
      return `<section class="install-card">
        <img src="icons/icon-192.png" alt="" class="install-icon">
        <div class="install-text"><b>Instala Pulso en tu iPhone</b><span>En Safari, toca ${icon('share-ios')} <b>Compartir</b> y luego <b>«Añadir a pantalla de inicio»</b>.</span></div>${close}
      </section>`;
    }
    return inSettings ? `<p class="muted">Abre Pulso en Chrome (Android) o en Safari (iPhone) para instalarla en tu pantalla de inicio.</p>` : '';
  }

  function statChips() {
    return `<div class="head-chips">
      <button class="chip-stat" data-go="#/perfil" title="Días seguidos aprendiendo">${icon('flame', 'c-flame')} ${Store.streak()}</button>
      <button class="chip-stat" data-go="#/perfil" title="Experiencia">${icon('bolt', 'c-bolt')} ${S().xp}</button>
    </div>`;
  }

  const learnTabs = active => `<div class="seg tabs-seg">
    <button class="${active === 'rutas' ? 'active' : ''}" data-go="#/aprender">🗺️ Rutas</button>
    <button class="${active === 'glosario' ? 'active' : ''}" data-go="#/glosario">📖 Glosario</button>
    <button class="${active === 'lab' ? 'active' : ''}" data-go="#/lab">🧪 Laboratorio</button>
  </div>`;

  /* ---------- Componentes de noticia ---------- */
  function heroCard(n) {
    const c = catOf(n.cat);
    return `<article class="news-hero" data-go="#/noticia/${n.id}">
      <div class="cover cat-${n.cat}">${importanceBadge(n)}<span class="cover-emoji">${n.emoji}</span></div>
      <div class="nh-body">
        <div class="meta"><span>${c.emoji} ${c.label}</span><span class="dot"></span><span>${timeAgo(n.minutesAgo)}</span></div>
        <h4>${esc(n.title)}</h4>
        <div class="meta"><span>${esc(n.source)}</span><span class="dot"></span><span>${n.readMin} min</span></div>
      </div>
    </article>`;
  }

  function featureCard(n) {
    const c = catOf(n.cat);
    return `<article class="news-feature" data-go="#/noticia/${n.id}">
      <div class="cover cat-${n.cat}">${importanceBadge(n)}<span class="cover-emoji">${n.emoji}</span></div>
      <div class="nf-body">
        <div class="meta"><span>${c.emoji} ${c.label}</span><span class="dot"></span><span>${timeAgo(n.minutesAgo)}</span><span class="dot"></span><span>${medios(n.sources)}</span></div>
        <h4>${esc(n.title)}</h4>
        <p>${esc(plain(n.bullets[0]))}</p>
      </div>
    </article>`;
  }

  function newsRow(n) {
    const c = catOf(n.cat);
    const read = S().readNews.includes(n.id);
    return `<article class="news-row ${read ? 'read' : ''}" data-go="#/noticia/${n.id}">
      <div class="cover thumb cat-${n.cat}"><span class="cover-emoji">${n.emoji}</span></div>
      <div class="nr-body">
        <div class="meta">${importanceBadge(n)}<span>${c.label}</span><span class="dot"></span><span>${timeAgo(n.minutesAgo)}</span></div>
        <h4>${esc(n.title)}</h4>
        <div class="meta"><span>${esc(n.source)}</span><span class="dot"></span><span>${n.readMin} min</span>${read ? '<span class="dot"></span><span class="read-tag">✓ Leída</span>' : ''}</div>
      </div>
    </article>`;
  }

  function conceptTile(id) {
    const c = CONCEPTS[id];
    if (!c) return '';
    const learned = S().learnedConcepts.includes(id);
    return `<button class="concept-tile ${learned ? 'learned' : ''}" data-concept="${id}">
      <span class="ct-emoji">${c.emoji}</span><b>${esc(c.term)}</b><span>${esc(c.short)}</span>
      ${learned ? '<i class="ct-check">✓</i>' : ''}
    </button>`;
  }

  function continueCard(l) {
    const u = l.unit;
    const done = u.lessons.filter(x => S().completedLessons.includes(x.id)).length;
    return `<div class="continue cat-${u.cat}" data-action="lesson" data-id="${l.id}">
      <div class="c-icon">${l.emoji}</div>
      <div class="c-body">
        <div class="meta"><span>${esc(u.title)}</span><span class="dot"></span><span>${l.min} min</span><span class="dot"></span><span>+${l.xp} XP</span></div>
        <h4>${esc(l.title)}</h4>
        <div class="progress"><div class="progress-fill" style="width:${(done / u.lessons.length) * 100}%"></div></div>
      </div>
      <span class="c-go">${icon('play')}</span>
    </div>`;
  }

  function toolCard() {
    const t = TOOL_OF_WEEK;
    return `<div class="tool-card">
      <div class="tool-logo">${t.emoji}</div>
      <div>
        <h4>${esc(t.name)} <span class="tag">${t.price}</span><span class="tag">${t.level}</span></h4>
        <p>${esc(t.tagline)}</p>
        <ul class="tool-uses">${t.uses.map(u => `<li>${esc(u)}</li>`).join('')}</ul>
        <button class="btn btn-outline" data-action="lesson" data-id="${t.lesson}" data-force="1">📚 Aprende a usarla · 4 min</button>
      </div>
    </div>`;
  }

  /* =========================================================
     PANTALLA: HOY
     ========================================================= */
  function hoy() {
    const s = S(), top = sortedNews(), today = Store.dayKey();
    const briefDone = s.briefingDone === today;
    const quizDone = s.quizDone === today;
    const c = conceptOfDay();
    const next = nextLesson();
    return `
      <header class="page-head">
        <div><p class="eyebrow">${fmtDate()}</p><h1 class="h1">${greeting()}${s.name ? ', ' + esc(s.name) : ''} 👋</h1></div>
        ${statChips()}
      </header>
      ${newsBanner()}

      <section class="briefing-hero">
        <div class="bh-glow"></div>
        <div class="bh-bubbles">${top.slice(0, 5).map(n => `<span class="bh-bubble">${n.emoji}</span>`).join('')}</div>
        <div class="bh-content">
          <span class="pill pill-glass">☀️ Briefing de hoy${briefDone ? ' · ✓ Completado' : ''}</span>
          <h2>Lo que importa hoy en IA, en 3 minutos</h2>
          <p>5 historias · explicadas para nivel ${LEVEL_LABEL[s.level].toLowerCase()}</p>
          <div class="bh-actions">
            <button class="btn btn-white" data-action="briefing">${icon('play')} ${briefDone ? 'Volver a ver' : 'Empezar'}</button>
            <button class="btn btn-glass" data-action="briefing-audio">${icon('headphones')} Escuchar</button>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h3>Lo imprescindible</h3><a data-go="#/noticias">Ver todo</a></div>
        <div class="carousel">${top.slice(0, 5).map(heroCard).join('')}</div>
      </section>

      <section class="grid-2">
        <button class="tile tile-quiz" data-action="daily-quiz">
          <span class="tile-emoji">🎯</span>
          <h4>Quiz del día</h4>
          <p>${quizDone ? '¡Hecho! Vuelve mañana a por más.' : '3 preguntas sobre las noticias de hoy'}</p>
          <span class="tile-foot">${quizDone ? '✓ Completado' : '+30 XP ' + icon('chevron-right')}</span>
        </button>
        <button class="tile tile-concept" data-concept="${conceptOfDayId()}">
          <span class="tile-emoji">${c.emoji}</span>
          <h4>${esc(c.term)}</h4>
          <p>${esc(c.short)}</p>
          <span class="tile-foot">Concepto del día ${icon('chevron-right')}</span>
        </button>
      </section>

      ${installCard()}

      ${next ? `<section class="section">
        <div class="section-head"><h3>Sigue aprendiendo</h3><a data-go="#/aprender">Ver ruta</a></div>
        ${continueCard(next)}
      </section>` : ''}

      <section class="section">
        <div class="section-head"><h3>Herramienta de la semana</h3></div>
        ${toolCard()}
      </section>

      <section class="section">
        <div class="section-head"><h3>Más noticias</h3><a data-go="#/noticias">Ver todo</a></div>
        <div class="news-list">${top.slice(5, 9).map(newsRow).join('')}</div>
      </section>`;
  }

  /* =========================================================
     PANTALLA: NOTICIAS
     ========================================================= */
  function feed() {
    return `
      <header class="page-head">
        <div><p class="eyebrow">${updatedLabel()}</p><h1 class="h1">Noticias</h1></div>
        ${statChips()}
      </header>
      <label class="search">${icon('search')}<input id="feed-search" type="search" placeholder="Busca: chips, agentes, regulación…" value="${esc(feedQuery)}" autocomplete="off"></label>
      <div class="chips-scroll" id="feed-chips">${feedChips()}</div>
      <div id="feed-list">${feedList()}</div>`;
  }

  function feedChips() {
    const cats = [{ id: 'todas', emoji: '✨', label: 'Todas' }, { id: 'parati', emoji: '💜', label: 'Para ti' }, ...CATEGORIES];
    return cats.map(c => `<button class="chip ${feedCat === c.id ? 'active' : ''}" data-action="feed-cat" data-cat="${c.id}">${c.emoji} ${c.label}</button>`).join('');
  }

  function feedList() {
    let list = byRecent();
    if (feedCat === 'parati') {
      const ints = S().interests;
      if (ints.length) list = list.filter(n => ints.includes(n.cat));
    } else if (feedCat !== 'todas') {
      list = list.filter(n => n.cat === feedCat);
    }
    const q = norm(feedQuery.trim());
    if (q) list = list.filter(n => norm(n.title + ' ' + plain(n.bullets.join(' ')) + ' ' + catOf(n.cat).label).includes(q));
    if (!list.length) return `<div class="empty"><span class="e-emoji">🔍</span>No hay noticias que coincidan.</div>`;
    const [first, ...rest] = list;
    return featureCard(first) + `<div class="news-list">${rest.map(newsRow).join('')}</div>`;
  }

  /* =========================================================
     PANTALLA: DETALLE DE NOTICIA
     ========================================================= */
  function hypeLabel(h) {
    if (h < 25) return '🟢 Sólido: hechos comprobables';
    if (h < 50) return '🟡 Prometedor, con matices';
    if (h < 70) return '🟠 Ojo: bastante expectativa';
    return '🔴 Mucho humo';
  }

  function miniQuiz(n) {
    const ans = S().miniQuiz[n.id];
    const answered = ans !== undefined;
    const order = seededOrder(n.quiz.options.length, n.id);
    return `<h3>🧠 ¿Lo has entendido?</h3>
      <p class="prose" style="margin-bottom:12px;font-weight:650">${esc(n.quiz.q)}</p>
      <div class="options">${order.map((k, j) => {
        let cls = '';
        if (answered) { if (k === n.quiz.answer) cls = 'correct'; else if (k === ans) cls = 'wrong'; }
        return `<button class="option ${cls}" data-action="mini-quiz" data-id="${n.id}" data-k="${k}" ${answered ? 'disabled' : ''}><span class="opt-key">${'ABCD'[j]}</span>${esc(n.quiz.options[k])}</button>`;
      }).join('')}</div>
      ${answered ? `<div class="feedback ${ans === n.quiz.answer ? 'ok' : 'ko'} anim-in" style="margin-top:12px">
        <div class="fb-title">${ans === n.quiz.answer ? '¡Correcto! +5 XP' : 'No exactamente'}</div><p>${esc(n.quiz.explain)}</p></div>` : ''}`;
  }

  function detail(id) {
    const n = NEWS.find(x => x.id === id);
    if (!n) return `<div class="empty"><span class="e-emoji">🤔</span>Noticia no encontrada.<br><br><button class="btn btn-outline" data-go="#/noticias">Volver a noticias</button></div>`;
    const s = S(), c = catOf(n.cat), saved = s.saved.includes(n.id);
    const lvl = explainLevel || s.level;
    const related = NEWS.filter(x => x.id !== n.id && (x.cat === n.cat || x.concepts.some(k => n.concepts.includes(k)))).slice(0, 3);
    return `<article class="detail">
      <button class="back-btn" data-action="back">${icon('chevron-left')} Volver</button>
      <div class="cover big cat-${n.cat}">${importanceBadge(n)}<span class="cover-emoji">${n.emoji}</span></div>
      <div class="meta detail-meta"><span>${c.emoji} ${c.label}</span><span class="dot"></span><span>${timeAgo(n.minutesAgo)}</span><span class="dot"></span><span>${n.readMin} min de lectura</span></div>
      <h1>${esc(n.title)}</h1>
      <div class="source-row">${icon('newspaper')}<span><b>${esc(n.source)}</b> · cubierta por ${medios(n.sources)}</span></div>
      <div class="actions-row">
        <button class="act ${saved ? 'on' : ''}" data-action="save" data-id="${n.id}">${icon('bookmark')} ${saved ? 'Guardada' : 'Guardar'}</button>
        <button class="act" data-action="listen" data-id="${n.id}">${icon('headphones')} Escuchar</button>
        <button class="act" data-action="share" data-id="${n.id}">${icon('share')} Compartir</button>
      </div>

      ${n.sensitive ? `<div class="sensitive-note">⚠️ <span><b>Tema delicado.</b> Afecta a personas reales y puede haber acusaciones sin probar. Lee la fuente original antes de sacar conclusiones.</span></div>` : ''}
      <section class="card block">
        <h3>⚡ Lo esencial en 30 segundos</h3>
        <ul class="bullets">${n.bullets.map(b => `<li><span>${rich(b)}</span></li>`).join('')}</ul>
        ${n.ai ? `<p class="hint">${icon('sparkles')} Resumen escrito por IA (${esc(n.ai.model)}) a partir de ${medios(n.sources)}. Puede contener errores: contrástalo con la fuente.</p>` : ''}
      </section>

      <section class="card block explain">
        <h3>✨ Explícamelo</h3>
        <div class="seg" id="explain-seg">${Object.keys(LEVEL_LABEL).map(l => `<button class="${l === lvl ? 'active' : ''}" data-action="explain-level" data-level="${l}" data-id="${n.id}">${LEVEL_LABEL[l]}</button>`).join('')}</div>
        <p class="prose anim-in" id="explain-text">${rich(n.explain[lvl])}</p>
        <p class="hint">${icon('sparkles')} Toca las palabras subrayadas para aprender cada concepto.</p>
      </section>

      <section class="card block"><h3>🎯 Por qué importa</h3><p class="prose">${rich(n.why)}</p></section>
      <section class="card block"><h3>🧭 Contexto</h3><p class="prose">${rich(n.context)}</p></section>

      <section class="card block">
        <h3>🌡️ Medidor de hype</h3>
        <p class="hype-verdict">${hypeLabel(n.hype)}</p>
        <div class="hype-track"><span class="hype-marker" style="left:${n.hype}%"></span></div>
        <div class="hype-labels"><span>Sólido</span><span>Humo</span></div>
        <p class="prose muted" style="margin-top:14px">${esc(n.hypeNote)}</p>
      </section>

      <section class="section">
        <div class="section-head"><h3>🧩 Conceptos en esta noticia</h3></div>
        <div class="concept-grid">${n.concepts.map(conceptTile).join('')}</div>
      </section>

      <section class="card block" id="mini-quiz">${miniQuiz(n)}</section>

      ${n.link
        ? `<a class="btn btn-outline btn-block" href="${esc(n.link)}" target="_blank" rel="noopener noreferrer" style="margin-top:14px">${icon('external')} Leer en ${esc(n.source)}</a>`
        : `<button class="btn btn-outline btn-block" data-action="source" style="margin-top:14px">${icon('external')} Leer en la fuente original</button>`}
      ${n.coverage && n.coverage.length > 1 ? `<section class="card block">
        <h3>📡 Quién más lo cuenta</h3>
        <ul class="coverage">${n.coverage.map(c => `<li><a href="${esc(c.link)}" target="_blank" rel="noopener noreferrer"><b>${esc(c.source)}</b><span>${esc(c.title)}</span></a></li>`).join('')}</ul>
      </section>` : ''}
      ${n.originalTitle ? `<p class="hint">Titular original: «${esc(n.originalTitle)}»</p>` : ''}

      ${related.length ? `<section class="section"><div class="section-head"><h3>Relacionadas</h3></div><div class="news-list">${related.map(newsRow).join('')}</div></section>` : ''}
    </article>`;
  }

  /* =========================================================
     PANTALLA: APRENDER (rutas)
     ========================================================= */
  function learn() {
    const all = allLessons(), done = S().completedLessons.length;
    const pct = Math.round((done / all.length) * 100);
    return `
      <header class="page-head">
        <div><p class="eyebrow">De cero a crear con IA</p><h1 class="h1">Aprender</h1></div>
        ${statChips()}
      </header>
      ${learnTabs('rutas')}
      <div class="card overall">
        <div class="ring" style="--p:${pct}"><div>${pct}%</div></div>
        <div><b>${done} de ${all.length} lecciones</b><p class="muted">Lecciones de 5 minutos, desde «¿qué es un LLM?» hasta lanzar tu propio producto.</p></div>
      </div>
      ${UNITS.map(unitHTML).join('')}`;
  }

  function unitHTML(u, idx) {
    const d = u.lessons.filter(l => S().completedLessons.includes(l.id)).length;
    const xs = [0, 56, 0, -56];
    return `<section class="unit cat-${u.cat}">
      <div class="unit-head">
        <span class="u-emoji">${u.emoji}</span>
        <p class="u-kicker">Unidad ${idx + 1} · ${d}/${u.lessons.length}</p>
        <h3>${esc(u.title)}</h3>
        <p>${esc(u.desc)}</p>
        <div class="u-prog"><div style="width:${(d / u.lessons.length) * 100}%"></div></div>
      </div>
      <div class="path">${u.lessons.map((l, i) => {
        const st = lessonState(l.id);
        const inner = st === 'done' ? icon('check') : st === 'locked' ? icon('lock') : l.emoji;
        return `<div class="node-wrap ${st}" style="--x:${xs[i % 4]}px">
          <button class="node ${st}" data-action="lesson" data-id="${l.id}" aria-label="${esc(l.title)}">${st === 'current' ? '<span class="start-bubble">EMPEZAR</span>' : ''}${inner}</button>
          <span class="node-label">${esc(l.title)}</span>
        </div>`;
      }).join('')}</div>
    </section>`;
  }

  /* =========================================================
     PANTALLA: GLOSARIO
     ========================================================= */
  function glossary() {
    const ids = Object.keys(CONCEPTS), learned = S().learnedConcepts.length;
    return `
      <header class="page-head">
        <div><p class="eyebrow">${learned} de ${ids.length} conceptos dominados</p><h1 class="h1">Glosario</h1></div>
        ${statChips()}
      </header>
      ${learnTabs('glosario')}
      <div class="progress" style="margin-bottom:16px"><div class="progress-fill" style="width:${(learned / ids.length) * 100}%"></div></div>
      <label class="search">${icon('search')}<input id="gloss-search" type="search" placeholder="Busca un concepto: token, agente, RAG…" autocomplete="off"></label>
      <div class="concept-grid" id="gloss-grid">${glossGrid('')}</div>`;
  }

  function glossGrid(q) {
    const nq = norm(q.trim());
    const ids = Object.keys(CONCEPTS)
      .filter(id => !nq || norm(CONCEPTS[id].term + ' ' + CONCEPTS[id].short).includes(nq))
      .sort((a, b) => CONCEPTS[a].term.localeCompare(CONCEPTS[b].term, 'es'));
    return ids.length ? ids.map(conceptTile).join('') : `<div class="empty"><span class="e-emoji">🔍</span>Ningún concepto coincide.</div>`;
  }

  /* =========================================================
     PANTALLA: LABORATORIO DE PROMPTS
     ========================================================= */
  function evaluatePrompt(text) {
    const t = norm(text);
    const checks = [
      { label: 'Rol', w: 15, ok: /\b(eres|actua como|asume el (rol|papel)|como (un|una) (experto|experta|profesor|profesora|editor|editora|especialista|redactor|redactora|coach|mentor))/.test(t), tip: 'Dale un rol: «Eres un profesor paciente…» o «Actúa como editor de noticias».' },
      { label: 'Tarea clara', w: 20, ok: /\b(escribe|crea|resume|resumeme|explica|explicame|genera|analiza|haz|hazme|dame|redacta|traduce|lista|compara|disena|propon|ayudame|planifica|enumera|clasifica|revisa|corrige|mejora)\b/.test(t), tip: 'Empieza la tarea con un verbo claro: resume, explica, crea, compara…' },
      { label: 'Contexto', w: 15, ok: t.length > 160 || /\b(contexto|estoy|tengo|mi|mis|soy|para que|porque|quiero)\b/.test(t), tip: 'Cuenta tu situación: para qué lo necesitas y qué sabes ya.' },
      { label: 'Audiencia', w: 10, ok: /\b(para (un|una|mi|mis|ninos|principiantes|expertos|clientes|personas|alguien|gente|lectores|usuarios)|dirigido a|publico|nivel)\b/.test(t), tip: 'Di para quién es: «para alguien sin conocimientos técnicos».' },
      { label: 'Formato de salida', w: 15, ok: /\b(formato|tabla|lista|json|vinetas|puntos|parrafos?|pasos|markdown|titulo|esquema|bullets?|secciones)\b/.test(t), tip: 'Indica el formato: lista, tabla, 3 puntos, JSON…' },
      { label: 'Límites y tono', w: 15, ok: /\d+\s*(palabras|lineas|frases|puntos|parrafos|caracteres|semanas|minutos|ideas|ejemplos)|\b(maximo|minimo|no uses|evita|sin tecnicismos|tono|breve|corto|conciso|formal|cercano|informal|sencillo)\b/.test(t), tip: 'Pon límites: longitud («máximo 80 palabras»), tono y qué evitar.' },
      { label: 'Ejemplos', w: 10, ok: /\b(ejemplo|por ejemplo|como este|estilo de|asi:)/.test(t), tip: 'Si buscas un estilo concreto, muestra un ejemplo de lo que quieres.' },
    ];
    const score = checks.reduce((a, c) => a + (c.ok ? c.w : 0), 0);
    return { score, checks };
  }

  function buildTemplate(text, checks) {
    const miss = label => !checks.find(c => c.label === label).ok;
    const lines = [];
    if (miss('Rol')) lines.push('Eres [un experto en … / un profesor paciente / un editor de noticias].');
    if (miss('Contexto')) lines.push('Contexto: [tu situación y para qué lo necesitas].');
    lines.push(`Tarea: ${text.trim()}`);
    if (miss('Audiencia')) lines.push('Audiencia: [para quién es, por ejemplo «alguien sin conocimientos técnicos»].');
    if (miss('Formato de salida')) lines.push('Formato: [lista de 3 puntos / tabla / JSON / párrafos cortos].');
    if (miss('Límites y tono')) lines.push('Límites: [máximo X palabras, tono cercano, evita tecnicismos].');
    if (miss('Ejemplos')) lines.push('Ejemplo de lo que busco: [pega aquí un ejemplo].');
    return lines.join('\n');
  }

  function labResultHTML(id) {
    const r = labResults[id];
    if (!r) return '';
    const okCount = r.checks.filter(c => c.ok).length;
    const color = r.score >= 80 ? '#10b981' : r.score >= 55 ? '#eab308' : '#f43f5e';
    const verdict = r.score >= 80 ? '¡Excelente prompt! 🏆' : r.score >= 55 ? 'Buen comienzo 👍' : 'Se puede mejorar mucho 💡';
    const missing = r.checks.filter(c => !c.ok);
    return `<div class="card block anim-in">
      <div class="result-top">
        <div class="ring" style="--p:${r.score};--ring:${color};--size:96px"><div style="font-size:26px">${r.score}</div></div>
        <div><h3>${verdict}</h3><p class="muted">${okCount} de ${r.checks.length} ingredientes</p></div>
      </div>
      <ul class="check-list">${r.checks.map(c => `<li><span class="ck ${c.ok ? 'ok' : 'ko'}">${c.ok ? '✓' : '✕'}</span><div><b>${c.label}</b>${c.ok ? '' : `<p class="muted small">${esc(c.tip)}</p>`}</div></li>`).join('')}</ul>
      ${missing.length ? `<h4 class="small-head">Plantilla mejorada</h4><pre class="template">${esc(r.template)}</pre>
        <button class="btn btn-outline" data-action="copy-template">${icon('copy')} Copiar plantilla</button>` : ''}
    </div>`;
  }

  function lab() {
    const ch = LAB_CHALLENGES[labIndex], s = S();
    const draft = labDrafts[ch.id] || '';
    return `
      <header class="page-head">
        <div><p class="eyebrow">Practica con feedback al instante</p><h1 class="h1">Laboratorio</h1></div>
        ${statChips()}
      </header>
      ${learnTabs('lab')}
      <div class="challenges">${LAB_CHALLENGES.map((c, i) => `<button class="challenge ${i === labIndex ? 'active' : ''}" data-action="lab-challenge" data-i="${i}">
        <span class="ch-emoji">${c.emoji}</span><b>${esc(c.title)}</b>
        ${s.labBest[c.id] != null ? `<span class="best">Mejor: ${s.labBest[c.id]}/100</span>` : '<span class="best none">Sin intentar</span>'}
      </button>`).join('')}</div>
      <div class="card block">
        <div class="lab-reto"><span class="pill pill-accent">${ch.emoji} Reto</span><p>${esc(ch.desc)}</p></div>
        <textarea class="prompt-input" id="prompt-input" placeholder="Escribe aquí tu prompt…">${esc(draft)}</textarea>
        <div class="lab-actions">
          <span class="muted small" id="prompt-count">${draft.length} caracteres</span>
          <button class="btn btn-primary" data-action="lab-eval">${icon('sparkles')} Evaluar</button>
        </div>
      </div>
      <div id="lab-result">${labResultHTML(ch.id)}</div>
      <div class="card block">
        <h3>🔬 Cómo funciona</h3>
        <p class="prose muted">De momento el evaluador usa reglas que detectan los 7 ingredientes de un buen prompt. En la fase 2 lo conectaremos a una IA de verdad (vía API) que lo analizará a fondo y te propondrá una versión mejorada.</p>
      </div>`;
  }

  /* =========================================================
     PANTALLA: PERFIL
     ========================================================= */
  function last7() {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      out.push({ label: 'DLMXJVS'[d.getDay()], on: S().activeDays.includes(Store.dayKey(d)), today: i === 0 });
    }
    return out;
  }

  function profile() {
    const s = S(), L = Store.levelInfo();
    const saved = NEWS.filter(n => s.saved.includes(n.id));
    return `
      <div class="profile-head">
        <div class="avatar">${esc((s.name || '?').charAt(0).toUpperCase())}</div>
        <div><h1 class="h1">${esc(s.name || 'Tu perfil')}</h1><p class="muted">Nivel ${L.n} · ${L.name}</p></div>
      </div>
      <div class="card level-card">
        <div class="lc-top"><b>${s.xp} XP</b><span class="muted small">${L.next ? `${L.toNext} XP para «${L.next.name}»` : '¡Nivel máximo!'}</span></div>
        <div class="progress"><div class="progress-fill" style="width:${L.pct}%"></div></div>
      </div>
      <div class="stats">
        <div class="stat"><b>🔥 ${Store.streak()}</b><span>días de racha</span></div>
        <div class="stat"><b>📚 ${s.completedLessons.length}</b><span>lecciones</span></div>
        <div class="stat"><b>📰 ${s.readNews.length}</b><span>noticias leídas</span></div>
        <div class="stat"><b>🧩 ${s.learnedConcepts.length}</b><span>conceptos</span></div>
      </div>

      <section class="section">
        <div class="section-head"><h3>Esta semana</h3></div>
        <div class="card week">${last7().map(d => `<div class="day ${d.on ? 'on' : ''} ${d.today ? 'today' : ''}"><i>${d.on ? '🔥' : ''}</i>${d.label}</div>`).join('')}</div>
      </section>

      <section class="section">
        <div class="section-head"><h3>Logros</h3><span class="muted small">${s.achievements.length}/${ACHIEVEMENTS.length}</span></div>
        <div class="achv-grid">${ACHIEVEMENTS.map(a => `<div class="achv ${s.achievements.includes(a.id) ? '' : 'locked'}"><span class="a-emoji">${a.emoji}</span><b>${a.title}</b><span>${a.desc}</span></div>`).join('')}</div>
      </section>

      <section class="install-card share-card">
        <span class="share-emoji">💌</span>
        <div class="install-text"><b>Invita a un amigo</b><span>Comparte Pulso para aprender IA juntos. Es gratis y no necesita cuenta.</span></div>
        <button class="btn btn-primary" data-action="share-app">${icon('share')} Compartir</button>
      </section>

      <section class="section">
        <div class="section-head"><h3>Guardadas</h3></div>
        ${saved.length ? `<div class="news-list">${saved.map(newsRow).join('')}</div>` : `<div class="card empty"><span class="e-emoji">🔖</span>Guarda noticias para leerlas más tarde.</div>`}
      </section>

      <section class="section">
        <div class="section-head"><h3>Ajustes</h3></div>
        <div class="card">
          <div class="setting"><label for="name-input">Nombre</label><input class="input" id="name-input" value="${esc(s.name)}" placeholder="¿Cómo te llamas?" maxlength="24" autocomplete="off"></div>
          <div class="setting"><label>Nivel de las explicaciones</label><div class="seg">${Object.keys(LEVEL_LABEL).map(l => `<button class="${s.level === l ? 'active' : ''}" data-action="set-level" data-level="${l}">${LEVEL_LABEL[l]}</button>`).join('')}</div></div>
          <div class="setting"><label>Temas que te interesan</label><div class="chip-row">${CATEGORIES.map(c => `<button class="chip sm ${s.interests.includes(c.id) ? 'active' : ''}" data-action="toggle-interest" data-cat="${c.id}">${c.emoji} ${c.label}</button>`).join('')}</div></div>
          <div class="setting"><label>App en tu móvil</label>${installCard(true)}</div>
          <div class="setting"><label>Tema</label><div class="seg">
            <button class="${s.theme === 'dark' ? 'active' : ''}" data-action="set-theme" data-theme="dark">🌙 Oscuro</button>
            <button class="${s.theme === 'light' ? 'active' : ''}" data-action="set-theme" data-theme="light">☀️ Claro</button>
          </div></div>
          <div class="setting"><button class="btn btn-outline btn-block danger" data-action="reset">Reiniciar progreso</button></div>
        </div>
      </section>`;
  }

  /* =========================================================
     COLUMNA DERECHA (escritorio)
     ========================================================= */
  function rail() {
    const s = S(), L = Store.levelInfo(), c = conceptOfDay(), today = Store.dayKey();
    return `
      <div class="rail-card">
        <div class="rc-row"><div class="avatar sm">${esc((s.name || '?').charAt(0).toUpperCase())}</div><div><b>${esc(s.name || 'Invitado')}</b><p class="muted small">Nivel ${L.n} · ${L.name}</p></div></div>
        <div class="rc-stats"><span>${icon('flame', 'c-flame')} <b>${Store.streak()}</b> días</span><span>${icon('bolt', 'c-bolt')} <b>${s.xp}</b> XP</span></div>
        <div class="progress"><div class="progress-fill" style="width:${L.pct}%"></div></div>
        <p class="muted small" style="margin-top:8px">${L.next ? `${L.toNext} XP para «${L.next.name}»` : '¡Nivel máximo!'}</p>
      </div>
      <div class="rail-card">
        <p class="rc-kicker">Concepto del día</p>
        <button class="rc-concept" data-concept="${conceptOfDayId()}"><span>${c.emoji}</span><div><b>${esc(c.term)}</b><p class="muted small">${esc(c.short)}</p></div></button>
      </div>
      ${s.quizDone !== today ? `<button class="rail-card rc-quiz" data-action="daily-quiz">🎯<div><b>Quiz del día</b><p class="muted small">3 preguntas · hasta +30 XP</p></div></button>` : ''}
      <div class="rail-card">
        <p class="rc-kicker">Conceptos en tendencia</p>
        <div class="chip-row">${trendingConcepts().map(id => `<button class="chip sm" data-concept="${id}">${CONCEPTS[id].emoji} ${esc(CONCEPTS[id].term)}</button>`).join('')}</div>
      </div>`;
  }

  /* =========================================================
     FICHA DE CONCEPTO (bottom sheet)
     ========================================================= */
  function openConcept(id) {
    const c = CONCEPTS[id];
    if (!c) return;
    const learned = S().learnedConcepts.includes(id);
    const lesson = c.lesson && allLessons().find(l => l.id === c.lesson);
    openSheet(`<div class="concept-sheet">
      <div class="cs-emoji">${c.emoji}</div>
      <h2>${esc(c.term)}</h2>
      <p class="cs-short">${esc(c.short)}</p>
      <div class="cs-block"><h4>En detalle</h4><p>${esc(c.long)}</p></div>
      <div class="cs-block example"><h4>💡 Ejemplo</h4><p>${esc(c.example)}</p></div>
      ${c.related && c.related.length ? `<div class="cs-block"><h4>Relacionados</h4><div class="chip-row">${c.related.filter(r => CONCEPTS[r]).map(r => `<button class="chip sm" data-concept="${r}">${CONCEPTS[r].emoji} ${esc(CONCEPTS[r].term)}</button>`).join('')}</div></div>` : ''}
      <div class="cs-actions">
        <button class="btn ${learned ? 'btn-success' : 'btn-primary'}" data-action="learn-concept" data-id="${id}" ${learned ? 'disabled' : ''}>${learned ? '✓ Dominado' : '¡Lo entendí! · +5 XP'}</button>
        ${lesson ? `<button class="btn btn-outline" data-action="open-lesson" data-id="${lesson.id}">📚 Lección: ${esc(lesson.title)}</button>` : ''}
      </div>
    </div>`);
  }

  /* =========================================================
     SESIÓN (lección o quiz): tarjetas + preguntas
     ========================================================= */
  function runSession({ title, emoji, cards = [], quiz = [], xp = 20, endTitle = '¡Lección completada!', onDone }) {
    const steps = [...cards.map(c => ({ t: 'card', ...c })), ...quiz.map(q => ({ t: 'quiz', ...q }))];
    let i = 0, correct = 0, qn = 0;
    const root = openOverlay(`<div class="session">
      <div class="session-top">
        <button class="icon-btn" data-action="close-overlay" aria-label="Cerrar">${icon('x')}</button>
        <div class="progress"><div class="progress-fill" id="ses-prog"></div></div>
        <span class="ses-xp">${icon('bolt')}${xp}</span>
      </div>
      <div class="session-body" id="ses-body"></div>
      <div class="session-foot" id="ses-foot"></div>
    </div>`);
    const body = root.querySelector('#ses-body'), foot = root.querySelector('#ses-foot'), prog = root.querySelector('#ses-prog');

    function next() { i++; render(); }

    function render() {
      prog.style.width = (i / steps.length) * 100 + '%';
      body.scrollTop = 0;
      if (i >= steps.length) return finish();
      const st = steps[i];
      if (st.t === 'card') {
        body.innerHTML = `<div class="ses-card anim-in"><div class="ses-kicker">${emoji} ${esc(title)} · ${i + 1}/${cards.length}</div><h2>${esc(st.title)}</h2><div class="ses-text">${rich(st.body)}</div></div>`;
        foot.innerHTML = `<button class="btn btn-primary btn-block" id="ses-next">Continuar</button>`;
        foot.querySelector('#ses-next').onclick = next;
        return;
      }
      qn++;
      const order = shuffle([...st.options.keys()]);
      body.innerHTML = `<div class="ses-card anim-in"><div class="ses-kicker">Pregunta ${qn} de ${quiz.length}</div><h2>${esc(st.q)}</h2>
        <div class="options">${order.map((k, j) => `<button class="option" data-k="${k}"><span class="opt-key">${'ABCD'[j]}</span>${esc(st.options[k])}</button>`).join('')}</div></div>`;
      foot.innerHTML = `<button class="btn btn-primary btn-block" disabled>Elige una respuesta</button>`;
      let answered = false;
      body.querySelectorAll('.option').forEach(b => {
        b.onclick = () => {
          if (answered) return;
          answered = true;
          const k = +b.dataset.k, ok = k === st.answer;
          if (ok) correct++;
          body.querySelectorAll('.option').forEach(x => {
            x.disabled = true;
            const xk = +x.dataset.k;
            if (xk === st.answer) x.classList.add('correct');
            else if (xk === k) x.classList.add('wrong');
          });
          foot.innerHTML = `<div class="feedback ${ok ? 'ok' : 'ko'} anim-in">
            <div class="fb-title">${ok ? '¡Correcto! 🎉' : 'Casi… 💡'}</div>
            ${st.explain ? `<p>${esc(st.explain)}</p>` : ''}
            <button class="btn btn-block ${ok ? 'btn-success' : 'btn-primary'}" id="ses-next">Continuar</button>
          </div>`;
          foot.querySelector('#ses-next').onclick = next;
        };
      });
    }

    function finish() {
      const gained = onDone ? (onDone(correct, quiz.length) || 0) : 0;
      const perfect = quiz.length > 0 && correct === quiz.length;
      body.innerHTML = `<div class="ses-end">
        <div class="big">${perfect ? '🏆' : '🎉'}</div>
        <h2>${endTitle}</h2>
        <p class="muted">${perfect ? '¡Pleno! Ni un solo fallo.' : 'Buen trabajo. Un poco cada día y lo dominarás.'}</p>
        <div class="score-row">
          <div class="score-box"><span class="muted small">Aciertos</span><b>${correct}/${quiz.length}</b></div>
          <div class="score-box xp"><span class="muted small">Experiencia</span><b>+${gained} XP</b></div>
        </div>
      </div>`;
      foot.innerHTML = `<button class="btn btn-primary btn-block" data-action="close-overlay">Continuar</button>`;
      confetti();
    }

    render();
  }

  function openLesson(id, force = false) {
    const l = allLessons().find(x => x.id === id);
    if (!l) return;
    if (lessonState(id) === 'locked' && !force) {
      toast('🔒 Completa la lección anterior para desbloquearla');
      return;
    }
    runSession({
      title: l.title, emoji: l.emoji, cards: l.cards, quiz: l.quiz, xp: l.xp,
      onDone: (c, t) => {
        if (!S().completedLessons.includes(id)) {
          const gained = l.xp + (c === t ? 5 : 0);
          Store.update(s => { s.completedLessons.push(id); });
          Store.addXP(gained);
          return gained;
        }
        Store.addXP(5);
        return 5;
      },
    });
  }

  function openDailyQuiz() {
    const today = Store.dayKey();
    const items = sortedNews().slice(0, 3);
    const already = S().quizDone === today;
    runSession({
      title: 'Quiz del día', emoji: '🎯', quiz: items.map(n => n.quiz), xp: 30, endTitle: already ? '¡Repaso hecho!' : '¡Quiz completado!',
      onDone: (c, t) => {
        if (already) return 0;
        Store.update(s => { s.quizDone = today; if (c === t) s.perfectQuiz = true; });
        Store.addXP(c * 10);
        return c * 10;
      },
    });
  }

  /* =========================================================
     BRIEFING (formato stories)
     ========================================================= */
  function openBriefing(audio = false) {
    const items = sortedNews().slice(0, 5);
    const stories = [{ t: 'intro' }, ...items.map(n => ({ t: 'news', n })), { t: 'outro' }];
    let i = 0, audioOn = audio, tok = 0, gained = 0;
    const name = S().name;

    function onKey(e) {
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') go(-1);
    }

    const root = openOverlay(`<div class="stories"><div class="stories-inner">
      <div class="st-bars">${stories.map(() => '<div class="st-bar"><div class="st-fill"></div></div>').join('')}</div>
      <div class="st-top">
        <div class="st-brand">${LOGO}<span>Briefing · ${fmtDateShort()}</span></div>
        <div class="st-btns">
          <button class="icon-btn glass ${audioOn ? 'on' : ''}" id="st-audio" title="Modo audio" aria-label="Modo audio">${icon('headphones')}</button>
          <button class="icon-btn glass" data-action="close-overlay" aria-label="Cerrar">${icon('x')}</button>
        </div>
      </div>
      <div class="st-tap st-prev" id="st-prev"></div>
      <div class="st-tap st-next" id="st-next"></div>
      <div class="st-stage" id="st-stage"></div>
    </div></div>`, { onClose: () => { tok++; stopSpeak(); document.removeEventListener('keydown', onKey); } });

    const stage = root.querySelector('#st-stage');
    const bars = [...root.querySelectorAll('.st-fill')];

    function storyHTML(st) {
      if (st.t === 'intro') {
        return `<div class="st-card st-intro">
          <div class="st-big">☀️</div>
          <h2>${greeting()}${name ? ', ' + esc(name) : ''}</h2>
          <p class="st-lead">Hoy hay <b>5 historias</b> que importan en IA. Te las cuento en 3 minutos.</p>
          <p class="st-hint">Toca a la derecha para avanzar →</p>
        </div>`;
      }
      if (st.t === 'news') {
        const n = st.n, c = catOf(n.cat);
        return `<div class="st-card cat-${n.cat}">
          <div class="st-bg"></div><span class="st-emoji">${n.emoji}</span><div class="st-shade"></div>
          <div class="st-content">
            <div class="st-kicker">${importanceBadge(n)}<span>${c.emoji} ${c.label}</span></div>
            <h2>${esc(n.title)}</h2>
            <ul>${n.bullets.slice(0, 2).map(b => `<li>${esc(plain(b))}</li>`).join('')}</ul>
            <button class="btn btn-white st-cta" data-action="story-open" data-id="${n.id}">Leer completa ${icon('chevron-right')}</button>
          </div>
        </div>`;
      }
      return `<div class="st-card st-intro">
        <div class="st-big">🎉</div>
        <h2>¡Ya estás al día!</h2>
        <p class="st-lead">${gained ? `Briefing completado · <b>+${gained} XP</b>` : 'Briefing repasado.'}</p>
        <div class="st-outro-actions">
          <button class="btn btn-white st-cta" data-action="story-quiz">🎯 Hacer el quiz del día</button>
          <button class="btn btn-glass st-cta" data-action="close-overlay">Cerrar</button>
        </div>
      </div>`;
    }

    function storyText(st) {
      if (st.t === 'intro') return `${greeting()}${name ? ', ' + name : ''}. Este es tu briefing de inteligencia artificial. Hoy tenemos cinco historias.`;
      if (st.t === 'news') return `${st.n.title}. ${st.n.bullets.slice(0, 2).map(plain).join(' ')}`;
      return 'Ya estás al día. ¡Nos vemos mañana!';
    }

    function completeBriefing() {
      const today = Store.dayKey();
      if (S().briefingDone === today) return 0;
      Store.update(s => { s.briefingDone = today; });
      Store.addXP(20);
      confetti();
      return 20;
    }

    function go(d) {
      const ni = i + d;
      if (ni < 0) return;
      if (ni >= stories.length) { closeOverlay(); return; }
      i = ni;
      show();
    }

    function show() {
      tok++;
      const my = tok;
      stopSpeak();
      bars.forEach((b, j) => {
        b.style.animation = 'none';
        b.onanimationend = null;
        b.classList.remove('listening');
        b.style.width = j < i ? '100%' : '0%';
      });
      const st = stories[i], bar = bars[i];
      if (st.t === 'outro') {
        gained = completeBriefing();
        bar.style.width = '100%';
      }
      stage.innerHTML = storyHTML(st);
      if (audioOn) {
        bar.style.width = '100%';
        bar.classList.add('listening');
        speak(storyText(st), () => { if (my === tok && st.t !== 'outro') go(1); });
      } else if (st.t !== 'outro') {
        const dur = st.t === 'intro' ? 5 : 10;
        void bar.offsetWidth;
        bar.style.width = '';
        bar.style.animation = `stfill ${dur}s linear forwards`;
        bar.onanimationend = () => { if (my === tok) go(1); };
      }
    }

    root.querySelector('#st-prev').onclick = () => go(-1);
    root.querySelector('#st-next').onclick = () => go(1);
    root.querySelector('#st-audio').onclick = e => {
      audioOn = !audioOn;
      e.currentTarget.classList.toggle('on', audioOn);
      toast(audioOn ? '🎧 Modo audio activado' : 'Modo audio desactivado');
      show();
    };
    document.addEventListener('keydown', onKey);
    show();
  }

  /* =========================================================
     BIENVENIDA (onboarding)
     ========================================================= */
  function openOnboarding() {
    let step = 0;
    const data = { name: '', level: 'principiante', interests: [] };
    const root = openOverlay(`<div class="onb" id="onb"></div>`, { locked: true });
    const el = root.querySelector('#onb');
    const TOTAL = 5;

    const levels = [
      { id: 'principiante', emoji: '🌱', title: 'Principiante', desc: 'Uso ChatGPT o Claude de vez en cuando' },
      { id: 'intermedio', emoji: '🚀', title: 'Intermedio', desc: 'Uso la IA a diario y conozco lo básico' },
      { id: 'experto', emoji: '🧠', title: 'Experto', desc: 'Construyo cosas con APIs y agentes' },
    ];

    function render() {
      const dots = `<div class="onb-dots">${Array.from({ length: TOTAL }, (_, k) => `<i class="${k === step ? 'on' : ''}"></i>`).join('')}</div>`;
      let body = '', btn = 'Continuar';
      if (step === 0) {
        body = `${LOGO.replace('class="logo"', 'class="logo onb-logo"')}
          <h1>Domina la IA, un día a la vez.</h1>
          <p class="lead">Las noticias de IA que importan, explicadas a tu nivel, y una ruta para aprenderlo todo: desde qué es un token hasta crear tus propios agentes.</p>
          <div class="onb-features">
            <div class="onb-feature"><span>☀️</span><div><b>Briefing de 3 minutos</b><br><span class="muted small">Lo importante del día, cada mañana</span></div></div>
            <div class="onb-feature"><span>🧩</span><div><b>Cada noticia te enseña algo</b><br><span class="muted small">Toca un concepto y apréndelo al momento</span></div></div>
            <div class="onb-feature"><span>🔥</span><div><b>Rachas, retos y logros</b><br><span class="muted small">5 minutos al día que suman</span></div></div>
          </div>`;
        btn = 'Empezar';
      } else if (step === 1) {
        body = `<h1>¿Cómo te llamas?</h1><p class="lead">Para saludarte cada mañana.</p>
          <input class="input" id="onb-name" placeholder="Tu nombre" maxlength="24" value="${esc(data.name)}" autocomplete="off">`;
      } else if (step === 2) {
        body = `<h1>¿Cuál es tu nivel con la IA?</h1><p class="lead">Adaptaremos las explicaciones. Puedes cambiarlo cuando quieras.</p>
          <div class="choices">${levels.map(l => `<button class="choice ${data.level === l.id ? 'active' : ''}" data-onb-level="${l.id}"><span class="c-emoji">${l.emoji}</span><div><b>${l.title}</b><span>${l.desc}</span></div></button>`).join('')}</div>`;
      } else if (step === 3) {
        body = `<h1>¿Qué te interesa?</h1><p class="lead">Elige los temas para tu sección «Para ti».</p>
          <div class="chip-row" style="margin-top:18px">${CATEGORIES.map(c => `<button class="chip ${data.interests.includes(c.id) ? 'active' : ''}" data-onb-int="${c.id}">${c.emoji} ${c.label}</button>`).join('')}</div>`;
      } else {
        body = `<div style="font-size:84px;animation:pop .6s">🎉</div>
          <h1>¡Todo listo${data.name ? ', ' + esc(data.name) : ''}!</h1>
          <p class="lead">Tu primer briefing te está esperando. Te regalamos <b>10 XP</b> de bienvenida.</p>`;
        btn = 'Entrar a Pulso';
      }
      el.innerHTML = `${dots}<div class="onb-body">${body}</div>
        <button class="btn btn-primary btn-block" id="onb-next">${btn}</button>
        ${step > 0 && step < TOTAL - 1 ? '<button class="btn btn-block" id="onb-back" style="margin-top:6px">Atrás</button>' : ''}`;

      const nameInput = el.querySelector('#onb-name');
      if (nameInput) {
        nameInput.focus();
        nameInput.oninput = () => { data.name = nameInput.value.trim(); };
        nameInput.onkeydown = e => { if (e.key === 'Enter') el.querySelector('#onb-next').click(); };
      }
      el.querySelectorAll('[data-onb-level]').forEach(b => { b.onclick = () => { data.level = b.dataset.onbLevel; render(); }; });
      el.querySelectorAll('[data-onb-int]').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.onbInt;
          data.interests = data.interests.includes(id) ? data.interests.filter(x => x !== id) : [...data.interests, id];
          b.classList.toggle('active');
        };
      });
      const back = el.querySelector('#onb-back');
      if (back) back.onclick = () => { step--; render(); };
      el.querySelector('#onb-next').onclick = () => {
        if (step < TOTAL - 1) { step++; render(); return; }
        Store.update(s => { s.name = data.name; s.level = data.level; s.interests = data.interests; s.onboarded = true; });
        closeOverlay(false, true);
        Store.addXP(10);
        confetti();
      };
    }
    render();
  }

  /* =========================================================
     EVENTOS AL MONTAR UNA PANTALLA (inputs con escritura)
     ========================================================= */
  function mount(route) {
    if (route.name === 'noticias') {
      const input = document.getElementById('feed-search');
      input.oninput = () => { feedQuery = input.value; document.getElementById('feed-list').innerHTML = feedList(); };
    }
    if (route.name === 'glosario') {
      const input = document.getElementById('gloss-search');
      input.oninput = () => { document.getElementById('gloss-grid').innerHTML = glossGrid(input.value); };
    }
    if (route.name === 'lab') {
      const ta = document.getElementById('prompt-input');
      const id = LAB_CHALLENGES[labIndex].id;
      ta.oninput = () => { labDrafts[id] = ta.value; document.getElementById('prompt-count').textContent = `${ta.value.length} caracteres`; };
    }
    if (route.name === 'perfil') {
      const input = document.getElementById('name-input');
      input.onchange = () => { Store.update(s => { s.name = input.value.trim(); }); App.render(); };
    }
    if (route.name === 'noticia') {
      const n = NEWS.find(x => x.id === route.id);
      if (n && !S().readNews.includes(n.id)) {
        Store.update(s => { s.readNews.push(n.id); });
        Store.addXP(5);
      }
    }
  }

  /* =========================================================
     ACCIONES (botones con data-action)
     ========================================================= */
  const newsById = id => NEWS.find(n => n.id === id);

  const actions = {
    'briefing': () => openBriefing(false),
    'briefing-audio': () => openBriefing(true),
    'daily-quiz': () => openDailyQuiz(),
    'lesson': el => openLesson(el.dataset.id, el.dataset.force === '1'),
    'open-lesson': el => { closeSheet(true); openLesson(el.dataset.id, true); },
    'story-open': el => { closeOverlay(true); location.hash = '#/noticia/' + el.dataset.id; },
    'story-quiz': () => { closeOverlay(true); openDailyQuiz(); },
    'close-overlay': () => closeOverlay(),
    'close-sheet': () => closeSheet(),
    'back': () => { if (history.length > 1) history.back(); else location.hash = '#/noticias'; },
    'source': () => toast('🔗 En la fase 2 enlazará al artículo original'),
    'install': async () => {
      const prompt = window.PULSO_INSTALL;
      if (!prompt) return;
      prompt.prompt();
      const { outcome } = await prompt.userChoice;
      window.PULSO_INSTALL = null;
      if (outcome !== 'accepted') toast('Puedes instalarla cuando quieras desde Perfil');
      App.render();
    },
    'share-app': async () => {
      const url = location.origin + location.pathname;
      const text = 'Mira Pulso: las noticias de IA explicadas a tu nivel y una ruta para aprender IA desde cero. Gratis 👉';
      try {
        if (navigator.share) await navigator.share({ title: 'Pulso', text, url });
        else { await navigator.clipboard.writeText(`${text} ${url}`); toast('📋 Enlace copiado: pégalo en WhatsApp o donde quieras'); }
      } catch (e) { /* el usuario canceló */ }
    },
    'install-dismiss': () => {
      try { localStorage.setItem('pulso.installDismissed', '1'); } catch (e) { /* nada */ }
      toast('Puedes instalarla más tarde desde Perfil');
      App.render();
    },

    'save': el => {
      const id = el.dataset.id;
      const was = S().saved.includes(id);
      Store.update(s => { s.saved = was ? s.saved.filter(x => x !== id) : [...s.saved, id]; });
      toast(was ? 'Quitada de guardadas' : '🔖 Guardada para más tarde');
      App.render();
    },
    'listen': el => {
      const n = newsById(el.dataset.id);
      if (speak(`${n.title}. ${n.bullets.map(plain).join(' ')} Por qué importa: ${plain(n.why)}`)) toast('🎧 Leyendo la noticia…');
    },
    'share': async el => {
      const n = newsById(el.dataset.id);
      const text = `${n.title} — vía Pulso`;
      try {
        if (navigator.share) await navigator.share({ title: n.title, text });
        else { await navigator.clipboard.writeText(text); toast('📋 Copiado al portapapeles'); }
      } catch (e) { /* el usuario canceló */ }
    },
    'explain-level': el => {
      explainLevel = el.dataset.level;
      const n = newsById(el.dataset.id);
      document.querySelectorAll('#explain-seg button').forEach(b => b.classList.toggle('active', b.dataset.level === explainLevel));
      const p = document.getElementById('explain-text');
      p.classList.remove('anim-in'); void p.offsetWidth; p.classList.add('anim-in');
      p.innerHTML = rich(n.explain[explainLevel]);
    },
    'mini-quiz': el => {
      const id = el.dataset.id, k = +el.dataset.k;
      if (S().miniQuiz[id] !== undefined) return;
      const n = newsById(id);
      Store.update(s => { s.miniQuiz[id] = k; });
      if (k === n.quiz.answer) Store.addXP(5);
      document.getElementById('mini-quiz').innerHTML = miniQuiz(n);
    },
    'feed-cat': el => {
      feedCat = el.dataset.cat;
      if (feedCat === 'parati' && !S().interests.length) toast('💜 Elige tus temas en Perfil para personalizar «Para ti»');
      document.getElementById('feed-chips').innerHTML = feedChips();
      document.getElementById('feed-list').innerHTML = feedList();
    },
    'learn-concept': el => {
      const id = el.dataset.id;
      if (S().learnedConcepts.includes(id)) return;
      Store.update(s => { s.learnedConcepts.push(id); });
      Store.addXP(5);
      el.className = 'btn btn-success';
      el.disabled = true;
      el.textContent = '✓ Dominado';
    },
    'lab-challenge': el => { labIndex = +el.dataset.i; App.render(); },
    'lab-eval': () => {
      const ch = LAB_CHALLENGES[labIndex];
      const text = (document.getElementById('prompt-input').value || '').trim();
      if (text.length < 10) { toast('✍️ Escribe un prompt un poco más largo'); return; }
      const r = evaluatePrompt(text);
      r.template = buildTemplate(text, r.checks);
      labResults[ch.id] = r;
      labDrafts[ch.id] = text;
      const prev = S().labBest[ch.id];
      if (prev == null || r.score > prev) Store.update(s => { s.labBest[ch.id] = r.score; });
      if (r.score >= 80 && (prev == null || prev < 80)) Store.addXP(15);
      App.render();
      const res = document.getElementById('lab-result');
      if (res) res.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    'copy-template': async () => {
      const r = labResults[LAB_CHALLENGES[labIndex].id];
      try { await navigator.clipboard.writeText(r.template); toast('📋 Plantilla copiada'); }
      catch (e) { toast('No se pudo copiar'); }
    },
    'set-level': el => { Store.update(s => { s.level = el.dataset.level; }); explainLevel = null; App.render(); },
    'toggle-interest': el => {
      const id = el.dataset.cat;
      Store.update(s => { s.interests = s.interests.includes(id) ? s.interests.filter(x => x !== id) : [...s.interests, id]; });
      App.render();
    },
    'set-theme': el => { Store.update(s => { s.theme = el.dataset.theme; }); App.applyTheme(); App.renderNav(); App.render(); },
    'toggle-theme': () => { Store.update(s => { s.theme = s.theme === 'light' ? 'dark' : 'light'; }); App.applyTheme(); App.renderNav(); App.render(); },
    'reset': () => {
      if (confirm('¿Seguro? Se borrará todo tu progreso.')) { Store.reset(); location.hash = '#/hoy'; location.reload(); }
    },
  };

  return { hoy, feed, detail, learn, glossary, lab, profile, rail, statChips, mount, actions, openConcept, openOnboarding };
})();
