# Pulso: guía para Claude

App de noticias de IA + plataforma para aprender IA. Interfaz 100 % en español (de España, tuteo).
La persona que la construye está aprendiendo a usar la IA a fondo: explica siempre el porqué de cada decisión técnica.

## Estado
- Fase 1 (prototipo): HTML/CSS/JS sin build ni dependencias. Se sirve con `serve.ps1` (puerto 5173).
- Node.js 26 LTS y Git 2.56 ya están instalados (desde el 2026-12-02).
- **COSTE CERO obligatorio:** nada de servicios de pago ni que pidan tarjeta. Ver la tabla en README.md.
- Frontend estático (sin Next.js por ahora). Pipeline en `scripts/`: `fetch-news.mjs` (RSS → `data/raw-news.json`, sin dependencias) → [pendiente] resumen con IA gratuita (Ollama en local / plan gratuito de Groq o Gemini) → `data/news.json` que carga la app.

## Convenciones
- Contenido en `js/data.js`. El marcado `[[id-concepto|texto]]` crea un término tocable que abre `CONCEPTS[id]`.
- Estado del usuario solo a través de `Store.update(fn)` y `Store.addXP(n)` (`js/store.js`).
- Botones: `data-action="nombre"` → `Views.actions[nombre]`; navegación: `data-go="#/ruta"`; concepto: `data-concept="id"`.
- Colores: usar siempre las variables CSS (`--card`, `--text-2`, `--accent`…), nunca valores sueltos. Las categorías usan `.cat-<id>` (`--c1`/`--c2`).
- Las noticias actuales son ficticias y la UI lo indica. No presentar contenido inventado como real.
- Resúmenes propios + enlace a la fuente original; nunca copiar artículos completos.
