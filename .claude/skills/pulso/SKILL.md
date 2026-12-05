---
name: pulso
description: Cómo trabajar en la app Pulso sin romper nada. Úsala SIEMPRE que toques Pulso: añadir o editar lecciones (js/data.js), términos del glosario (content/glossary/) o técnicas, plantillas y ejercicios de prompts (js/prompts.js); añadir fuentes de noticias o cambiar el pipeline de IA (scripts/, Groq, Ollama, GitHub Actions); tocar el service worker o la app instalable (sw.js, manifest); y antes de hacer commit o publicar cambios.
---

# Pulso: cómo trabajar en el proyecto

Pulso es una web estática (HTML/CSS/JS sin frameworks ni build) publicada en GitHub Pages.
Un robot de GitHub Actions actualiza las noticias cada 6 horas con la IA gratuita de Groq.
La persona que la construye está aprendiendo: **explica el porqué** de cada paso.

Reglas que nunca se rompen:
- **Coste cero.** Nada de servicios de pago ni que pidan tarjeta. Si algo nuevo cuesta dinero, para y pregunta.
- **Español de España, con tuteo**, en todo lo que ve el usuario.
- **Nada inventado presentado como real.** Las historias delicadas sobre personas reales necesitan revisión humana.
- **Herramienta, no juego.** Nada de puntos, rachas, confeti ni recompensas: el progreso se muestra como información discreta.
- **Resúmenes propios + enlace a la fuente.** Nunca copiar artículos.

## 1. Antes de empezar

Ejecuta `git pull` en `pulso/`. El robot sube `data/news.json` cada 6 horas: si no actualizas antes, el `push` fallará por conflicto.

## 2. Añadir contenido de aprendizaje

**Lección nueva** (`js/data.js`, dentro de `UNITS[n].lessons`). Se muestra como un artículo: cada tarjeta es una sección con su título.
```js
{ id: 'fund-4', title: 'Título corto', min: 5,
  cards: [ { title: 'Título de la sección', body: 'Texto con un [[token|término enlazado]] y <b>negrita</b>.' } ],
  quiz: [ { q: '¿Pregunta?', options: ['Correcta', 'Incorrecta', 'Incorrecta'], answer: 0, explain: 'Por qué.' } ] },
```
- `id` = `<id de la unidad>-<número>`, sin repetir.
- **La respuesta correcta va siempre primero (`answer: 0`).** La app baraja las opciones al mostrarlas.
- Las preguntas aparecen al final como «Comprueba lo aprendido», sin puntuación.

**Término nuevo del glosario**: edita el archivo de su categoría en `content/glossary/<categoria>.json` (las categorías están en `categorias.json`):
```json
{ "id": "mi-termino", "term": "Nombre en español", "en": "English name", "short": "Una frase.", "long": "Dos o tres frases.", "example": "Opcional.", "related": ["otro-id"], "aliases": ["formas con las que aparece en un texto"], "lesson": "id-de-leccion-opcional" }
```
Después ejecuta **`npm run glossary`**: une las categorías en `data/glossary.json` (lo que leen la app y el redactor de noticias) y detiene el proceso si hay ids repetidos o `related` rotos. Los `aliases` sirven para enlazar el término automáticamente en las noticias reales; no hay que tocar `scripts/summarize.mjs`.

**Taller de prompts** (`js/prompts.js`): técnicas (`PROMPT_TECHNIQUES`, con ejemplo flojo y sólido), plantillas (`PROMPT_TEMPLATES`, con huecos `{{así}}`), ejercicios (`PROMPT_EXERCISES`, con `checks` y `solution`) y los criterios del analizador (`PROMPT_CRITERIA`, cada uno enlaza a una técnica por su `id`).

**Marcado de texto**
- `[[id]]` o `[[id|texto visible]]` crea un enlace al glosario. El `id` tiene que existir en el glosario; si no, se muestra como texto normal.
- Solo se permiten `<b>`, `<code>` y `<br>`. Cualquier otra etiqueta se muestra como texto, por seguridad (función `rich()` en `js/ui.js`).

