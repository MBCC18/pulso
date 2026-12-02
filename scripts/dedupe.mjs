/* =========================================================
   PULSO · Quitar noticias repetidas
   La misma historia puede llegar en tandas distintas con otro
   enlace (otro medio, otra agrupación). Comparamos los titulares
   (original y traducido) y nos quedamos con la primera versión.
   ========================================================= */
const STOP = new Set('the a an of to in on for and or with is are at by from as its it this that new how why what de la el los las un una y o en con para por del al se su que es como mas sobre ante'.split(' '));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const words = t => new Set(norm(t).replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter(w => w.length > 2 && !STOP.has(w)));

/* minShared: cuántas palabras importantes deben coincidir como mínimo.
   Los titulares traducidos por la IA se parecen más entre sí ("Nvidia impulsa…"),
   así que con ellos exigimos más coincidencias. */
function similar(a, b, minShared = 2, ratio = 0.5) {
  const A = words(a), B = words(b);
  if (!A.size || !B.size) return false;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter >= minShared && inter / Math.min(A.size, B.size) >= ratio;
}

const links = i => new Set([i.link, ...(i.coverage || []).map(c => c.link)]);

function isDuplicate(a, b) {
  const la = links(a);
  for (const l of links(b)) if (la.has(l)) return true;
  return similar(a.originalTitle, b.originalTitle) || similar(a.title, b.title, 3, 0.6);
}

/** Devuelve la lista sin repetidas. Gana la primera aparición, salvo que la
    otra versión la haya revisado una persona (editedByHuman). */
export function dedupe(items) {
  const out = [];
  for (const it of items) {
    const i = out.findIndex(o => isDuplicate(o, it));
    if (i === -1) out.push(it);
    else if (it.editedByHuman && !out[i].editedByHuman) out[i] = it;
  }
  return out;
}
