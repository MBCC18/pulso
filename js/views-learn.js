/* =========================================================
   PULSO · Pantallas de aprendizaje: curso, lección, glosario
   y ficha de término.
   ========================================================= */
(() => {
  const S = () => Store.state;
  let glossQuery = '';
  let glossCat = 'todas';

  const allLessons = () => UNITS.flatMap((u, ui) => u.lessons.map((l, li) => ({ ...l, unit: u, unitIndex: ui, lessonIndex: li })));
  const sortedTermIds = () => Object.keys(CONCEPTS).sort((a, b) => CONCEPTS[a].term.localeCompare(CONCEPTS[b].term, 'es'));
  const termCat = id => GLOSSARY_CATEGORIES.find(c => c.id === id) || { label: '' };
  const minutes = l => l.min || 4;

  /* Orden "aleatorio" pero estable para las opciones de las preguntas */
  function seededOrder(len, seed) {
    let h = 0;
    for (const ch of String(seed)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
    const arr = [...Array(len).keys()];
    for (let i = len - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = h % (i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }

  /* =========================================================
     CURSO
     ========================================================= */
  Views.learn = () => {
    const done = S().completedLessons;
    const all = allLessons();
    const next = all.find(l => !done.includes(l.id));
    return `<header class="page-head">
        <h1 class="display">Aprender</h1>
        <p class="page-lead">Un curso en ${UNITS.length} unidades para entender la IA y empezar a construir con ella. Puedes seguirlo en orden o ir directamente a lo que te interese.</p>
      </header>
      <div class="course-status">
        <p>${done.length ? `Has completado ${done.length} de ${all.length} lecciones.` : `${all.length} lecciones de unos cinco minutos.`}</p>
        ${next ? `<a class="btn" href="#/leccion/${next.id}">${done.length ? 'Continuar' : 'Empezar'}: ${esc(next.title)}</a>` : '<p>Has terminado el curso.</p>'}
      </div>
      <div class="units">${UNITS.map((u, i) => {
        const d = u.lessons.filter(l => done.includes(l.id)).length;
        return `<section class="unit">
          <header class="unit-head"><span class="unit-num" aria-hidden="true">${i + 1}</span>
            <div><h2>${esc(u.title)}</h2><p>${esc(u.desc)}</p></div>
            <span class="unit-progress">${d}/${u.lessons.length}</span></header>
          <ol class="lesson-list">${u.lessons.map((l, j) => `<li class="${done.includes(l.id) ? 'is-done' : ''}">
            <a href="#/leccion/${l.id}"><span class="lesson-num">${i + 1}.${j + 1}</span><span class="lesson-title">${esc(l.title)}</span>
            <span class="lesson-meta">${done.includes(l.id) ? `${icon('check')}<span class="sr-only">Completada</span>` : `${minutes(l)} min`}</span></a></li>`).join('')}</ol>
        </section>`;
      }).join('')}</div>`;
  };

  /* =========================================================
     LECCIÓN
     ========================================================= */
  Views.lesson = route => {
    const all = allLessons();
    const idx = all.findIndex(l => l.id === route.id);
    if (idx < 0) return `<div class="empty"><p>Esta lección no existe. <a href="#/aprender">Volver al curso</a>.</p></div>`;
    const l = all[idx], prev = all[idx - 1], next = all[idx + 1];
    const done = S().completedLessons.includes(l.id);
    return `<article class="article lesson">
      <nav class="crumbs" aria-label="Ruta"><a href="#/aprender">Aprender</a>${icon('chevron')}<span>Unidad ${l.unitIndex + 1}: ${esc(l.unit.title)}</span></nav>
      <h1 class="article-title">${esc(l.title)}</h1>
      <p class="meta"><span>Lección ${l.unitIndex + 1}.${l.lessonIndex + 1}</span><span>${minutes(l)} min de lectura</span></p>
      <div class="prose">${l.cards.map(c => `<section class="art-section"><h2>${esc(c.title)}</h2><p>${rich(c.body)}</p></section>`).join('')}</div>

      ${l.quiz && l.quiz.length ? `<section class="check" aria-labelledby="check-h"><h2 id="check-h">Comprueba lo aprendido</h2>
        ${l.quiz.map((q, qi) => {
          const order = seededOrder(q.options.length, l.id + qi);
          return `<fieldset class="question" data-q="${qi}"><legend>${esc(q.q)}</legend>
            ${order.map(k => `<button class="option" data-action="answer" data-lesson="${l.id}" data-q="${qi}" data-k="${k}">${esc(q.options[k])}</button>`).join('')}
            <p class="answer-feedback" hidden></p></fieldset>`;
        }).join('')}
      </section>` : ''}

      <div class="lesson-done">
        <button class="btn ${done ? 'is-on' : 'btn-primary'}" data-action="toggle-lesson" data-id="${l.id}" aria-pressed="${done}">${done ? `${icon('check')}<span>Completada</span>` : '<span>Marcar como completada</span>'}</button>
      </div>
      <nav class="pager" aria-label="Lecciones">
        ${prev ? `<a href="#/leccion/${prev.id}" class="pager-prev"><span>Anterior</span><b>${esc(prev.title)}</b></a>` : '<span></span>'}
        ${next ? `<a href="#/leccion/${next.id}" class="pager-next"><span>Siguiente</span><b>${esc(next.title)}</b></a>` : ''}
      </nav>
    </article>`;
  };

  /* =========================================================
     GLOSARIO
     ========================================================= */
  Views.glossary = route => {
    // La categoría va en la dirección (#/glosario/categoria/rag) para que «Atrás» y los enlaces funcionen
    glossCat = route.id === 'categoria' && GLOSSARY_CATEGORIES.some(c => c.id === route.sub) ? route.sub : 'todas';
    const total = Object.keys(CONCEPTS).length;
    return `<header class="page-head">
        <h1 class="display">Glosario</h1>
        <p class="page-lead">${total} términos de inteligencia artificial explicados con claridad, de los fundamentos a la regulación. Conoces ${S().knownTerms.length}.</p>
      </header>
      <div class="toolbar">
        <label class="field-search">${icon('search')}<span class="sr-only">Buscar en el glosario</span>
          <input id="gloss-search" type="search" placeholder="Buscar un término, también en inglés" value="${esc(glossQuery)}" autocomplete="off"></label>
        <label class="field-select"><span class="sr-only">Categoría</span>
          <select id="gloss-cat"><option value="todas">Todas las categorías</option>${GLOSSARY_CATEGORIES.map(c => `<option value="${c.id}" ${glossCat === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label>
      </div>
      <div id="gloss-list">${glossList()}</div>`;
  };

  function glossList() {
    const q = norm(glossQuery.trim());
    let ids = sortedTermIds();
    if (glossCat !== 'todas') ids = ids.filter(id => CONCEPTS[id].cat === glossCat);
    if (q) ids = ids.filter(id => { const c = CONCEPTS[id]; return norm(`${c.term} ${c.en || ''} ${c.short} ${(c.aliases || []).join(' ')}`).includes(q); });
    if (!ids.length) return `<div class="empty"><p>No hay términos que coincidan.</p></div>`;
    const catInfo = glossCat !== 'todas' ? `<p class="cat-desc">${esc(termCat(glossCat).desc)}</p>` : '';
    const groups = {};
    for (const id of ids) { const L = norm(CONCEPTS[id].term).charAt(0).toUpperCase(); (groups[L] = groups[L] || []).push(id); }
    const letters = Object.keys(groups);
    return `${catInfo}
      ${letters.length > 4 ? `<nav class="letters" aria-label="Índice alfabético">${letters.map(L => `<button data-action="jump-letter" data-letter="${L}">${L}</button>`).join('')}</nav>` : ''}
      ${letters.map(L => `<section class="letter-group" id="letra-${L}"><h2 class="letter">${L}</h2>
        <ul class="term-list">${groups[L].map(id => { const c = CONCEPTS[id]; const known = S().knownTerms.includes(id);
          return `<li class="${known ? 'is-known' : ''}"><a href="#/glosario/${id}"><b>${esc(c.term)}</b>${c.en && norm(c.en) !== norm(c.term) ? `<i>${esc(c.en)}</i>` : ''}<span>${esc(c.short)}</span></a></li>`; }).join('')}</ul>
      </section>`).join('')}`;
  }

  /* ---------- Ficha de término ---------- */
  Views.term = route => {
    const id = route.id;
    const c = CONCEPTS[id];
    if (!c) return Views.glossary(route);
    const ids = sortedTermIds();
    const i = ids.indexOf(id);
    const prev = ids[i - 1], next = ids[i + 1];
    const known = S().knownTerms.includes(id), saved = S().savedTerms.includes(id);
    const lesson = c.lesson && allLessons().find(l => l.id === c.lesson);
    const mentions = NEWS.filter(n => (n.concepts || []).includes(id)).slice(0, 3);
    return `<article class="article term-page">
      <nav class="crumbs" aria-label="Ruta"><a href="#/glosario">Glosario</a>${icon('chevron')}<a href="#/glosario/categoria/${c.cat}">${esc(termCat(c.cat).label)}</a></nav>
      <h1 class="article-title">${esc(c.term)}</h1>
      ${c.en && norm(c.en) !== norm(c.term) ? `<p class="term-en">En inglés: ${esc(c.en)}</p>` : ''}
      <p class="article-dek">${esc(c.short)}</p>
      <div class="prose"><p>${esc(c.long)}</p></div>
      ${c.example ? `<div class="example"><h2>Ejemplo</h2><p>${esc(c.example)}</p></div>` : ''}
      <div class="term-actions">
        <button class="btn ${known ? 'is-on' : ''}" data-action="toggle-known" data-id="${id}" aria-pressed="${known}">${known ? icon('check') : ''}<span>${known ? 'Lo conozco' : 'Marcar como conocido'}</span></button>
        <button class="btn btn-quiet ${saved ? 'is-on' : ''}" data-action="toggle-saved-term" data-id="${id}" aria-pressed="${saved}">${icon('bookmark')}<span>${saved ? 'Guardado' : 'Guardar'}</span></button>
      </div>
      ${(c.related || []).length ? `<section class="art-terms"><h2>Términos relacionados</h2><dl>${c.related.filter(r => CONCEPTS[r]).map(r => `<div><dt><a href="#/glosario/${r}">${esc(CONCEPTS[r].term)}</a></dt><dd>${esc(CONCEPTS[r].short)}</dd></div>`).join('')}</dl></section>` : ''}
      ${lesson ? `<section class="block"><h2 class="block-title">Para profundizar</h2><p><a href="#/leccion/${lesson.id}">Lección ${lesson.unitIndex + 1}.${lesson.lessonIndex + 1}: ${esc(lesson.title)}</a></p></section>` : ''}
      ${mentions.length ? `<section class="block"><h2 class="block-title">Aparece en las noticias</h2><ul class="plain-list">${mentions.map(n => `<li><a href="#/noticia/${esc(n.id)}">${esc(n.title)}</a></li>`).join('')}</ul></section>` : ''}
      <nav class="pager" aria-label="Términos">
        ${prev ? `<a href="#/glosario/${prev}" class="pager-prev"><span>Anterior</span><b>${esc(CONCEPTS[prev].term)}</b></a>` : '<span></span>'}
        ${next ? `<a href="#/glosario/${next}" class="pager-next"><span>Siguiente</span><b>${esc(CONCEPTS[next].term)}</b></a>` : ''}
      </nav>
    </article>`;
  };

  /* ---------- Bloque «Para aprender hoy» de la portada ---------- */
  Views.learnTeaser = () => {
    const ids = sortedTermIds();
    if (!ids.length) return '';
    const day = Math.floor(Date.now() / 86400000);
    const termId = ids[day % ids.length];
    const c = CONCEPTS[termId];
    const next = allLessons().find(l => !S().completedLessons.includes(l.id));
    const tech = PROMPT_TECHNIQUES[day % PROMPT_TECHNIQUES.length];
    return `<section class="block">
      <h2 class="block-title">Para aprender hoy</h2>
      <div class="learn-today">
        <a class="learn-card" href="#/glosario/${termId}"><span class="learn-kind">Término del día</span><b>${esc(c.term)}</b><span>${esc(c.short)}</span></a>
        ${next ? `<a class="learn-card" href="#/leccion/${next.id}"><span class="learn-kind">Siguiente lección</span><b>${esc(next.title)}</b><span>${esc(next.unit.title)}, ${minutes(next)} minutos</span></a>` : ''}
        <a class="learn-card" href="#/prompts/tecnica/${tech.id}"><span class="learn-kind">Técnica de prompts</span><b>${esc(tech.title)}</b><span>${esc(tech.summary)}</span></a>
      </div>
    </section>`;
  };

  Views.mountLearn = route => {
    if (route.name === 'glosario' && !CONCEPTS[route.id]) {
      const input = document.getElementById('gloss-search');
      const select = document.getElementById('gloss-cat');
      input.oninput = () => { glossQuery = input.value; document.getElementById('gloss-list').innerHTML = glossList(); };
      select.onchange = () => { location.hash = select.value === 'todas' ? '#/glosario' : `#/glosario/categoria/${select.value}`; };
    }
  };

  Object.assign(Actions, {
    'answer': el => {
      const l = allLessons().find(x => x.id === el.dataset.lesson);
      const q = l.quiz[+el.dataset.q];
      const k = +el.dataset.k;
      const fs = el.closest('.question');
      fs.querySelectorAll('.option').forEach(b => {
        b.disabled = true;
        if (+b.dataset.k === q.answer) b.classList.add('is-correct');
        else if (b === el) b.classList.add('is-wrong');
      });
      const fb = fs.querySelector('.answer-feedback');
      fb.hidden = false;
      fb.innerHTML = `<b>${k === q.answer ? 'Correcto.' : 'No es correcto.'}</b> ${esc(q.explain || '')}`;
    },
    'toggle-lesson': el => {
      const on = Store.toggle('completedLessons', el.dataset.id);
      if (on) toast('Lección completada');
      App.render();
    },
    'toggle-known': el => { Store.toggle('knownTerms', el.dataset.id); App.render(); },
    'toggle-saved-term': el => { const on = Store.toggle('savedTerms', el.dataset.id); toast(on ? 'Guardado en tu biblioteca' : 'Quitado de tu biblioteca'); App.render(); },
    'jump-letter': el => {
      const t = document.getElementById(`letra-${el.dataset.letter}`);
      if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    },  });
})();
