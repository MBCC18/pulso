# Pulso

**Las noticias de inteligencia artificial explicadas a tu nivel, un glosario de más de 200 términos y un taller para aprender a escribir prompts.**

En producción: https://mbcc18.github.io/pulso/ · Gratis, sin cuentas y sin publicidad.

## Cómo abrirla

En una terminal de PowerShell, desde la carpeta `pulso`:

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```

Después abre http://localhost:5173 en el navegador. (En el móvil puedes probarla con las herramientas de desarrollador del navegador → modo dispositivo.)

## Actualizar las noticias (pipeline de IA)

Requisitos: Node.js y [Ollama](https://ollama.com) con el modelo descargado (`ollama pull gemma3:4b`).

```powershell
npm run update
```

Hace dos pasos (también se pueden lanzar por separado):

1. `npm run fetch`: lee 13 fuentes RSS, filtra lo de IA de las últimas 48 h y agrupa la misma historia contada por varios medios → `data/raw-news.json`.
2. `npm run summarize`: descarga el artículo original de las 10 historias más importantes y la IA redacta una noticia propia en español (subtítulo, puntos clave, desarrollo, por qué importa, contexto, qué vigilar, explicación por niveles y grado de confirmación). Un segundo modelo la contrasta con la fuente → `data/news.json`.

La app carga `data/news.json` automáticamente.
Las noticias ya resumidas no se vuelven a enviar a la IA (caché), así que actualizar a menudo cuesta poco.
Para usar otra IA (por ejemplo, el plan gratuito de Groq), copia `.env.example` como `.env` y cambia `PULSO_AI`.

## Publicar en la nube (gratis)

Todo corre en servidores de GitHub y Groq: tu PC puede estar apagado y la app se abre desde cualquier móvil.

1. **Cuenta de GitHub** (plan gratuito) → https://github.com/signup
2. **Repositorio público vacío** llamado `pulso` → https://github.com/new (sin README ni .gitignore).
3. **Cuenta de Groq** (plan gratuito, sin tarjeta) → https://console.groq.com → *API Keys* → *Create API Key*. Copia la clave.
4. **Guardar la clave como secreto** en GitHub: repositorio → *Settings* → *Secrets and variables* → *Actions* → *New repository secret*. Nombre: `GROQ_API_KEY`. Valor: la clave. (Nunca la pegues en el código ni en un chat.)
5. **Subir el código**: `git remote add origin https://github.com/TU_USUARIO/pulso.git` y `git push -u origin main`. La primera vez se abre el navegador para iniciar sesión.
6. **Activar GitHub Pages**: *Settings* → *Pages* → *Deploy from a branch* → `main` / `(root)`. La web quedará en `https://TU_USUARIO.github.io/pulso/`.
7. **Primera actualización**: pestaña *Actions* → *Actualizar noticias* → *Run workflow*. Después se ejecuta sola cada 6 horas (`.github/workflows/update-news.yml`).

Si Groq llega a su límite gratuito, el proceso se detiene y conserva las noticias anteriores: **no se cobra nada**.

## Qué hay dentro

| Archivo | Qué hace |
|---|---|
| `index.html` | El esqueleto de la página. Carga el estilo y los scripts. |
| `css/styles.css` | Todo el diseño. Arriba están los **tokens** (colores, radios…): cambia uno y cambia toda la app. |
| `js/data.js` | Categorías de noticias y el curso (unidades y lecciones). |
| `js/prompts.js` | El taller de prompts: técnicas, plantillas, ejercicios y el analizador. |
| `js/store.js` | Tus guardados, tu progreso y tus ajustes. Se guardan solo en tu navegador. |
| `js/ui.js` | Piezas reutilizables: iconos, escapado seguro de texto, fechas, avisos, panel lateral y voz. |
| `js/views-core.js` | Pantallas de portada, noticias, búsqueda, biblioteca, ajustes y metodología. |
| `js/views-learn.js` | Pantallas del curso, las lecciones y el glosario. |
| `js/views-prompts.js` | Pantallas del taller de prompts. |
| `js/app.js` | El arranque y la navegación: decide qué pantalla mostrar según la dirección. |
| `content/glossary/` | El glosario, un archivo por categoría. `npm run glossary` lo une en `data/glossary.json`. |
| `serve.ps1` | Un mini servidor local para verla en el navegador. |
| `scripts/sources.mjs` | La lista de fuentes de noticias. Añade o quita fuentes aquí. |
| `scripts/fetch-news.mjs` | Paso 1: lee las fuentes y agrupa historias. |
| `scripts/llm.mjs` | El conector de IA: Ollama, Groq o Gemini con la misma función. |
| `scripts/summarize.mjs` | Paso 2: descarga el artículo, el prompt del redactor de Pulso, la verificación y la validación. |
| `scripts/build-glossary.mjs` | Une y valida el glosario. |
| `data/news.json` | Las noticias reales ya resumidas que muestra la app. |
| `.github/workflows/update-news.yml` | La automatización en la nube: actualiza las noticias cada 6 horas. |
| `manifest.webmanifest` | La «ficha» de la app instalable: nombre, iconos, colores y accesos directos. |
| `sw.js` | El service worker: guarda la app y las noticias para usarla sin conexión. |
| `icons/` | Iconos de la app (se regeneran con `scripts/make-icons.ps1`). |

