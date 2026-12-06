/* =========================================================
   PULSO · Estado del usuario
   Se guarda solo en este navegador (localStorage), nunca en un servidor.
   Versión 2: sin puntos ni rachas; solo lo útil para leer y aprender.
   Al arrancar se migran los datos de la versión 1 (que no se borra).
   ========================================================= */
const Store = (() => {
  const KEY = 'pulso.v2';
  const OLD_KEY = 'pulso.v1';

  const defaults = () => ({
    level: 'intermedio',          // nivel de explicación por defecto
    theme: 'auto',                // auto | light | dark
    textSize: 'normal',           // normal | large
    voiceURI: '',                 // voz elegida para leer en voz alta ('' = la más natural disponible)
    speechRate: 1,                // velocidad de lectura
    interests: [],                // categorías para «Para ti»
    readNews: [],
    savedNews: [],
    savedTerms: [],
    knownTerms: [],
    completedLessons: [],
    completedExercises: [],
    promptDrafts: {},             // borradores del taller de prompts
    introDismissed: false,
  });

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign(defaults(), JSON.parse(raw));
      const old = JSON.parse(localStorage.getItem(OLD_KEY) || 'null');
      if (old) {
        // Migración desde la versión 1 (con XP y rachas): conservamos lo útil
        const s = defaults();
        if (LEVEL_LABEL[old.level]) s.level = old.level;
        if (Array.isArray(old.interests)) s.interests = old.interests;
        if (Array.isArray(old.readNews)) s.readNews = old.readNews;
        if (Array.isArray(old.saved)) s.savedNews = old.saved;
        if (Array.isArray(old.learnedConcepts)) s.knownTerms = old.learnedConcepts;
        if (Array.isArray(old.completedLessons)) s.completedLessons = old.completedLessons;
        s.introDismissed = !!old.onboarded;
        return s;
      }
    } catch (e) { /* almacenamiento no disponible: valores por defecto */ }
    return defaults();
  }

  let state = load();

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento */ }
  }

  /** Modifica el estado y lo guarda. Uso: Store.update(s => { s.level = 'experto'; }) */
  function update(fn) { fn(state); persist(); }

  /** Añade o quita un valor de una lista del estado. Devuelve true si queda dentro. */
  function toggle(list, value) {
    const has = state[list].includes(value);
    update(s => { s[list] = has ? s[list].filter(v => v !== value) : [...s[list], value]; });
    return !has;
  }

  function addOnce(list, value) {
    if (!state[list].includes(value)) update(s => { s[list].push(value); });
  }

  function reset() {
    state = defaults();
    try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
  }

  persist();
  return { get state() { return state; }, update, toggle, addOnce, reset };
})();
