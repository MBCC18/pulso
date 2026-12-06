/* =========================================================
   PULSO · Pantallas: portada, noticias, detalle, búsqueda,
   biblioteca, ajustes y metodología.
   Todo texto que venga de noticias pasa por esc() o rich().
   ========================================================= */
(() => {
  const S = () => Store.state;
  const META = () => window.PULSO_NEWS_META || null;
  let feedCat = 'todas';
  let feedQuery = '';
  let explainLevel = null;

  /* ---------- Utilidades de noticias ---------- */
  const catOf = id => CATEGORIES.find(c => c.id === id) || { id, label: id };
  const byImportance = () => [...NEWS].sort((a, b) => b.importance - a.importance || new Date(b.published) - new Date(a.published));
  const byDate = () => [...NEWS].sort((a, b) => new Date(b.published) - new Date(a.published));
  const dekOf = n => n.dek || plain((n.bullets || [])[0] || '');
  const sourceLine = n => n.sources > 1 ? `${n.source} y ${n.sources - 1} ${n.sources === 2 ? 'medio más' : 'medios más'}` : n.source;

  const EVIDENCE = {
    confirmado: { label: 'Confirmado', desc: 'Hechos verificables, documentos o datos públicos.' },
    anuncio: { label: 'Anuncio de la empresa', desc: 'Lo afirma la propia empresa; aún sin verificación independiente.' },
    informe: { label: 'Información periodística', desc: 'Publicado por medios a partir de sus propias fuentes.' },
    analisis: { label: 'Análisis u opinión', desc: 'Interpretación de un autor, no un hecho nuevo.' },
    rumor: { label: 'Sin confirmar', desc: 'Filtraciones o especulación. Tómalo con cautela.' },
  };
  function evidenceOf(n) {
    if (n.evidence && EVIDENCE[n.evidence]) return { key: n.evidence, ...EVIDENCE[n.evidence], note: n.evidenceNote };
    if (typeof n.hype === 'number') {
      const lvl = n.hype < 35 ? 'baja' : n.hype < 65 ? 'media' : 'alta';
      return { key: `hype-${lvl}`, label: `Expectación ${lvl}`, desc: 'Cuánto hay de promesa frente a hechos comprobados.', note: n.hypeNote };
    }
    return null;
  }

  const catTag = id => `<span class="cat cat-${esc(id)}">${esc(catOf(id).label)}</span>`;

  function newsMeta(n, { time = true } = {}) {
    return `<p class="meta"><span>${esc(sourceLine(n))}</span>${time ? `<span>${timeAgo(n.published)}</span>` : ''}<span>${n.readMin || 3} min de lectura</span></p>`;
  }

  function storyLink(n, size = 'md') {
    const read = S().readNews.includes(n.id) ? ' is-read' : '';
    return `<article class="story story-${size}${read}">
      ${catTag(n.cat)}
      <h3 class="story-title"><a href="#/noticia/${esc(n.id)}">${esc(n.title)}</a></h3>
      ${size !== 'sm' ? `<p class="story-dek">${esc(dekOf(n))}</p>` : ''}
      ${newsMeta(n)}
    </article>`;
  }

  const emptyNews = () => `<div class="empty"><p><b>No se han podido cargar las noticias.</b></p><p>Comprueba tu conexión y vuelve a intentarlo. Si ya habías abierto Pulso antes, se mostrarán las últimas guardadas.</p><button class="btn" data-action="reload">Reintentar</button></div>`;

  /* =========================================================
     PORTADA
     ========================================================= */
  Views.home = () => {
    const m = META();
    if (!NEWS.length) return `<header class="page-head"><h1 class="display">${capitalize(fmtLongDate())}</h1></header>${emptyNews()}`;
    const top = byImportance();
    const [lead, ...rest] = top;
    const featured = rest.slice(0, 4);
    const featuredIds = new Set([lead, ...featured].map(n => n.id));
    const latest = byDate().filter(n => !featuredIds.has(n.id)).slice(0, 6);
    const nSources = (m && m.sourcesList) ? m.sourcesList.length : null;

    const topics = CATEGORIES.map(c => ({ c, items: byDate().filter(n => n.cat === c.id).slice(0, 3) })).filter(t => t.items.length);

    return `
      <header class="masthead">
        <h1 class="masthead-date">${capitalize(fmtLongDate())}</h1>
        <div class="masthead-row">
          <p class="masthead-status"><span class="live-dot" aria-hidden="true"></span>${m ? `Actualizado ${timeAgo(m.generatedAt)}. ${NEWS.length} noticias${nSources ? ` de ${nSources} fuentes` : ''}.` : ''}</p>
          <button class="btn btn-quiet" data-action="listen-digest">${icon('headphones')}<span>Escuchar el resumen</span></button>
        </div>
      </header>

      ${S().introDismissed ? '' : `<aside class="intro-note">
        <p>Pulso reúne cada día las noticias de IA más relevantes de ${nSources || 'más de diez'} fuentes, las resume y explica los conceptos a tu nivel. Cada noticia enlaza a sus fuentes originales.</p>
        <p class="intro-actions"><a href="#/acerca">Cómo funciona</a><a href="#/ajustes">Elegir nivel de explicación</a><button class="link-btn" data-action="dismiss-intro">Entendido</button></p>
      </aside>`}

      <article class="lead">
        ${catTag(lead.cat)}
        <h2 class="lead-title"><a href="#/noticia/${esc(lead.id)}">${esc(lead.title)}</a></h2>
        <p class="lead-dek">${esc(dekOf(lead))}</p>
        ${newsMeta(lead)}
      </article>

      <section class="featured" aria-label="Destacadas">${featured.map(n => storyLink(n)).join('')}</section>

      ${latest.length ? `<section class="block">
        <h2 class="block-title">Última hora</h2>
        <ul class="timeline">${latest.map(n => `<li>
          <time datetime="${esc(n.published)}">${fmtClock(n.published)}</time>
          <div>${catTag(n.cat)}<a class="timeline-title" href="#/noticia/${esc(n.id)}">${esc(n.title)}</a></div>
        </li>`).join('')}</ul>
      </section>` : ''}

      <section class="block">
        <h2 class="block-title">Por temas</h2>
        <div class="topics">${topics.map(t => `<div class="topic">
          <h3 class="topic-title"><a href="#/noticias/${t.c.id}" class="cat-${t.c.id}"><span class="cat-swatch"></span>${esc(t.c.label)}</a></h3>
          <ul>${t.items.map(n => `<li><a href="#/noticia/${esc(n.id)}">${esc(n.title)}</a></li>`).join('')}</ul>
        </div>`).join('')}</div>
      </section>

      ${Views.learnTeaser ? Views.learnTeaser() : ''}`;
  };

  /* =========================================================
     NOTICIAS (listado)
     ========================================================= */
  Views.news = route => {
    // Con categoría en la dirección (#/noticias/modelos) se filtra; sin ella, se muestran todas
    feedCat = CATEGORIES.some(c => c.id === route.id) || route.id === 'parati' ? route.id : 'todas';
    const tabs = [{ id: 'todas', label: 'Todas' }, { id: 'parati', label: 'Para ti' }, ...CATEGORIES];
    return `
      <header class="page-head">
        <h1 class="display">Noticias</h1>
        <p class="page-lead">${META() ? `Actualizado ${timeAgo(META().generatedAt)}. Se renuevan cada seis horas.` : ''}</p>
      </header>
      <div class="toolbar">
        <label class="field-search">${icon('search')}<span class="sr-only">Filtrar noticias</span>
          <input id="feed-search" type="search" placeholder="Filtrar por palabra" value="${esc(feedQuery)}" autocomplete="off"></label>
      </div>
      <nav class="tabs" aria-label="Temas" id="feed-tabs">${tabs.map(t => `<button class="tab-btn ${feedCat === t.id ? 'is-active' : ''}" data-action="feed-cat" data-cat="${t.id}" aria-pressed="${feedCat === t.id}">${esc(t.label)}</button>`).join('')}</nav>
      <div id="feed-list">${feedList()}</div>`;
  };

  function feedList() {
    if (!NEWS.length) return emptyNews();
    let list = byDate();
    if (feedCat === 'parati') {
      if (!S().interests.length) return `<div class="empty"><p>Elige en <a href="#/ajustes">Ajustes</a> los temas que te interesan y aquí verás solo esas noticias.</p></div>`;
      list = list.filter(n => S().interests.includes(n.cat));
    } else if (feedCat !== 'todas') list = list.filter(n => n.cat === feedCat);
    const q = norm(feedQuery.trim());
    if (q) list = list.filter(n => norm(`${n.title} ${dekOf(n)} ${n.source}`).includes(q));
    if (!list.length) return `<div class="empty"><p>No hay noticias con ese filtro.</p></div>`;
    const groups = [];
    for (const n of list) {
      const label = dayLabel(n.published);
      const g = groups.find(x => x.label === label);
      if (g) g.items.push(n); else groups.push({ label, items: [n] });
    }
    return groups.map(g => `<section class="day-group"><h2 class="day-title">${esc(g.label)}</h2>
      <ul class="news-list">${g.items.map(n => `<li class="news-item${S().readNews.includes(n.id) ? ' is-read' : ''}">
        <time datetime="${esc(n.published)}">${fmtClock(n.published)}</time>
        <div>${catTag(n.cat)}<h3 class="story-title"><a href="#/noticia/${esc(n.id)}">${esc(n.title)}</a></h3>
          <p class="story-dek">${esc(dekOf(n))}</p>${newsMeta(n, { time: false })}</div>
      </li>`).join('')}</ul></section>`).join('');
  }

  /* =========================================================
     DETALLE DE NOTICIA
     ========================================================= */
  Views.article = route => {
    const n = NEWS.find(x => x.id === route.id);
    if (!n) return `<div class="empty"><p><b>Esta noticia ya no está disponible.</b></p><p>Las noticias se conservan unos días. <a href="#/noticias">Ver las noticias actuales</a>.</p></div>`;
    const lvl = explainLevel || S().level;
    const saved = S().savedNews.includes(n.id);
    const ev = evidenceOf(n);
    const related = NEWS.filter(x => x.id !== n.id && (x.cat === n.cat || (x.concepts || []).some(k => (n.concepts || []).includes(k)))).slice(0, 3);
    const terms = (n.concepts || []).filter(id => CONCEPTS[id]);
    const section = (title, html) => html ? `<section class="art-section"><h2>${title}</h2>${html}</section>` : '';

    return `<article class="article">
      <nav class="crumbs" aria-label="Ruta"><a href="#/noticias">Noticias</a>${icon('chevron')}<a href="#/noticias/${esc(n.cat)}">${esc(catOf(n.cat).label)}</a></nav>
      <h1 class="article-title">${esc(n.title)}</h1>
      <p class="article-dek">${esc(dekOf(n))}</p>
      <div class="article-byline">
        <p class="meta"><span>${esc(sourceLine(n))}</span><span>${n.published ? capitalize(dayLabel(n.published)) + ', ' + fmtClock(n.published) : ''}</span><span>${n.readMin || 3} min de lectura</span></p>
        <div class="article-actions">
          <button class="btn btn-quiet${saved ? ' is-on' : ''}" data-action="save-news" data-id="${esc(n.id)}" aria-pressed="${saved}">${icon('bookmark')}<span>${saved ? 'Guardada' : 'Guardar'}</span></button>
          <button class="btn btn-quiet" data-action="listen-article" data-id="${esc(n.id)}">${icon('headphones')}<span>Escuchar</span></button>
          <button class="btn btn-quiet" data-action="share-news" data-id="${esc(n.id)}">${icon('share')}<span>Compartir</span></button>
          ${n.link ? `<a class="btn btn-quiet" href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">${icon('external')}<span>Fuente original</span></a>` : ''}
        </div>
      </div>

      ${n.sensitive ? `<div class="notice notice-warn">${icon('alert')}<p><b>Tema delicado.</b> Afecta a personas reales y puede incluir acusaciones sin probar. Contrasta con la fuente original antes de sacar conclusiones.</p></div>` : ''}

      <section class="summary-box" aria-label="Resumen">
        <h2>En resumen</h2>
        <ul>${(n.bullets || []).map(b => `<li>${rich(b)}</li>`).join('')}</ul>
      </section>

      <div class="prose">
        ${section('Qué ha pasado', Array.isArray(n.body) && n.body.length ? n.body.map(p => `<p>${rich(p)}</p>`).join('') : '')}
        ${section('Por qué importa', n.why ? `<p>${rich(n.why)}</p>` : '')}
        ${section('Contexto', n.context ? `<p>${rich(n.context)}</p>` : '')}
        ${section('Qué vigilar', n.watch ? `<p>${rich(n.watch)}</p>` : '')}
      </div>

      ${n.explain ? `<section class="explain" aria-labelledby="explain-h">
        <div class="explain-head"><h2 id="explain-h">Explicado por niveles</h2>
          <div class="segmented" role="tablist" aria-label="Nivel">${Object.keys(LEVEL_LABEL).map(l => `<button role="tab" aria-selected="${l === lvl}" class="${l === lvl ? 'is-active' : ''}" data-action="explain-level" data-level="${l}" data-id="${esc(n.id)}">${LEVEL_LABEL[l]}</button>`).join('')}</div>
        </div>
        <p id="explain-text">${rich(n.explain[lvl] || '')}</p>
      </section>` : ''}

      ${ev ? `<section class="evidence"><h2>Grado de confirmación</h2>
        <p class="evidence-label evidence-${esc(ev.key)}">${esc(ev.label)}</p>
        <p class="evidence-desc">${esc(ev.desc)}${ev.note ? ` ${esc(ev.note)}` : ''}</p></section>` : ''}

      ${terms.length ? `<section class="art-terms"><h2>Términos de esta noticia</h2>
        <dl>${terms.map(id => `<div><dt><a href="#/glosario/${id}">${esc(CONCEPTS[id].term)}</a></dt><dd>${esc(CONCEPTS[id].short)}</dd></div>`).join('')}</dl></section>` : ''}

      ${n.coverage && n.coverage.length ? `<section class="coverage"><h2>Fuentes</h2>
        <ul>${n.coverage.map(c => `<li><a href="${esc(c.link)}" target="_blank" rel="noopener noreferrer"><span class="coverage-source">${esc(c.source)}</span><span class="coverage-title">${esc(c.title)}</span></a></li>`).join('')}</ul></section>` : ''}

      <aside class="method-note">
        <p>${n.ai ? `Resumen redactado por un modelo de IA (${esc(n.ai.model)}) a partir de las fuentes enlazadas y revisado por un segundo modelo que contrasta cada afirmación con el texto original.` : 'Resumen redactado con IA a partir de las fuentes enlazadas.'} Puede contener errores. ${n.originalTitle ? `Titular original: «${esc(n.originalTitle)}».` : ''} <a href="#/acerca">Cómo elaboramos las noticias</a>.</p>
      </aside>

      ${related.length ? `<section class="block"><h2 class="block-title">Relacionadas</h2><div class="related">${related.map(r => storyLink(r, 'sm')).join('')}</div></section>` : ''}
    </article>`;
  };

  /* =========================================================
     BÚSQUEDA GLOBAL
     ========================================================= */
  Views.search = route => {
    const q = decodeURIComponent(route.id || '');
    return `<header class="page-head"><h1 class="display">Buscar</h1></header>
      <form class="search-form" id="search-form" role="search">
        <label class="field-search field-lg">${icon('search')}<span class="sr-only">Buscar en Pulso</span>
          <input id="global-search" type="search" name="q" placeholder="Noticias, términos, lecciones o técnicas de prompts" value="${esc(q)}" autocomplete="off"></label>
      </form>
      <div id="search-results">${searchResults(q)}</div>`;
  };

  function searchResults(q) {
    const nq = norm(q.trim());
    if (nq.length < 2) return `<p class="muted">Escribe al menos dos letras.</p>`;
    const has = s => norm(s).includes(nq);
    const news = NEWS.filter(n => has(`${n.title} ${dekOf(n)}`)).slice(0, 8);
    const terms = Object.entries(CONCEPTS).filter(([, c]) => has(`${c.term} ${c.en || ''} ${c.short}`)).slice(0, 12);
    const lessons = UNITS.flatMap(u => u.lessons.map(l => ({ ...l, unit: u }))).filter(l => has(`${l.title} ${l.cards.map(c => plain(c.title + ' ' + c.body)).join(' ')}`)).slice(0, 6);
    const tech = PROMPT_TECHNIQUES.filter(t => has(`${t.title} ${t.summary}`)).map(t => ({ href: `#/prompts/tecnica/${t.id}`, title: t.title, sub: t.summary }));
    const tpl = PROMPT_TEMPLATES.filter(t => has(`${t.title} ${t.when}`)).map(t => ({ href: `#/prompts/plantilla/${t.id}`, title: t.title, sub: t.when }));
    const prompts = [...tech, ...tpl].slice(0, 8);
    const total = news.length + terms.length + lessons.length + prompts.length;
    if (!total) return `<div class="empty"><p>No hay resultados para «${esc(q)}».</p><p>Prueba con otra palabra o busca el término en inglés.</p></div>`;
    const group = (title, items) => items.length ? `<section class="result-group"><h2>${title}</h2><ul class="result-list">${items.join('')}</ul></section>` : '';
    return `<p class="muted">${total} resultados para «${esc(q)}»</p>
      ${group('Glosario', terms.map(([id, c]) => `<li><a href="#/glosario/${id}"><b>${esc(c.term)}</b><span>${esc(c.short)}</span></a></li>`))}
      ${group('Noticias', news.map(n => `<li><a href="#/noticia/${esc(n.id)}"><b>${esc(n.title)}</b><span>${esc(dekOf(n))}</span></a></li>`))}
      ${group('Lecciones', lessons.map(l => `<li><a href="#/leccion/${l.id}"><b>${esc(l.title)}</b><span>${esc(l.unit.title)}</span></a></li>`))}
      ${group('Prompts', prompts.map(p => `<li><a href="${p.href}"><b>${esc(p.title)}</b><span>${esc(p.sub)}</span></a></li>`))}`;
  }

  /* =========================================================
     BIBLIOTECA (guardados y progreso)
     ========================================================= */
  Views.library = () => {
    const s = S();
    const news = NEWS.filter(n => s.savedNews.includes(n.id));
    const terms = s.savedTerms.filter(id => CONCEPTS[id]);
    const totalLessons = UNITS.reduce((a, u) => a + u.lessons.length, 0);
    return `<header class="page-head"><h1 class="display">Biblioteca</h1><p class="page-lead">Lo que has guardado y tu avance. Se guarda solo en este dispositivo.</p></header>
      <section class="block"><h2 class="block-title">Progreso</h2>
        <dl class="stats">
          <div><dt>Lecciones completadas</dt><dd>${s.completedLessons.length} de ${totalLessons}</dd></div>
          <div><dt>Términos que conoces</dt><dd>${s.knownTerms.length} de ${Object.keys(CONCEPTS).length}</dd></div>
          <div><dt>Ejercicios de prompts</dt><dd>${s.completedExercises.length} de ${PROMPT_EXERCISES.length}</dd></div>
          <div><dt>Noticias leídas</dt><dd>${s.readNews.length}</dd></div>
        </dl></section>
      <section class="block"><h2 class="block-title">Noticias guardadas</h2>
        ${news.length ? `<div class="related">${news.map(n => storyLink(n, 'sm')).join('')}</div>` : `<p class="muted">Usa «Guardar» en una noticia para leerla más tarde. Las noticias se conservan unos días.</p>`}</section>
      <section class="block"><h2 class="block-title">Términos guardados</h2>
        ${terms.length ? `<ul class="term-list">${terms.map(id => `<li><a href="#/glosario/${id}"><b>${esc(CONCEPTS[id].term)}</b><span>${esc(CONCEPTS[id].short)}</span></a></li>`).join('')}</ul>` : `<p class="muted">Guarda términos del glosario para repasarlos aquí.</p>`}</section>`;
  };

  /* =========================================================
     AJUSTES
     ========================================================= */
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* ---------- Ajuste de voz ---------- */
  function voiceTip(voices) {
    const ua = navigator.userAgent;
    const hasNatural = voices.some(isNaturalVoice);
    if (isIOS()) return 'Para voces más humanas en iPhone o iPad: Ajustes > Accesibilidad > Contenido leído > Voces > Español, y descarga una voz «Mejorada» o «Premium». Después vuelve a esta pantalla.';
    if (/Android/i.test(ua)) return 'Para voces más humanas en Android, instala o actualiza «Servicios de voz de Google» y descarga los datos de voz en español desde los ajustes de texto a voz del móvil (el nombre del menú cambia según el fabricante).';
    if (/Macintosh/i.test(ua)) return 'Para voces más humanas en Mac: Ajustes del Sistema > Accesibilidad > Contenido leído > Voz del sistema > Gestionar voces, y descarga una voz en español «Mejorada» o «Premium».';
    if (/Windows/i.test(ua) && !/Edg\//.test(ua) && !hasNatural) return 'En Windows, abre Pulso con Microsoft Edge: incluye voces naturales gratuitas como Elvira o Álvaro.';
    return hasNatural ? '' : 'Este navegador solo ofrece voces básicas. Prueba desde otro navegador o desde el móvil.';
  }

  function voiceSetting() {
    if (!('speechSynthesis' in window)) return '';
    const voices = sortedVoices();
    const current = currentVoice();
    const rate = Store.state.speechRate || 1;
    const natural = voices.filter(isNaturalVoice), basic = voices.filter(v => !isNaturalVoice(v));
    const opt = v => `<option value="${esc(v.voiceURI)}" ${current && v.voiceURI === current.voiceURI ? 'selected' : ''}>${esc(voiceLabel(v))}</option>`;
    const tip = voiceTip(voices);
    return `<section class="setting setting-wide" id="voice-setting">
      <div><h2>Voz de lectura</h2><p>La voz con la que se leen las noticias y el resumen del día. Pulso usa las voces de tu dispositivo; las de la lista «Voces naturales» suenan mucho más humanas.</p></div>
      ${voices.length ? `<div class="voice-controls">
        <label class="field-select"><span class="sr-only">Voz</span><select id="voice-select">
          ${natural.length ? `<optgroup label="Voces naturales">${natural.map(opt).join('')}</optgroup>` : ''}
          ${basic.length ? `<optgroup label="${natural.length ? 'Otras voces' : 'Voces disponibles'}">${basic.map(opt).join('')}</optgroup>` : ''}
        </select></label>
        <button class="btn" data-action="voice-test">${icon('headphones')}<span>Probar</span></button>
      </div>
      <div class="voice-rate"><span>Velocidad</span><div class="segmented">${[[0.9, 'Más lenta'], [1, 'Normal'], [1.15, 'Más rápida']].map(([v, l]) => `<button class="${rate === v ? 'is-active' : ''}" aria-pressed="${rate === v}" data-action="set-rate" data-value="${v}">${l}</button>`).join('')}</div></div>`
      : '<p class="muted">Este dispositivo no tiene voces en español instaladas.</p>'}
      ${tip ? `<p class="voice-tip">${icon('info')}<span>${esc(tip)}</span></p>` : ''}
    </section>`;
  }

  Views.settings = () => {
    const s = S();
    const seg = (action, current, opts) => `<div class="segmented">${opts.map(([v, l]) => `<button class="${current === v ? 'is-active' : ''}" aria-pressed="${current === v}" data-action="${action}" data-value="${v}">${l}</button>`).join('')}</div>`;
    let install;
    if (isStandalone()) install = '<p class="muted">Estás usando Pulso como aplicación instalada.</p>';
    else if (window.PULSO_INSTALL) install = `<button class="btn" data-action="install">Instalar Pulso</button>`;
    else if (isIOS()) install = '<p class="muted">En Safari, toca Compartir y después «Añadir a pantalla de inicio».</p>';
    else install = '<p class="muted">Abre Pulso en Chrome (Android) o en Safari (iPhone) para instalarla en tu pantalla de inicio.</p>';

    return `<header class="page-head"><h1 class="display">Ajustes</h1></header>
      <div class="settings">
        <section class="setting"><div><h2>Nivel de explicación</h2><p>Nivel con el que se abren las explicaciones de las noticias. Puedes cambiarlo en cada noticia.</p></div>
          ${seg('set-level', s.level, Object.entries(LEVEL_LABEL))}</section>
        <section class="setting"><div><h2>Apariencia</h2><p>«Automática» sigue la configuración de tu dispositivo.</p></div>
          ${seg('set-theme', s.theme, [['auto', 'Automática'], ['light', 'Clara'], ['dark', 'Oscura']])}</section>
        <section class="setting"><div><h2>Tamaño del texto</h2><p>Afecta a los textos largos de noticias, lecciones y glosario.</p></div>
          ${seg('set-text', s.textSize, [['normal', 'Normal'], ['large', 'Grande']])}</section>
        ${voiceSetting()}
        <section class="setting setting-wide"><div><h2>Temas que te interesan</h2><p>Se usan en el filtro «Para ti» de Noticias.</p></div>
          <div class="chips">${CATEGORIES.map(c => `<button class="chip ${s.interests.includes(c.id) ? 'is-active' : ''}" aria-pressed="${s.interests.includes(c.id)}" data-action="toggle-interest" data-cat="${c.id}">${esc(c.label)}</button>`).join('')}</div></section>
        <section class="setting"><div><h2>Aplicación</h2><p>Instala Pulso para abrirla a pantalla completa y leer sin conexión.</p></div>${install}</section>
        <section class="setting"><div><h2>Compartir Pulso</h2><p>Es gratuita y no necesita cuenta.</p></div><button class="btn" data-action="share-app">${icon('share')}<span>Compartir enlace</span></button></section>
        <section class="setting"><div><h2>Tus datos</h2><p>Tu progreso y tus guardados están solo en este dispositivo. Borrarlos no se puede deshacer.</p></div><button class="btn btn-danger" data-action="reset">Borrar mis datos</button></section>
      </div>`;
  };

  /* =========================================================
     METODOLOGÍA
     ========================================================= */
  Views.about = () => {
    const m = META();
    const sources = (m && m.sourcesList) || [];
    const typeLabel = { oficial: 'Blogs oficiales', medio: 'Medios', comunidad: 'Comunidad' };
    const byType = Object.keys(typeLabel).map(t => ({ t, items: sources.filter(s => s.type === t) })).filter(g => g.items.length);
    return `<article class="article">
      <h1 class="article-title">Cómo funciona Pulso</h1>
      <p class="article-dek">Pulso es una herramienta gratuita para seguir la actualidad de la inteligencia artificial y aprender sus conceptos. Esta página explica de dónde salen las noticias y qué límites tiene el proceso.</p>
      <div class="prose">
        <section class="art-section"><h2>De dónde salen las noticias</h2>
          <p>Cada seis horas, un proceso automático lee las fuentes públicas de la lista inferior, se queda con lo relacionado con la IA y agrupa los artículos que cuentan la misma historia. Cuantos más medios cubren una historia, más arriba aparece.</p></section>
        <section class="art-section"><h2>Cómo se redactan</h2>
          <p>Un modelo de lenguaje lee el artículo original y redacta un resumen propio en español, con su contexto y una explicación por niveles. Después, un segundo modelo compara cada afirmación con el texto original; si encuentra datos que no están en la fuente, el resumen se rehace y, si sigue fallando, se descarta.</p>
          <p>Aun así, los modelos cometen errores. Por eso cada noticia enlaza a sus fuentes, indica el grado de confirmación de lo que cuenta y avisa cuando trata temas delicados sobre personas reales.</p></section>
        <section class="art-section"><h2>Grados de confirmación</h2>
          <dl class="defs">${Object.values(EVIDENCE).map(e => `<div><dt>${e.label}</dt><dd>${e.desc}</dd></div>`).join('')}</dl></section>
        <section class="art-section"><h2>Privacidad</h2>
          <p>Pulso no tiene cuentas ni recoge datos personales. Tu progreso, tus guardados y tus ajustes se guardan solo en tu dispositivo.</p></section>
        <section class="art-section"><h2>Código abierto</h2>
          <p>El código de Pulso es público y puedes revisarlo en <a href="https://github.com/MBCC18/pulso" target="_blank" rel="noopener noreferrer">GitHub</a>.</p></section>
        ${byType.length ? `<section class="art-section"><h2>Fuentes que seguimos</h2>
          ${byType.map(g => `<h3>${typeLabel[g.t]}</h3><ul class="plain-list">${g.items.map(s => `<li>${esc(s.name)}</li>`).join('')}</ul>`).join('')}</section>` : ''}
      </div>
    </article>`;
  };

  /* =========================================================
     DEFINICIÓN RÁPIDA (al tocar un término dentro de un texto)
     ========================================================= */
  Views.openTerm = id => {
    const c = CONCEPTS[id];
    if (!c) return;
    openSheet(`<div class="term-sheet">
      <p class="term-cat">${esc((GLOSSARY_CATEGORIES.find(g => g.id === c.cat) || {}).label || '')}</p>
      <h2>${esc(c.term)}</h2>${c.en && c.en !== c.term ? `<p class="term-en">${esc(c.en)}</p>` : ''}
      <p class="term-short">${esc(c.short)}</p>
      <p>${esc(c.long)}</p>
      <a class="btn" href="#/glosario/${id}" data-action="close-sheet-go" data-href="#/glosario/${id}">Abrir en el glosario</a>
    </div>`, c.term);
  };

  Views.openMenu = () => {
    openSheet(`<nav class="menu-sheet" aria-label="Más opciones">
      <a href="#/biblioteca" data-action="close-sheet-go" data-href="#/biblioteca">${icon('library')}<span>Biblioteca</span></a>
      <a href="#/ajustes" data-action="close-sheet-go" data-href="#/ajustes">${icon('settings')}<span>Ajustes</span></a>
      <a href="#/acerca" data-action="close-sheet-go" data-href="#/acerca">${icon('info')}<span>Cómo funciona Pulso</span></a>
    </nav>`, 'Menú');
  };

  /* =========================================================
     EVENTOS AL MONTAR Y ACCIONES
     ========================================================= */
  Views.mountCore = route => {
    if (route.name === 'noticias') {
      const input = document.getElementById('feed-search');
      input.oninput = () => { feedQuery = input.value; document.getElementById('feed-list').innerHTML = feedList(); };
    }
    if (route.name === 'buscar') {
      const input = document.getElementById('global-search');
      input.oninput = () => {
        document.getElementById('search-results').innerHTML = searchResults(input.value);
        history.replaceState(null, '', `#/buscar/${encodeURIComponent(input.value)}`);
      };
      document.getElementById('search-form').onsubmit = e => { e.preventDefault(); input.blur(); };
      if (!input.value) input.focus();
    }
    if (route.name === 'ajustes') {
      const select = document.getElementById('voice-select');
      if (select) select.onchange = () => { Store.update(s => { s.voiceURI = select.value; }); speak(VOICE_SAMPLE, 'sample'); };
    }
    if (route.name === 'noticia') {
      if (NEWS.some(n => n.id === route.id)) Store.addOnce('readNews', route.id);
      explainLevel = null;
    }
  };

  const newsById = id => NEWS.find(n => n.id === id);
  const VOICE_SAMPLE = 'Hola. Así suena esta voz leyendo las noticias de Pulso. Si no te convence, elige otra en la lista.';

  Object.assign(Actions, {
    'reload': () => location.reload(),
    'dismiss-intro': () => { Store.update(s => { s.introDismissed = true; }); App.render(); },
    'feed-cat': el => {
      feedCat = el.dataset.cat;
      document.querySelectorAll('#feed-tabs .tab-btn').forEach(b => { const on = b.dataset.cat === feedCat; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
      document.getElementById('feed-list').innerHTML = feedList();
    },
    'save-news': el => {
      const on = Store.toggle('savedNews', el.dataset.id);
      el.classList.toggle('is-on', on);
      el.setAttribute('aria-pressed', on);
      el.querySelector('span').textContent = on ? 'Guardada' : 'Guardar';
      toast(on ? 'Guardada en tu biblioteca' : 'Quitada de tu biblioteca');
    },
    'listen-article': el => {
      const n = newsById(el.dataset.id);
      if (speakingId === n.id) { stopSpeak(); el.querySelector('span').textContent = 'Escuchar'; return; }
      const text = [n.title, dekOf(n), ...(Array.isArray(n.body) ? n.body : n.bullets || []), n.why ? `Por qué importa. ${n.why}` : ''].map(plain).join('. ');
      if (speak(text, n.id, () => { el.querySelector('span').textContent = 'Escuchar'; })) el.querySelector('span').textContent = 'Detener';
    },
    'listen-digest': el => {
      if (speakingId === 'digest') { stopSpeak(); el.querySelector('span').textContent = 'Escuchar el resumen'; return; }
      const items = byImportance().slice(0, 5);
      const text = `Resumen de Pulso del ${fmtLongDate()}. ` + items.map((n, i) => `Noticia ${i + 1}. ${n.title}. ${dekOf(n)}`).join(' ');
      if (speak(text, 'digest', () => { el.querySelector('span').textContent = 'Escuchar el resumen'; })) el.querySelector('span').textContent = 'Detener';
    },
    'share-news': async el => {
      const n = newsById(el.dataset.id);
      const url = `${location.origin}${location.pathname}#/noticia/${n.id}`;
      try {
        if (navigator.share) await navigator.share({ title: n.title, url });
        else copyText(`${n.title} ${url}`, 'Enlace copiado');
      } catch (e) { /* cancelado */ }
    },
    'share-app': async () => {
      const url = location.origin + location.pathname;
      const text = 'Pulso: noticias de IA explicadas a tu nivel y un glosario y un taller de prompts para aprender. Gratis y sin cuenta.';
      try {
        if (navigator.share) await navigator.share({ title: 'Pulso', text, url });
        else copyText(`${text} ${url}`, 'Enlace copiado');
      } catch (e) { /* cancelado */ }
    },
    'explain-level': el => {
      explainLevel = el.dataset.level;
      const n = newsById(el.dataset.id);
      el.parentElement.querySelectorAll('button').forEach(b => { const on = b.dataset.level === explainLevel; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); });
      document.getElementById('explain-text').innerHTML = rich(n.explain[explainLevel] || '');
    },
    'set-level': el => { Store.update(s => { s.level = el.dataset.value; }); App.render(); },
    'set-theme': el => { Store.update(s => { s.theme = el.dataset.value; }); App.applyPrefs(); App.render(); },
    'set-text': el => { Store.update(s => { s.textSize = el.dataset.value; }); App.applyPrefs(); App.render(); },
    'toggle-interest': el => { Store.toggle('interests', el.dataset.cat); App.render(); },
    'voice-test': () => speak(VOICE_SAMPLE, 'sample'),
    'set-rate': el => { Store.update(s => { s.speechRate = Number(el.dataset.value); }); App.render(); speak(VOICE_SAMPLE, 'sample'); },
    'install': async () => {
      const p = window.PULSO_INSTALL;
      if (!p) return;
      p.prompt();
      await p.userChoice;
      window.PULSO_INSTALL = null;
      App.render();
    },
    'reset': () => {
      if (confirm('Se borrarán tu progreso, tus guardados y tus ajustes de este dispositivo. ¿Continuar?')) {
        Store.reset();
        toast('Datos borrados');
        App.applyPrefs();
        App.render();
      }
    },
    'close-sheet': () => closeSheet(),
    'close-sheet-go': (el, e) => { e.preventDefault(); closeSheet(); location.hash = el.dataset.href; },
    'open-menu': () => Views.openMenu(),
  });
})();