**Comprueba siempre** después de editar (desde `pulso/`):
```
node .claude/skills/pulso/scripts/check-data.mjs
```
Revisa el curso, el glosario, el taller de prompts y las noticias: términos inexistentes, `related`/`lesson` rotos, ids repetidos, respuestas imposibles y etiquetas no permitidas.

## 3. Fuentes de noticias y pipeline de IA (`scripts/`)

- **Fuente nueva**: añádela en `scripts/sources.mjs` con `id`, `name`, `type` (`oficial` | `medio` | `comunidad`) y `url` del RSS. Pon `filter: true` si la fuente habla de muchos temas, no solo de IA. Tiene que ser pública y gratuita. Pruébala con `npm run fetch`.
- **Probar en local**: `npm run update` usa Ollama (`gemma3:4b`) por defecto. Es gratis y no gasta el cupo de Groq.
- **Si Groq falla porque el modelo ya no existe**: consulta https://console.groq.com/docs/deprecations y cambia la variable del repositorio `GROQ_MODEL` en GitHub (Settings → Secrets and variables → Actions → Variables). No hace falta tocar código.
- **Error 429**: es el límite por minuto del plan gratuito. El código ya espera y reintenta; nunca se cambia a un plan de pago.
- Las claves van en `.env` (en local) o en los *secrets* de GitHub. Jamás en el código ni en un commit.

## 4. Seguridad al mostrar texto

Todo texto que venga de datos (y sobre todo de las noticias, que escribe una IA a partir de webs ajenas) se pinta con `esc()` o `rich()` de `js/ui.js`. Nunca metas en `innerHTML` texto de noticias sin pasarlo por una de esas funciones.

## 5. App instalable y modo sin conexión (`sw.js`)

- Si añades un archivo nuevo que la app necesita para arrancar (un JS, un CSS, un icono), añádelo a la lista `SHELL` de `sw.js`.
- Si cambias `SHELL` o la lógica de `sw.js`, **sube `VERSION`** (por ejemplo, `pulso-v3` → `pulso-v4`). Si no, los móviles con la app instalada se quedan con la copia vieja.

## 6. Estilo y diseño

- Dirección visual «manual técnico»: fondo gris azulado, tinta pizarra y un único acento azul ultramar solo para lo interactivo. Tipografía IBM Plex (Sans Condensed para titulares, Serif para leer, Sans para la interfaz, Mono solo para prompts). Sin degradados, sombras decorativas ni emojis en la interfaz.
- Colores siempre con variables CSS (`--paper`, `--surface`, `--ink-2`, `--accent`…), nunca valores sueltos. Las categorías de noticias usan `.cat-<id>`. Hay modo claro y oscuro: cualquier color nuevo necesita su versión en los dos bloques de variables.
- Pantallas: `js/views-core.js` (portada, noticias, búsqueda, biblioteca, ajustes, metodología), `js/views-learn.js` (curso, lecciones, glosario) y `js/views-prompts.js` (taller). Cada una se registra en `Views`; las rutas están en `js/app.js`.
- Botones: `data-action="nombre"` → `Actions[nombre]`. Términos: `data-concept="id"` abre la definición rápida.
- Estado del usuario solo con `Store.update(fn)`, `Store.toggle(lista, valor)` o `Store.addOnce(lista, valor)` (`js/store.js`, clave `pulso.v2`).
- Para rediseños usa la skill `frontend-design`. Para revisar la interfaz, `web-design-guidelines`.

## 7. Antes de dar algo por terminado

1. `node .claude/skills/pulso/scripts/check-data.mjs`, sin errores.
2. Abre la app con la vista previa (configuración `pulso` en `.claude/launch.json`, puerto 5173) y comprueba el cambio de verdad: la consola sin errores y la pantalla afectada funcionando.
3. **No borres el progreso del usuario:** si vas a tocar `localStorage` en las pruebas, haz una copia antes y restáurala al terminar.
4. Haz commit solo si la persona lo pide. Mensajes en español que digan qué cambia y por qué. Antes de `git push`, ejecuta `git pull --rebase`. GitHub Pages publica sola en un par de minutos.