## Instalar en el móvil

- **Android (Chrome):** abre la web y ve a **Ajustes → Instalar Pulso** (o menú ⋮ → *Instalar aplicación*).
- **iPhone (Safari):** botón **Compartir** → **Añadir a pantalla de inicio**.

Una vez instalada se abre a pantalla completa y funciona sin conexión con las últimas noticias guardadas.

## Funciones

- **Portada diaria:** la noticia principal, las destacadas, la última hora con su hora de publicación y un repaso por temas. El resumen del día se puede escuchar en voz alta.
- **Noticias con profundidad:** cada una tiene resumen, desarrollo, por qué importa, contexto, qué vigilar, una explicación en tres niveles, el **grado de confirmación** (confirmado, anuncio, información periodística, análisis o sin confirmar) y enlaces a todas sus fuentes.
- **Glosario de referencia:** 221 términos en 15 categorías, con nombre en inglés, explicación, ejemplo y términos relacionados. Los términos se enlazan dentro de las noticias y las lecciones.
- **Curso:** 6 unidades y 18 lecciones en formato artículo, con preguntas para comprobar lo aprendido.
- **Taller de prompts:** 16 técnicas con ejemplos flojos y sólidos, 14 plantillas rellenables, un constructor, un analizador con 11 criterios y 8 ejercicios con solución de referencia.
- **Buscador global**, biblioteca de guardados, página de metodología y fuentes.
- Modo claro y oscuro, tamaño de texto ajustable, diseño para móvil y escritorio, app instalable y lectura sin conexión.

## Regla de oro: coste cero

Pulso se construye **sin gastar nada**. Ningún servicio usado debe pedir tarjeta de crédito; si alguno la pide, paramos y buscamos otra opción.

| Necesidad | Opción gratuita | Por qué |
|---|---|---|
| IA para pruebas | **Ollama** en tu PC (16 GB RAM + RTX 3050) | Sin límites ni cuentas. Modelos pequeños (3–8B). |
| IA en producción | **Plan gratuito** de una API (Groq o Gemini), sin tarjeta | Si se pasa del límite, da error, no cobra. |
| Ahorro de IA | Resumir **una vez** y guardar `news.json` para todos | Unas pocas llamadas al día en vez de una por usuario. |
| Automatización | **GitHub Actions** en repositorio público | Gratis en repos públicos con runners estándar. |
| Web pública | **GitHub Pages** o **Vercel Hobby** (subdominio gratis) | La app es estática: no necesita servidor. |
| Base de datos (más adelante) | **Supabase** (plan gratuito) o seguir con el navegador | Solo si añadimos cuentas de usuario. |
| Voz | Web Speech API del navegador | Ya funciona y es gratis. |

## Hoja de ruta

1. ✅ **Prototipo visual.**
2. **Noticias reales:** script en Node que lee fuentes RSS → IA gratuita (Ollama en local, plan gratuito en la nube) resume en español, clasifica y calcula el hype → `news.json` que la app carga. El frontend sigue siendo estático (sin Next.js por ahora: menos complejidad y hosting gratis).
3. **Automatización:** GitHub Actions ejecuta el script cada pocas horas y publica la web gratis.
4. **Agentes «ligeros»:** verificación entre fuentes agrupando noticias parecidas *sin* IA (gratis) y una sola llamada a la IA por tanda.
5. **Tutor con IA y evaluador de prompts real** (plan gratuito con límites por usuario, o modelos que corren en el navegador del propio usuario).
6. **Cuentas y monetización:** solo cuando haya usuarios; entonces se valora pasar a planes de pago con ingresos que los cubran.
