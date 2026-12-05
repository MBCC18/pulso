# Pulso: guía para Claude

App de noticias de IA + plataforma para aprender IA. Interfaz 100 % en español (de España, tuteo).
La persona que la construye está aprendiendo a usar la IA a fondo: explica siempre el porqué de cada decisión técnica.

## Estado (actualizado el 2026-12-05)
- **En producción:** https://mbcc18.github.io/pulso/ (GitHub Pages, repo público `MBCC18/pulso`, rama `main`).
- **Enfoque:** herramienta profesional para informarse y aprender, no un juego: sin XP, rachas, confeti ni logros. Diseño «manual técnico».
- **Frontend:** HTML/CSS/JS estático, sin frameworks, sin build y sin dependencias. En local se sirve con `serve.ps1` (puerto 5173; en la vista previa, la configuración `pulso`).
- **App instalable (PWA):** `manifest.webmanifest` + `sw.js` (funciona sin conexión).
- **Pipeline de noticias** (`scripts/`):
  1. `fetch-news.mjs`: lee los RSS de `sources.mjs` → `data/raw-news.json` (Git lo ignora).
  2. `summarize.mjs`: elige las historias más importantes, descarga el artículo original y redacta con IA una noticia propia (subtítulo, puntos clave, desarrollo, por qué importa, contexto, qué vigilar, explicación por niveles y grado de confirmación). La pasa por un **verificador** (una segunda llamada que descarta afirmaciones no respaldadas por la fuente), quita repetidas (`dedupe.mjs`) → `data/news.json`. Reutiliza lo ya redactado y conserva 3 días.
  3. `llm.mjs`: conector único. El proveedor se elige con `PULSO_AI` = `ollama` (por defecto, local, `gemma3:4b`) | `groq` | `gemini`.
- **En la nube:** `.github/workflows/update-news.yml` ejecuta el pipeline **cada 6 horas** con Groq (plan gratuito; modelo `openai/gpt-oss-120b`, que se puede cambiar con la variable del repo `GROQ_MODEL`; clave en el secret `GROQ_API_KEY`) y el bot `pulso-bot` hace commit de `data/news.json`.
- La app carga `data/news.json` y `data/glossary.json` al arrancar. No hay noticias de ejemplo: sin conexión ni copia guardada, la portada lo explica.
- Herramientas locales: Node.js 26, Git, Ollama con `gemma3:4b`.

## Reglas
- **COSTE CERO obligatorio:** nada de servicios de pago ni que pidan tarjeta. Ver la tabla en README.md.
- **Antes de hacer commit, `git pull`:** el bot sube noticias cada 6 horas.
- Las claves solo van en `.env` (en local, Git lo ignora) o en los secrets de GitHub. Nunca en el código.
- Los proveedores retiran modelos cada pocos meses: antes de elegir o cambiar uno, consulta https://console.groq.com/docs/deprecations.
- Redacción propia + enlace a la fuente original; nunca copiar artículos. Las historias delicadas sobre personas reales necesitan revisión humana.

## Convenciones
- **Curso:** `js/data.js` (`UNITS`). **Glosario:** `content/glossary/<categoria>.json` → `npm run glossary` → `data/glossary.json` (lo usan la app y el redactor; los `aliases` enlazan términos en las noticias). **Taller de prompts:** `js/prompts.js`.
- El marcado `[[id|texto]]` enlaza al glosario (`#/glosario/id`).
- Seguridad: el texto de datos y noticias se pinta siempre con `esc()` o `rich()` (`js/ui.js`). `rich()` solo deja pasar `<b>`, `<code>` y `<br>`.
- Estado del usuario solo con `Store.update`, `Store.toggle` o `Store.addOnce` (`js/store.js`, clave `pulso.v2`; migra la antigua `pulso.v1` sin borrarla).
- Pantallas en `js/views-core.js`, `js/views-learn.js` y `js/views-prompts.js`; rutas en `js/app.js`. Botones: `data-action` → `Actions[nombre]`; términos: `data-concept="id"`.
- Diseño «manual técnico» (skill `pulso`, sección 6): variables CSS siempre, modo claro y oscuro, IBM Plex, sin emojis ni degradados.
- Si cambias la lista `SHELL` o la lógica de `sw.js`, sube `VERSION`.

## Skills del proyecto (`.claude/skills/`)
- `pulso`: guía paso a paso para añadir contenido, tocar el pipeline o publicar. Incluye el comprobador `node .claude/skills/pulso/scripts/check-data.mjs`.
- `frontend-design` (Anthropic): dirección visual al diseñar o rediseñar.
- `web-design-guidelines` (Vercel, adaptada al español): revisión de accesibilidad y UX.
