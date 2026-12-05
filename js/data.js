/* =========================================================
   PULSO · Datos fijos de la app
   - CATEGORIES: temas de las noticias.
   - LEVEL_LABEL: niveles de explicación.
   - UNITS: el curso, dividido en unidades y lecciones.
   - CONCEPTS: el glosario. Se rellena al arrancar desde data/glossary.json
     (que se genera con `npm run glossary` a partir de content/glossary/).
   Las noticias reales llegan de data/news.json (las genera el robot).
   Marcado: [[id-concepto|texto]] crea un término enlazado al glosario.
   ========================================================= */

const CATEGORIES = [
  { id: 'modelos', label: 'Modelos' },
  { id: 'empresas', label: 'Empresas' },
  { id: 'chips', label: 'Chips e infraestructura' },
  { id: 'herramientas', label: 'Herramientas' },
  { id: 'regulacion', label: 'Regulación' },
  { id: 'investigacion', label: 'Investigación' },
  { id: 'dinero', label: 'Inversión' },
];

const LEVEL_LABEL = { principiante: 'Básico', intermedio: 'Intermedio', experto: 'Avanzado' };

/* Se rellenan al arrancar (ver js/app.js) */
const NEWS = [];
const CONCEPTS = {};
const GLOSSARY_CATEGORIES = [];

