/* =========================================================
   PULSO · Store (estado del usuario)
   Guarda el progreso (XP, racha, lecciones, guardados…) en el
   navegador con localStorage. En la fase 3 esto pasará a una
   base de datos real (Supabase) para que funcione en cualquier
   dispositivo.
   ========================================================= */
const Store = (() => {
  const KEY = 'pulso.v1';

  const defaults = () => ({
    onboarded: false,
    name: '',
    level: 'principiante',
    interests: [],
    theme: 'dark',
    xp: 0,
    activeDays: [],
    completedLessons: [],
    readNews: [],
    saved: [],
    learnedConcepts: [],
    achievements: [],
    quizDone: null,
    perfectQuiz: false,
    briefingDone: null,
    labBest: {},
    miniQuiz: {},
  });

  let state = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = Object.assign(defaults(), JSON.parse(raw));
  } catch (e) { /* almacenamiento no disponible: seguimos con el estado por defecto */ }

  const hooks = { xp: null, achievement: null, levelup: null };

  const LEVELS = [
    { min: 0, name: 'Curioso' },
    { min: 100, name: 'Aprendiz' },
    { min: 250, name: 'Explorador' },
    { min: 500, name: 'Constructor' },
    { min: 900, name: 'Creador' },
    { min: 1400, name: 'Experto' },
    { min: 2000, name: 'Maestro de la IA' },
  ];

  const pad = n => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento */ }
  }

  function streak() {
    const d = new Date();
    if (!state.activeDays.includes(dayKey(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (state.activeDays.includes(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function levelInfo(xp = state.xp) {
    let i = 0;
    while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1].min) i++;
    const cur = LEVELS[i], next = LEVELS[i + 1] || null;
    const pct = next ? ((xp - cur.min) / (next.min - cur.min)) * 100 : 100;
    return { n: i + 1, name: cur.name, next, pct, toNext: next ? next.min - xp : 0 };
  }

  function checkAchievements() {
    const s = state;
    const rules = {
      'briefing': !!s.briefingDone,
      'primera-leccion': s.completedLessons.length >= 1,
      'lector-5': s.readNews.length >= 5,
      'quiz-perfecto': s.perfectQuiz,
      'prompt-80': Object.values(s.labBest).some(v => v >= 80),
      'conceptos-10': s.learnedConcepts.length >= 10,
      'racha-3': streak() >= 3,
      'unidad': UNITS.some(u => u.lessons.every(l => s.completedLessons.includes(l.id))),
      'racha-7': streak() >= 7,
    };
    for (const a of ACHIEVEMENTS) {
      if (rules[a.id] && !s.achievements.includes(a.id)) {
        s.achievements.push(a.id);
        if (hooks.achievement) hooks.achievement(a);
      }
    }
  }

  /** Modifica el estado y lo guarda. Uso: Store.update(s => { s.name = 'Ana'; }) */
  function update(fn) {
    fn(state);
    checkAchievements();
    persist();
  }

  /** Suma experiencia, marca el día como activo (racha) y avisa de subidas de nivel. */
  function addXP(n) {
    if (!n) return;
    const before = levelInfo().n;
    state.xp += n;
    const k = dayKey();
    if (!state.activeDays.includes(k)) state.activeDays.push(k);
    checkAchievements();
    persist();
    if (hooks.xp) hooks.xp(n);
    const L = levelInfo();
    if (L.n > before && hooks.levelup) hooks.levelup(L);
  }

  function reset() {
    state = defaults();
    try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
  }

  return {
    get state() { return state; },
    hooks, LEVELS, dayKey, streak, levelInfo, update, addXP, reset,
  };
})();
