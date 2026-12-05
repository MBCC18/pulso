/* =========================================================
   PULSO · Taller de prompts (pantallas)
   Rutas: #/prompts (guía) · #/prompts/tecnica/<id>
          #/prompts/plantillas · #/prompts/plantilla/<id>
          #/prompts/constructor · #/prompts/analizador
          #/prompts/ejercicios · #/prompts/ejercicio/<id>
   ========================================================= */
(() => {
  const S = () => Store.state;
  const tplValues = {};

  const TABS = [
    { id: 'guia', label: 'Guía', href: '#/prompts' },
    { id: 'plantillas', label: 'Plantillas', href: '#/prompts/plantillas' },
    { id: 'constructor', label: 'Constructor', href: '#/prompts/constructor' },
    { id: 'analizador', label: 'Analizador', href: '#/prompts/analizador' },
    { id: 'ejercicios', label: 'Ejercicios', href: '#/prompts/ejercicios' },
  ];
  const tabFor = { tecnica: 'guia', plantilla: 'plantillas', ejercicio: 'ejercicios' };

  const header = active => `<header class="page-head">
      <h1 class="display">Taller de prompts</h1>
      <p class="page-lead">Aprende a dar instrucciones precisas a cualquier modelo de IA: técnicas con ejemplos, plantillas listas para usar y herramientas para construir y revisar tus propios prompts.</p>
    </header>
    <nav class="tabs" aria-label="Secciones del taller">${TABS.map(t => `<a class="tab-btn ${t.id === active ? 'is-active' : ''}" href="${t.href}" ${t.id === active ? 'aria-current="page"' : ''}>${t.label}</a>`).join('')}</nav>`;

  const draft = key => (S().promptDrafts || {})[key] || '';
  const saveDraft = (key, value) => Store.update(s => { s.promptDrafts = { ...(s.promptDrafts || {}), [key]: value }; });

  /* Muestra un prompt con los huecos {{…}} resaltados (el texto se escapa antes) */
  const showPrompt = text => esc(text).replace(/\{\{([^}]+)\}\}/g, '<mark class="slot">$1</mark>');

  /* ---------- Resultado del analizador ---------- */
  function analysisHTML(r) {
    const missing = r.results.filter(c => !c.ok);
    return `<div class="analysis" aria-live="polite">
      <div class="score"><span class="score-num">${r.score}</span><span class="score-of">/100</span>
        <div><b class="score-level score-${norm(r.level)}">${r.level}</b><p>${r.results.length - missing.length} de ${r.results.length} criterios cubiertos. ${r.words} palabras.</p></div></div>
      <div class="meter" aria-hidden="true"><span style="width:${r.score}%"></span></div>
      ${r.warnings.length ? `<ul class="warnings">${r.warnings.map(w => `<li>${icon('alert')}<span>${esc(w)}</span></li>`).join('')}</ul>` : ''}
      <ul class="criteria">${r.results.map(c => `<li class="${c.ok ? 'is-ok' : 'is-missing'}">
        <span class="crit-mark">${c.ok ? icon('check') : ''}</span>
        <div><b>${esc(c.label)}</b>${c.ok ? '' : `<p>${esc(c.tip)} <a href="#/prompts/tecnica/${c.technique}">Ver técnica</a></p>`}</div></li>`).join('')}</ul>
      <p class="fine-print">El análisis es automático y se basa en reglas: comprueba si tu prompt incluye los elementos de un buen prompt, no si la respuesta será correcta. La prueba definitiva es usarlo con varios casos reales.</p>
    </div>`;
  }

  /* =========================================================
     GUÍA
     ========================================================= */
  function guide() {
    return `${header('guia')}
      <div class="guide-intro prose">
        <p>Un prompt es la única información que tiene el modelo sobre lo que necesitas. Estas técnicas funcionan con cualquier asistente (Claude, ChatGPT, Gemini y otros) y se combinan entre sí. Empieza por las primeras: resuelven la mayoría de los problemas.</p>
      </div>
      <ol class="technique-list">${PROMPT_TECHNIQUES.map(t => `<li><a href="#/prompts/tecnica/${t.id}"><b>${esc(t.title)}</b><span>${esc(t.summary)}</span></a></li>`).join('')}</ol>`;
  }

  function technique(id) {
    const i = PROMPT_TECHNIQUES.findIndex(t => t.id === id);
    if (i < 0) return guide();
    const t = PROMPT_TECHNIQUES[i], prev = PROMPT_TECHNIQUES[i - 1], next = PROMPT_TECHNIQUES[i + 1];
    return `<article class="article">
      <nav class="crumbs" aria-label="Ruta"><a href="#/prompts">Taller de prompts</a>${icon('chevron')}<span>Técnica ${i + 1} de ${PROMPT_TECHNIQUES.length}</span></nav>
      <h1 class="article-title">${esc(t.title)}</h1>
      <p class="article-dek">${esc(t.summary)}</p>
      <div class="prose"><p>${esc(t.body)}</p></div>
      <div class="compare">
        <figure class="compare-col compare-weak"><figcaption>Prompt flojo</figcaption><pre class="prompt-box">${esc(t.weak)}</pre></figure>
        <figure class="compare-col compare-strong"><figcaption>Prompt sólido</figcaption><pre class="prompt-box">${showPrompt(t.strong)}</pre>
          <button class="btn btn-quiet btn-sm" data-action="copy-technique" data-id="${t.id}">${icon('copy')}<span>Copiar</span></button></figure>
      </div>
      ${t.tips && t.tips.length ? `<section class="tips"><h2>Consejos</h2><ul>${t.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
      <nav class="pager" aria-label="Técnicas">
        ${prev ? `<a href="#/prompts/tecnica/${prev.id}" class="pager-prev"><span>Anterior</span><b>${esc(prev.title)}</b></a>` : '<span></span>'}
        ${next ? `<a href="#/prompts/tecnica/${next.id}" class="pager-next"><span>Siguiente</span><b>${esc(next.title)}</b></a>` : `<a href="#/prompts/ejercicios" class="pager-next"><span>Practica</span><b>Ir a los ejercicios</b></a>`}
      </nav>
    </article>`;
  }

  /* =========================================================
     PLANTILLAS
     ========================================================= */
  function templates() {
    const groups = [...new Set(PROMPT_TEMPLATES.map(t => t.group))];
    return `${header('plantillas')}
      <p class="page-note">Plantillas probadas para tareas frecuentes. Ábrelas, rellena los huecos y copia el resultado en tu asistente.</p>
      ${groups.map(g => `<section class="block"><h2 class="block-title">${esc(g)}</h2>
        <ul class="term-list">${PROMPT_TEMPLATES.filter(t => t.group === g).map(t => `<li><a href="#/prompts/plantilla/${t.id}"><b>${esc(t.title)}</b><span>${esc(t.when)}</span></a></li>`).join('')}</ul></section>`).join('')}`;
  }

  const slotsOf = tpl => [...new Set((tpl.prompt.match(/\{\{([^}]+)\}\}/g) || []).map(m => m.slice(2, -2)))];
  function fillTemplate(tpl) {
    const vals = tplValues[tpl.id] || {};
    return tpl.prompt.replace(/\{\{([^}]+)\}\}/g, (m, k) => (vals[k] && vals[k].trim()) ? vals[k] : m);
  }

  function template(id) {
    const t = PROMPT_TEMPLATES.find(x => x.id === id);
    if (!t) return templates();
    const slots = slotsOf(t);
    const vals = tplValues[t.id] || {};
    return `<article class="article wide">
      <nav class="crumbs" aria-label="Ruta"><a href="#/prompts/plantillas">Plantillas</a>${icon('chevron')}<span>${esc(t.group)}</span></nav>
      <h1 class="article-title">${esc(t.title)}</h1>
      <p class="article-dek">${esc(t.when)}</p>
      <div class="workbench">
        <form class="fields" id="tpl-form" data-id="${t.id}" aria-label="Rellena la plantilla">
          ${slots.map((s, i) => `<label class="field"><span>${esc(capitalize(s))}</span>
            <textarea rows="${s.startsWith('texto') || s.includes('código') || s.includes('tu ') ? 4 : 1}" data-slot="${esc(s)}" id="slot-${i}">${esc(vals[s] || '')}</textarea></label>`).join('')}
        </form>
        <div class="preview">
          <div class="preview-head"><h2>Tu prompt</h2>
            <button class="btn btn-primary btn-sm" data-action="copy-template" data-id="${t.id}">${icon('copy')}<span>Copiar</span></button></div>
          <pre class="prompt-box" id="tpl-preview">${showPrompt(fillTemplate(t))}</pre>
          <button class="link-btn" data-action="analyze-template" data-id="${t.id}">Analizar este prompt</button>
        </div>
      </div>
    </article>`;
  }

  /* =========================================================
     CONSTRUCTOR
     ========================================================= */
  const BUILDER_FIELDS = [
    { k: 'rol', label: 'Rol', hint: '¿Qué papel debe adoptar? Por ejemplo: editor de una revista de divulgación.', rows: 1 },
    { k: 'contexto', label: 'Contexto', hint: 'Tu situación, para qué es el resultado y quién lo va a leer.', rows: 3 },
    { k: 'tarea', label: 'Tarea', hint: 'Qué tiene que hacer, empezando por un verbo: resume, compara, redacta…', rows: 2 },
    { k: 'material', label: 'Material (opcional)', hint: 'Texto, datos o documento con el que debe trabajar. Irá entre etiquetas.', rows: 4 },
    { k: 'formato', label: 'Formato de la respuesta', hint: 'Estructura, extensión y tono. Por ejemplo: tres puntos de una frase, tono directo.', rows: 2 },
    { k: 'requisitos', label: 'Requisitos (uno por línea)', hint: 'Lo que debe cumplir o evitar la respuesta.', rows: 3 },
    { k: 'ejemplo', label: 'Ejemplo (opcional)', hint: 'Un ejemplo del resultado que buscas.', rows: 3 },
  ];
  const builderState = () => { try { return JSON.parse(draft('builder') || '{}'); } catch (e) { return {}; } };

  function buildPrompt(f) {
    const parts = [];
    if (f.rol) parts.push(`Eres ${f.rol.replace(/^eres\s+/i, '').replace(/\.$/, '')}.`);
    if (f.contexto) parts.push(`<contexto>\n${f.contexto.trim()}\n</contexto>`);
    if (f.material) parts.push(`<material>\n${f.material.trim()}\n</material>`);
    if (f.tarea) parts.push(`${f.material ? 'A partir del <material>, ' : ''}${f.material ? f.tarea.trim().charAt(0).toLowerCase() + f.tarea.trim().slice(1) : f.tarea.trim()}`);
    if (f.formato) parts.push(`Formato de la respuesta:\n${f.formato.trim()}`);
    const reqs = (f.requisitos || '').split('\n').map(s => s.trim()).filter(Boolean);
    if (reqs.length) parts.push(`Requisitos:\n${reqs.map(r => `- ${r.replace(/^[-•]\s*/, '')}`).join('\n')}`);
    if (f.ejemplo) parts.push(`<ejemplo>\n${f.ejemplo.trim()}\n</ejemplo>`);
    if (f.pensar) parts.push('Antes de responder, analiza el problema paso a paso dentro de <analisis>. Después da la respuesta final dentro de <respuesta>.');
    if (f.preguntar) parts.push('Si te falta información importante para hacerlo bien, hazme hasta tres preguntas antes de empezar.');
    if (f.nosabe) parts.push('Si no sabes algo o no aparece en el material, dilo claramente en lugar de suponerlo.');
    return parts.join('\n\n');
  }

  function builder() {
    const f = builderState();
    const out = buildPrompt(f);
    return `${header('constructor')}
      <p class="page-note">Rellena los apartados que necesites y el constructor ordena tu prompt con la estructura recomendada. Los apartados vacíos no aparecen.</p>
      <div class="workbench">
        <form class="fields" id="builder-form" aria-label="Constructor de prompts">
          ${BUILDER_FIELDS.map(b => `<label class="field"><span>${b.label}</span><small>${b.hint}</small>
            <textarea rows="${b.rows}" data-field="${b.k}">${esc(f[b.k] || '')}</textarea></label>`).join('')}
          <fieldset class="checks"><legend>Opciones</legend>
            <label><input type="checkbox" data-field="pensar" ${f.pensar ? 'checked' : ''}> Pedir que razone paso a paso antes de responder</label>
            <label><input type="checkbox" data-field="preguntar" ${f.preguntar ? 'checked' : ''}> Pedir que pregunte si falta información</label>
            <label><input type="checkbox" data-field="nosabe" ${f.nosabe ? 'checked' : ''}> Permitir que diga «no lo sé»</label>
          </fieldset>
          <button type="button" class="link-btn" data-action="builder-clear">Vaciar el constructor</button>
        </form>
        <div class="preview">
          <div class="preview-head"><h2>Tu prompt</h2>
            <button class="btn btn-primary btn-sm" data-action="copy-builder">${icon('copy')}<span>Copiar</span></button></div>
          <pre class="prompt-box" id="builder-preview">${out ? esc(out) : '<span class="muted">Empieza por la tarea.</span>'}</pre>
          <div id="builder-analysis">${out ? analysisHTML(analyzePrompt(out)) : ''}</div>
        </div>
      </div>`;
  }

  /* =========================================================
     ANALIZADOR
     ========================================================= */
  function analyzer() {
    const text = draft('analyzer');
    return `${header('analizador')}
      <p class="page-note">Pega un prompt y comprueba qué elementos incluye y cuáles le faltan. Cada sugerencia enlaza con la técnica correspondiente.</p>
      <div class="workbench">
        <div class="fields">
          <label class="field"><span>Tu prompt</span>
            <textarea id="analyzer-input" rows="14" placeholder="Pega o escribe aquí tu prompt">${esc(text)}</textarea></label>
        </div>
        <div class="preview" id="analyzer-result">${text.trim() ? analysisHTML(analyzePrompt(text)) : '<p class="muted">El análisis aparecerá aquí mientras escribes.</p>'}</div>
      </div>`;
  }

  /* =========================================================
     EJERCICIOS
     ========================================================= */
  function exercises() {
    const done = S().completedExercises;
    return `${header('ejercicios')}
      <p class="page-note">Casos prácticos para entrenar. Escribe tu prompt, revísalo con el analizador y compáralo con una solución de referencia.</p>
      <ol class="exercise-list">${PROMPT_EXERCISES.map(e => `<li class="${done.includes(e.id) ? 'is-done' : ''}"><a href="#/prompts/ejercicio/${e.id}">
        <b>${esc(e.title)}</b><span>${esc(e.scenario)}</span><span class="exercise-level">${esc(e.level)}${done.includes(e.id) ? ', hecho' : ''}</span></a></li>`).join('')}</ol>`;
  }

  function exercise(id) {
    const i = PROMPT_EXERCISES.findIndex(x => x.id === id);
    if (i < 0) return exercises();
    const e = PROMPT_EXERCISES[i], next = PROMPT_EXERCISES[i + 1];
    const text = draft(e.id);
    const done = S().completedExercises.includes(e.id);
    return `<article class="article wide">
      <nav class="crumbs" aria-label="Ruta"><a href="#/prompts/ejercicios">Ejercicios</a>${icon('chevron')}<span>Nivel ${esc(e.level.toLowerCase())}</span></nav>
      <h1 class="article-title">${esc(e.title)}</h1>
      <div class="brief"><p><b>Situación.</b> ${esc(e.scenario)}</p><p><b>Objetivo.</b> ${esc(e.goal)}</p></div>
      <div class="workbench">
        <div class="fields">
          <label class="field"><span>Tu prompt</span><textarea id="exercise-input" data-id="${e.id}" rows="12" placeholder="Escribe aquí tu prompt">${esc(text)}</textarea></label>
          <section class="checklist"><h2>Un buen prompt para este caso…</h2><ul>${e.checks.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>
        </div>
        <div class="preview">
          <div id="exercise-analysis">${text.trim() ? analysisHTML(analyzePrompt(text)) : '<p class="muted">Escribe tu prompt para ver el análisis.</p>'}</div>
          <details class="solution"><summary>Ver una solución de referencia</summary>
            <p class="fine-print">No es la única respuesta correcta: compara qué elementos incluye y por qué.</p>
            <pre class="prompt-box">${esc(e.solution)}</pre></details>
          <div class="exercise-actions">
            <button class="btn ${done ? 'is-on' : ''}" data-action="toggle-exercise" data-id="${e.id}" aria-pressed="${done}">${done ? `${icon('check')}<span>Hecho</span>` : '<span>Marcar como hecho</span>'}</button>
            ${next ? `<a class="btn btn-quiet" href="#/prompts/ejercicio/${next.id}">Siguiente ejercicio</a>` : ''}
          </div>
        </div>
      </div>
    </article>`;
  }

  /* =========================================================
     RUTAS, EVENTOS Y ACCIONES
     ========================================================= */
  Views.prompts = route => {
    const tab = route.id || 'guia';
    if (tab === 'tecnica') return technique(route.sub);
    if (tab === 'plantilla') return template(route.sub);
    if (tab === 'ejercicio') return exercise(route.sub);
    if (tab === 'plantillas') return templates();
    if (tab === 'constructor') return builder();
    if (tab === 'analizador') return analyzer();
    if (tab === 'ejercicios') return exercises();
    return guide();
  };

  Views.mountPrompts = route => {
    if (route.name !== 'prompts') return;
    const tab = route.id;
    if (tab === 'plantilla') {
      const form = document.getElementById('tpl-form');
      if (!form) return;
      const id = form.dataset.id;
      form.oninput = ev => {
        const slot = ev.target.dataset.slot;
        tplValues[id] = { ...(tplValues[id] || {}), [slot]: ev.target.value };
        document.getElementById('tpl-preview').innerHTML = showPrompt(fillTemplate(PROMPT_TEMPLATES.find(t => t.id === id)));
      };
    }
    if (tab === 'constructor') {
      const form = document.getElementById('builder-form');
      form.oninput = form.onchange = () => {
        const f = {};
        form.querySelectorAll('[data-field]').forEach(el => { f[el.dataset.field] = el.type === 'checkbox' ? el.checked : el.value; });
        saveDraft('builder', JSON.stringify(f));
        const out = buildPrompt(f);
        document.getElementById('builder-preview').innerHTML = out ? esc(out) : '<span class="muted">Empieza por la tarea.</span>';
        document.getElementById('builder-analysis').innerHTML = out ? analysisHTML(analyzePrompt(out)) : '';
      };
    }
    if (tab === 'analizador') {
      const input = document.getElementById('analyzer-input');
      input.oninput = () => {
        saveDraft('analyzer', input.value);
        document.getElementById('analyzer-result').innerHTML = input.value.trim() ? analysisHTML(analyzePrompt(input.value)) : '<p class="muted">El análisis aparecerá aquí mientras escribes.</p>';
      };
    }
    if (tab === 'ejercicio') {
      const input = document.getElementById('exercise-input');
      if (!input) return;
      input.oninput = () => {
        saveDraft(input.dataset.id, input.value);
        document.getElementById('exercise-analysis').innerHTML = input.value.trim() ? analysisHTML(analyzePrompt(input.value)) : '<p class="muted">Escribe tu prompt para ver el análisis.</p>';
      };
    }
  };

  Object.assign(Actions, {
    'copy-technique': el => copyText(PROMPT_TECHNIQUES.find(t => t.id === el.dataset.id).strong, 'Prompt copiado'),
    'copy-template': el => copyText(fillTemplate(PROMPT_TEMPLATES.find(t => t.id === el.dataset.id)), 'Prompt copiado'),
    'copy-builder': () => { const out = buildPrompt(builderState()); if (out) copyText(out, 'Prompt copiado'); else toast('Escribe al menos la tarea'); },
    'builder-clear': () => { if (confirm('¿Vaciar todos los apartados del constructor?')) { saveDraft('builder', '{}'); App.render(); } },
    'analyze-template': el => { saveDraft('analyzer', fillTemplate(PROMPT_TEMPLATES.find(t => t.id === el.dataset.id))); location.hash = '#/prompts/analizador'; },
    'toggle-exercise': el => { const on = Store.toggle('completedExercises', el.dataset.id); if (on) toast('Ejercicio marcado como hecho'); App.render(); },
  });

  Views.promptTabFor = sub => tabFor[sub] || sub;
})();