/* ---------- CURSO ---------- */
const UNITS = [
  {
    id: 'fund', cat: 'modelos', emoji: '🧠', title: 'Fundamentos', desc: 'Entiende cómo funciona la IA por dentro',
    lessons: [
      { id: 'fund-1', emoji: '🧠', title: '¿Qué es un LLM?', min: 4, xp: 20,
        cards: [
          { title: 'Una máquina de predecir palabras', body: 'Un [[llm|LLM]] hace algo sorprendentemente simple: <b>predecir la siguiente palabra</b>. Lo hace tan bien, después de leer billones de textos, que puede conversar, programar o razonar.' },
          { title: 'Entrenamiento: leer medio internet', body: 'Durante el [[entrenamiento]] el modelo lee libros, webs y código, y ajusta miles de millones de [[parametros|parámetros]] para equivocarse cada vez menos al predecir.' },
          { title: 'Por qué parece que piensa', body: 'Para predecir bien el texto de una médica o de un programador, el modelo tiene que aprender patrones de medicina o de programación. Por eso parece que «sabe» cosas.' },
        ],
        quiz: [
          { q: '¿Qué hace un LLM, en esencia?', options: ['Predice la siguiente palabra (token)', 'Busca respuestas en Google', 'Copia textos de una base de datos'], answer: 0, explain: 'Todo lo que hace sale de predecir, token a token, el texto más probable y útil.' },
          { q: '¿Qué se ajusta durante el entrenamiento?', options: ['Los parámetros del modelo', 'El teclado', 'La pantalla'], answer: 0, explain: 'Los parámetros son los «pesos» que el modelo ajusta para predecir mejor.' },
        ] },
      { id: 'fund-2', emoji: '🪙', title: 'Tokens y ventana de contexto', min: 4, xp: 20,
        cards: [
          { title: 'La IA lee en tokens', body: 'Los modelos trocean el texto en [[token|tokens]]: fragmentos de unos ¾ de palabra. «Hola, ¿qué tal?» son unos 6 tokens.' },
          { title: 'Su memoria a corto plazo', body: 'La [[ventana-contexto|ventana de contexto]] es cuántos tokens puede manejar a la vez. Todo cuenta: tus mensajes, sus respuestas y los archivos que le pases.' },
          { title: 'Tokens = dinero', body: 'Cuando uses una [[api|API]] pagarás por tokens de entrada y de salida. Entender los tokens es entender cuánto cuesta tu app.' },
        ],
        quiz: [
          { q: '¿Aproximadamente cuánto es un token?', options: ['Unos ¾ de palabra', 'Una letra', 'Una página'], answer: 0, explain: 'En español, una palabra suele ocupar entre 1 y 2 tokens.' },
          { q: 'Si una conversación supera la ventana de contexto…', options: ['El modelo no puede tener en cuenta todo', 'El modelo se vuelve más listo', 'No pasa nada'], answer: 0, explain: 'Lo que no cabe en la ventana, el modelo simplemente no lo «ve».' },
        ] },
      { id: 'fund-3', emoji: '🌀', title: 'Por qué la IA alucina', min: 3, xp: 20,
        cards: [
          { title: 'Inventar con seguridad', body: 'Una [[alucinacion|alucinación]] ocurre cuando el modelo inventa un dato falso con total confianza. Pasa porque su objetivo es generar texto plausible, no necesariamente cierto.' },
          { title: 'Cómo reducirlas', body: 'Dale fuentes (eso es [[rag|RAG]]), pídele que cite de dónde saca cada dato y que diga «no lo sé» si no está seguro.' },
          { title: 'Regla de oro', body: 'Verifica siempre datos, cifras, citas y enlaces importantes. La IA es un copiloto brillante, no un oráculo.' },
        ],
        quiz: [
          { q: '¿Por qué alucinan los modelos?', options: ['Porque buscan texto plausible, no necesariamente cierto', 'Porque tienen virus', 'Porque están cansados'], answer: 0, explain: 'Predicen lo que «suena bien», y eso no siempre coincide con la verdad.' },
          { q: '¿Qué ayuda a reducir las alucinaciones?', options: ['Darle fuentes fiables en el prompt', 'Escribir en mayúsculas', 'Hacer preguntas más cortas'], answer: 0, explain: 'Con fuentes delante, el modelo no necesita inventar.' },
        ] },
    ],
  },
  {
    id: 'prompt', cat: 'investigacion', emoji: '💬', title: 'Prompting', desc: 'Aprende a hablar con la IA como un profesional',
    lessons: [
      { id: 'prompt-1', emoji: '✍️', title: 'Anatomía de un gran prompt', min: 5, xp: 25,
        cards: [
          { title: 'Los 5 ingredientes', body: '<b>Rol</b> (quién es), <b>contexto</b> (tu situación), <b>tarea</b> (qué quieres), <b>formato</b> (cómo lo quieres) y <b>límites</b> (longitud, tono, qué evitar).' },
          { title: 'Antes y después', body: '❌ «Hazme un post de IA»<br><br>✅ «Eres community manager de una app de noticias de IA. Escribe un post de Instagram de 80 palabras sobre los modelos locales, con tono cercano, 3 emojis y una pregunta al final».' },
          { title: 'Itera', body: 'El primer resultado rara vez es el mejor. Pide cambios concretos: «más corto», «más directo», «dame 3 versiones».' },
        ],
        quiz: [
          { q: '¿Cuál NO es uno de los ingredientes de un buen prompt?', options: ['La hora del día', 'Rol', 'Formato'], answer: 0, explain: 'Rol, contexto, tarea, formato y límites. La hora no influye.' },
          { q: 'Si la primera respuesta no te convence, lo mejor es…', options: ['Pedir cambios concretos', 'Rendirse', 'Repetir exactamente el mismo prompt'], answer: 0, explain: 'Iterar con indicaciones claras es la clave del buen prompting.' },
        ] },
      { id: 'prompt-2', emoji: '🎯', title: 'Enseña con ejemplos', min: 4, xp: 20,
        cards: [
          { title: 'Few-shot', body: 'Con [[few-shot|ejemplos]] el modelo entiende el estilo exacto que buscas mucho mejor que con descripciones.' },
          { title: 'Cómo hacerlo', body: 'Da 2 o 3 pares <b>entrada → salida</b> y luego la entrada nueva. El modelo continuará el patrón.' },
          { title: 'Truco', body: 'Usa ejemplos variados. Si todos se parecen demasiado, el modelo copiará detalles que no querías.' },
        ],
        quiz: [
          { q: '¿Qué es el few-shot prompting?', options: ['Dar ejemplos de lo que quieres', 'Hacer preguntas cortas', 'Usar pocas palabras'], answer: 0, explain: '«Few shots» = unos pocos ejemplos.' },
          { q: '¿Cuántos ejemplos suelen bastar?', options: ['2 o 3 bien elegidos', '100', 'Nunca hacen falta'], answer: 0, explain: 'Pocos pero variados y bien elegidos.' },
        ] },
      { id: 'prompt-3', emoji: '⚙️', title: 'Formatos y prompts de sistema', min: 5, xp: 25,
        cards: [
          { title: 'Pide el formato', body: 'Puedes pedir tablas, listas, Markdown o JSON. El JSON es clave en las apps: tu código puede leer la respuesta automáticamente.' },
          { title: 'El prompt de sistema', body: 'Las apps usan un [[prompt-sistema|prompt de sistema]]: instrucciones fijas que definen el comportamiento. Pulso usará uno para resumir todas las noticias igual.' },
          { title: 'Temperatura', body: 'La [[temperatura]] controla la creatividad: baja para datos y resúmenes, alta para ideas y textos creativos.' },
        ],
        quiz: [
          { q: '¿Por qué pedir la respuesta en JSON dentro de una app?', options: ['Porque el código puede leerlo automáticamente', 'Porque es más bonito', 'Porque es más corto'], answer: 0, explain: 'JSON es un formato estructurado que cualquier programa entiende.' },
          { q: 'Para resumir noticias con precisión, la temperatura debería ser…', options: ['Baja', 'Alta', 'Da igual'], answer: 0, explain: 'Baja temperatura = respuestas más fieles y consistentes.' },
        ] },
    ],
  },
  {
    id: 'herr', cat: 'herramientas', emoji: '🛠️', title: 'Herramientas', desc: 'El mapa de todo lo que puedes usar',
    lessons: [
      { id: 'herr-1', emoji: '🗺️', title: 'El mapa de herramientas', min: 4, xp: 20,
        cards: [
          { title: 'Asistentes', body: 'Claude, ChatGPT, Gemini: para pensar, escribir, analizar y aprender. Tu navaja suiza diaria.' },
          { title: 'Para crear contenido', body: 'Hay herramientas especializadas en imagen, vídeo, voz y música. Cada una domina un formato y cambian muy rápido: Pulso te avisará de las nuevas.' },
          { title: 'Para construir', body: 'Asistentes de código (Claude Code, Cursor), creadores de apps (Lovable, v0, Bolt) y [[api|APIs]] para meter IA en tus propios productos.' },
        ],
        quiz: [
          { q: 'Si quieres crear tu propia app con IA, ¿qué necesitas sobre todo?', options: ['Un asistente de código y APIs', 'Un generador de música', 'Solo un chatbot'], answer: 0, explain: 'El asistente construye la app; las APIs le dan la inteligencia.' },
          { q: '¿Para qué sirven Lovable o v0?', options: ['Para crear apps y webs desde una descripción', 'Para editar fotos', 'Para escuchar pódcasts'], answer: 0, explain: 'Generan interfaces y apps completas a partir de lo que describes.' },
        ] },
      { id: 'herr-2', emoji: '🎸', title: 'Programar con IA', min: 5, xp: 25,
        cards: [
          { title: 'Vibe coding', body: 'El [[vibe-coding|vibe coding]] consiste en describir lo que quieres y dejar que la IA escriba el código. Rápido para prototipos, peligroso si no entiendes nada de lo que se genera.' },
          { title: 'Agentes de código', body: 'Claude Code no solo sugiere código: lee tu proyecto, crea archivos, ejecuta comandos y prueba. Es un [[agente]] trabajando contigo.' },
          { title: 'Cómo aprender de verdad', body: 'Pide siempre el porqué. Lee el código generado. Pide que te explique cada archivo. Así pasas de usuario a creador.' },
        ],
        quiz: [
          { q: '¿Qué diferencia a un agente de código de un autocompletado?', options: ['Puede actuar: crear archivos, ejecutar y probar', 'Escribe más rápido', 'Nada'], answer: 0, explain: 'Un agente actúa en bucle hasta conseguir el objetivo.' },
          { q: 'La mejor forma de aprender programando con IA es…', options: ['Pedir explicaciones y leer el código', 'Copiar sin mirar', 'No usar IA nunca'], answer: 0, explain: 'Entender lo que se genera es lo que te convierte en creador.' },
        ] },
      { id: 'herr-3', emoji: '💻', title: 'IA en tu ordenador', min: 4, xp: 20,
        cards: [
          { title: 'IA local', body: 'Con [[ia-local|IA local]] ejecutas modelos en tu propio ordenador: gratis, privado y sin internet. Herramientas: Ollama y LM Studio.' },
          { title: 'Modelos abiertos', body: 'Funciona gracias a los [[modelo-abierto|modelos abiertos]] (Llama, Mistral, Qwen, Gemma…), cuyos pesos se pueden descargar.' },
          { title: 'El límite: tu ordenador', body: 'Cuantos más [[parametros|parámetros]], más memoria necesitas. Un portátil normal mueve bien modelos pequeños (de 3 a 8B).' },
        ],
        quiz: [
          { q: 'Ventaja principal de la IA local:', options: ['Privacidad y coste cero por uso', 'Siempre es más lista que la nube', 'No necesita ordenador'], answer: 0, explain: 'Tus datos se quedan en tu equipo y no pagas por cada uso.' },
          { q: '¿Qué limita qué modelo puedes ejecutar en local?', options: ['La memoria de tu equipo', 'Tu conexión a internet', 'El color de tu pantalla'], answer: 0, explain: 'Los modelos tienen que caber en la RAM o en la memoria de la gráfica.' },
        ] },
    ],
  },
  {
    id: 'build', cat: 'chips', emoji: '🏗️', title: 'Construir con IA', desc: 'Mete inteligencia en tus propias apps',
    lessons: [
      { id: 'build-1', emoji: '🔗', title: '¿Qué es una API?', min: 4, xp: 20,
        cards: [
          { title: 'Un camarero entre programas', body: 'Una [[api|API]] es la forma en que un programa le pide cosas a otro. Tu app envía un mensaje al modelo y recibe la respuesta.' },
          { title: 'La clave de API', body: 'Para usar la API de Claude, OpenAI o Gemini necesitas una clave secreta. <b>Nunca</b> la publiques ni la pongas en código que se ejecuta en el navegador.' },
          { title: 'Pagar por uso', body: 'Pagas por [[token|tokens]]. Resumir una noticia cuesta fracciones de céntimo; por eso las apps de IA pueden ser rentables.' },
        ],
        quiz: [
          { q: '¿Dónde NO debes poner tu clave de API?', options: ['En el código que se ejecuta en el navegador', 'En variables de entorno del servidor', 'En un gestor de secretos'], answer: 0, explain: 'Cualquiera podría verla y gastar tu dinero.' },
          { q: '¿Cómo se cobra normalmente una API de IA?', options: ['Por tokens procesados', 'Por minuto conectado', 'Siempre es gratis'], answer: 0, explain: 'Tokens de entrada + tokens de salida.' },
        ] },
      { id: 'build-2', emoji: '📡', title: 'Tu primera llamada a una API', min: 5, xp: 25,
        cards: [
          { title: 'La estructura', body: 'Una llamada lleva: el modelo que quieres usar, un [[prompt-sistema|prompt de sistema]] opcional y la lista de mensajes. Recibes el texto generado.' },
          { title: 'En Pulso', body: 'Cada hora, un script leerá las noticias nuevas y llamará a la API: «Resume esto en 3 puntos, en español, en JSON». Eso es la fase 2.' },
          { title: 'Así se ve', body: '<code>model: "claude-…"</code><br><code>system: "Eres editor de noticias de IA"</code><br><code>messages: [{ role: "user", content: noticia }]</code>' },
        ],
        quiz: [
          { q: '¿Qué parte de la llamada define el comportamiento general?', options: ['El prompt de sistema', 'El nombre del archivo', 'La clave'], answer: 0, explain: 'El system prompt marca las reglas para toda la conversación.' },
        ] },
      { id: 'build-3', emoji: '📚', title: 'RAG: dale memoria a tu app', min: 5, xp: 25,
        cards: [
          { title: 'El problema', body: 'El modelo no conoce tus datos ni las noticias de hoy. [[rag|RAG]] lo soluciona: buscas la información relevante y se la pasas en el prompt.' },
          { title: 'Embeddings', body: 'Para buscar por significado se usan [[embeddings]]: convierten textos en números que capturan su sentido. «Chip» y «GPU» quedan cerca.' },
          { title: 'En Pulso', body: 'El tutor «Explícamelo» usará RAG: buscará en tus lecciones y noticias para explicarte las cosas con contexto real.' },
        ],
        quiz: [
          { q: '¿Qué hace RAG?', options: ['Busca información relevante y se la da al modelo', 'Entrena un modelo nuevo', 'Hace la app más bonita'], answer: 0, explain: 'Recuperar (retrieval) + generar (generation).' },
          { q: 'Los embeddings sirven para…', options: ['Buscar por significado', 'Comprimir imágenes', 'Pagar la API'], answer: 0, explain: 'Textos parecidos en significado quedan cerca entre sí.' },
        ] },
    ],
  },
  {
    id: 'ag', cat: 'empresas', emoji: '🤖', title: 'Agentes', desc: 'IA que no solo responde: actúa',
    lessons: [
      { id: 'ag-1', emoji: '🤖', title: '¿Qué es un agente?', min: 4, xp: 25,
        cards: [
          { title: 'De responder a actuar', body: 'Un [[agente]] es un modelo que usa herramientas en bucle: buscar, leer, escribir archivos, ejecutar código… hasta cumplir un objetivo.' },
          { title: 'El bucle', body: '<b>Pensar → usar herramienta → observar el resultado → repetir.</b> Así resuelve tareas de varios pasos sin que intervengas en cada uno.' },
          { title: 'Ejemplo real', body: '«Investiga las 5 noticias de IA más importantes de hoy, compáralas entre fuentes y escríbeme un resumen». Eso es trabajo de agente.' },
        ],
        quiz: [
          { q: '¿Qué distingue a un agente?', options: ['Usa herramientas en bucle para lograr un objetivo', 'Responde más rápido', 'Habla varios idiomas'], answer: 0, explain: 'La clave es la autonomía: decide qué herramienta usar y cuándo parar.' },
        ] },
      { id: 'ag-2', emoji: '👥', title: 'Subagentes y orquestación', min: 4, xp: 25,
        cards: [
          { title: 'Divide y vencerás', body: 'Un agente principal puede lanzar [[subagente|subagentes]]: cada uno hace una parte (investigar, verificar, redactar) con su propio contexto.' },
          { title: 'Por qué ayuda', body: 'Cada subagente trabaja con una [[ventana-contexto|ventana de contexto]] limpia y se especializa. El principal solo recibe las conclusiones.' },
          { title: 'En Pulso', body: 'Un subagente podría verificar cada noticia en varias fuentes antes de publicarla, y otro calcular su nivel de hype.' },
        ],
        quiz: [
          { q: 'Ventaja de usar subagentes:', options: ['Especialización y contexto limpio', 'Siempre gastan menos', 'Ninguna'], answer: 0, explain: 'Cada uno se centra en su parte sin «ensuciar» el contexto del resto.' },
        ] },
      { id: 'ag-3', emoji: '🧷', title: 'Skills y MCP', min: 5, xp: 25,
        cards: [
          { title: 'Skills', body: 'Una [[skill]] es un paquete de instrucciones (y a veces scripts) que enseña a la IA a hacer una tarea concreta de forma experta y repetible.' },
          { title: 'MCP', body: '[[mcp|MCP]] es un estándar para conectar la IA con herramientas y datos externos: Gmail, bases de datos, Notion, GitHub…' },
          { title: 'Juntos', body: 'Con MCP la IA accede a tus sistemas; con las skills sabe exactamente qué hacer con ellos. Es como darle manos y un manual.' },
        ],
        quiz: [
          { q: '¿Qué es MCP?', options: ['Un estándar para conectar la IA con herramientas y datos', 'Un modelo de imágenes', 'Un lenguaje de programación'], answer: 0, explain: 'Model Context Protocol: el «USB-C» de la IA.' },
          { q: 'Una skill sirve para…', options: ['Enseñar a la IA una tarea concreta y repetible', 'Acelerar internet', 'Crear contraseñas'], answer: 0, explain: 'Es conocimiento empaquetado que la IA carga cuando lo necesita.' },
        ] },
    ],
  },
  {
    id: 'biz', cat: 'dinero', emoji: '💰', title: 'Negocio con IA', desc: 'Convierte lo que construyes en ingresos',
    lessons: [
      { id: 'biz-1', emoji: '💡', title: 'Ideas que se venden', min: 4, xp: 20,
        cards: [
          { title: 'Resuelve un dolor concreto', body: 'Las ideas que se venden no son «una app con IA», sino «ahorra 5 horas a la semana a abogados redactando contratos».' },
          { title: 'Formatos', body: 'Apps y SaaS, automatizaciones para empresas, contenido (newsletter, cursos), plantillas y prompts, consultoría.' },
          { title: 'Tu ventaja', body: 'Aprende en público: documenta cómo construyes Pulso. Tu proceso ya es contenido que atrae a tu futura audiencia.' },
        ],
        quiz: [
          { q: '¿Qué idea tiene más probabilidades de venderse?', options: ['Una que resuelve un problema concreto de un grupo concreto', '«Un ChatGPT pero mejor»', 'La que tenga más funciones'], answer: 0, explain: 'Cuanto más concreto el problema, más fácil es que alguien pague por resolverlo.' },
        ] },
      { id: 'biz-2', emoji: '🧮', title: 'Costes y precios', min: 4, xp: 20,
        cards: [
          { title: 'Conoce tus costes', body: 'Calcula cuántos [[token|tokens]] gasta cada usuario. Ejemplo: 50 resúmenes al día × 2.000 tokens = 100.000 tokens al día. Céntimos.' },
          { title: 'Freemium', body: 'Gratis lo básico; de pago lo valioso (tutor ilimitado, audio, rutas avanzadas). Es el modelo de Duolingo o Spotify.' },
          { title: 'Ahorra', body: 'Usa modelos pequeños para tareas simples y grandes solo cuando haga falta. Guarda los resultados: una noticia se resume una vez para todos.' },
        ],
        quiz: [
          { q: 'Si 10.000 usuarios leen la misma noticia, ¿cuántas veces debes resumirla con la API?', options: ['Una, y guardar el resultado', '10.000', 'Ninguna'], answer: 0, explain: 'Resumir una vez y reutilizar el resultado (caché) ahorra muchísimo.' },
        ] },
      { id: 'biz-3', emoji: '🚀', title: 'Lanzar y conseguir usuarios', min: 4, xp: 20,
        cards: [
          { title: 'Lanza pronto', body: 'Una versión sencilla en manos de usuarios reales te enseña más que meses perfeccionándola a solas.' },
          { title: 'Distribución', body: 'Vídeos cortos enseñando la app, comunidades (Reddit, Discord), Product Hunt y una newsletter propia.' },
          { title: 'Mide', body: 'La retención (¿vuelven mañana?) es la métrica reina. Las rachas y las notificaciones útiles ayudan; las molestas espantan.' },
        ],
        quiz: [
          { q: 'La métrica más importante al principio suele ser…', options: ['La retención: si los usuarios vuelven', 'El número de funciones', 'Los likes en redes'], answer: 0, explain: 'Si la gente vuelve, tienes algo valioso. Si no, ninguna otra métrica importa.' },
        ] },
    ],
  },
];
