/* =========================================================
   PULSO · Datos
   Todo el contenido de la app vive aquí.
   En la fase 2, NEWS dejará de estar escrito a mano: lo generará
   automáticamente una IA leyendo fuentes reales cada hora.
   Marcado especial: [[id-concepto|texto]] crea un término tocable
   que abre la explicación de ese concepto.
   ========================================================= */

const CATEGORIES = [
  { id: 'modelos', emoji: '🧠', label: 'Modelos' },
  { id: 'empresas', emoji: '🏢', label: 'Empresas' },
  { id: 'chips', emoji: '⚡', label: 'Chips' },
  { id: 'herramientas', emoji: '🛠️', label: 'Herramientas' },
  { id: 'regulacion', emoji: '⚖️', label: 'Regulación' },
  { id: 'investigacion', emoji: '🔬', label: 'Ciencia' },
  { id: 'dinero', emoji: '💰', label: 'Dinero' },
];

const LEVEL_LABEL = { principiante: 'Principiante', intermedio: 'Intermedio', experto: 'Experto' };

/* ---------- NOTICIAS (de ejemplo, ficticias) ---------- */
const NEWS = [
  {
    id: 'n1', cat: 'chips', emoji: '⚡', importance: 3, hype: 35, minutesAgo: 45, readMin: 3,
    source: 'Blog oficial de Nvidia', sources: 14,
    title: 'Nvidia presenta su nueva generación de chips para centros de datos de IA',
    bullets: [
      'Las nuevas [[gpu|GPUs]] están pensadas para entrenar y ejecutar los modelos más grandes del mercado.',
      'La compañía promete más rendimiento por vatio: la energía es hoy el gran cuello de botella de la IA.',
      'Los primeros envíos a los grandes proveedores de la nube llegarían el próximo año.',
    ],
    why: 'Casi toda la IA moderna funciona sobre chips de Nvidia. Cada nueva generación abarata la [[inferencia]] (usar los modelos) y marca el ritmo de toda la industria.',
    context: 'Nvidia domina el mercado de chips para IA. AMD, Google (con sus TPU) y Amazon (con Trainium) intentan reducir esa dependencia con chips propios.',
    hypeNote: 'Anuncio con datos técnicos concretos, aunque las cifras de rendimiento las da la propia empresa: habrá que esperar pruebas independientes.',
    concepts: ['gpu', 'inferencia', 'entrenamiento'],
    explain: {
      principiante: 'Imagina que la IA es un coche y los chips son el motor. Nvidia acaba de presentar un motor más potente que gasta menos gasolina. Resultado: apps de IA más rápidas y baratas para todos.',
      intermedio: 'Las [[gpu|GPUs]] hacen millones de cálculos en paralelo, justo lo que necesitan los modelos de IA. Más rendimiento por vatio significa [[entrenamiento|entrenar]] modelos más grandes y atender a más usuarios con el mismo consumo eléctrico.',
      experto: 'La mejora clave está en la eficiencia energética y el ancho de banda de memoria, el verdadero límite en la [[inferencia]] de modelos grandes. Si se confirma en pruebas independientes, bajará el coste por [[token]] servido y presionará los márgenes de la competencia.',
    },
    quiz: { q: '¿Por qué importa tanto el rendimiento por vatio en los chips de IA?', options: ['Porque la energía es uno de los mayores costes y límites de la IA', 'Porque hace los chips más bonitos', 'Porque solo afecta a los videojuegos'], answer: 0, explain: 'Los centros de datos de IA consumen muchísima electricidad: más eficiencia = más IA por el mismo coste.' },
  },
  {
    id: 'n2', cat: 'modelos', emoji: '🧠', importance: 3, hype: 55, minutesAgo: 90, readMin: 4,
    source: 'Varios medios tecnológicos', sources: 22,
    title: 'Los modelos de razonamiento ya completan tareas de programación de varias horas',
    bullets: [
      'Los últimos [[razonamiento|modelos de razonamiento]] «piensan» antes de responder y planifican tareas largas.',
      'En pruebas de programación ([[benchmark|benchmarks]]) completan solos proyectos que a una persona le llevarían horas.',
      'Funcionan como [[agente|agentes]]: escriben código, lo ejecutan, ven los errores y los corrigen.',
    ],
    why: 'Marca el paso de una IA que responde preguntas a una IA que hace trabajo real. Para ti significa poder construir apps mucho más ambiciosas con su ayuda.',
    context: 'Hace solo dos años los modelos apenas completaban tareas de unos minutos. La duración de las tareas que la IA puede hacer sola se ha ido duplicando en pocos meses.',
    hypeNote: 'El avance es real, pero los benchmarks no siempre reflejan proyectos reales con requisitos que cambian sobre la marcha.',
    concepts: ['razonamiento', 'agente', 'benchmark'],
    explain: {
      principiante: 'Antes la IA era como un estudiante que responde rápido sin pensar. Ahora es capaz de pararse a pensar, hacer un plan y trabajar horas en un proyecto, revisando sus propios errores.',
      intermedio: 'Los [[razonamiento|modelos de razonamiento]] generan una «cadena de pensamiento» interna antes de responder. Combinados con herramientas (ejecutar código, leer archivos) actúan como [[agente|agentes]] que repiten el ciclo hasta cumplir el objetivo.',
      experto: 'La mejora viene del aprendizaje por refuerzo sobre tareas verificables y de un mejor uso de herramientas en bucles largos. El cuello de botella ahora es la fiabilidad en horizontes largos y la gestión de la [[ventana-contexto|ventana de contexto]].',
    },
    quiz: { q: '¿Qué hace un modelo de razonamiento antes de responder?', options: ['«Piensa» paso a paso y planifica', 'Busca la respuesta en Wikipedia', 'Nada, responde al instante'], answer: 0, explain: 'Genera un razonamiento interno antes de la respuesta final, lo que mejora mucho las tareas complejas.' },
  },
  {
    id: 'n3', cat: 'regulacion', emoji: '⚖️', importance: 2, hype: 15, minutesAgo: 180, readMin: 3,
    source: 'Comisión Europea', sources: 9,
    title: 'La UE publica una guía práctica para cumplir la Ley de IA',
    bullets: [
      'La guía aclara qué usos de la IA se consideran de «alto riesgo»: empleo, educación, salud…',
      'Los creadores de [[llm|modelos de propósito general]] deberán documentar cómo los entrenan.',
      'Las startups tendrán entornos de prueba («sandboxes») para experimentar con menos burocracia.',
    ],
    why: 'Si vas a vender productos de IA en Europa, estas reglas te afectan. Saber qué es «alto riesgo» te ahorra problemas legales desde el primer día.',
    context: 'La Ley de IA europea es la primera gran regulación integral de la IA en el mundo y se aplica de forma escalonada.',
    hypeNote: 'Documento oficial y concreto. Poco humo, mucha letra pequeña.',
    concepts: ['llm', 'entrenamiento', 'modelo-abierto'],
    explain: {
      principiante: 'Europa ha escrito unas «normas de circulación» para la IA. Esta guía explica con ejemplos qué está permitido, qué está prohibido y qué necesita controles extra.',
      intermedio: 'La ley clasifica los usos de la IA por nivel de riesgo. Cuanto más riesgo (por ejemplo, decidir a quién contratar), más obligaciones: transparencia, supervisión humana y documentación.',
      experto: 'La guía concreta obligaciones para modelos de propósito general (documentación técnica, resumen de datos de [[entrenamiento]], política de copyright) y el trato a los [[modelo-abierto|modelos abiertos]], con excepciones salvo riesgo sistémico.',
    },
    quiz: { q: '¿Cómo clasifica la Ley de IA europea los usos de la IA?', options: ['Por nivel de riesgo', 'Por el color de la app', 'Por el país de la empresa'], answer: 0, explain: 'A más riesgo para las personas, más obligaciones.' },
  },
  {
    id: 'n7', cat: 'herramientas', emoji: '🤖', importance: 2, hype: 60, minutesAgo: 60, readMin: 3,
    source: 'Varios medios tecnológicos', sources: 11,
    title: 'Los agentes de programación ya crean apps completas a partir de una descripción',
    bullets: [
      'Herramientas como Claude Code o Cursor escriben, ejecutan y corrigen código de forma autónoma.',
      'El [[vibe-coding|vibe coding]] permite a personas sin experiencia crear prototipos funcionales en horas.',
      'Gracias a [[mcp|MCP]], estos [[agente|agentes]] se conectan a bases de datos, herramientas de diseño y despliegue.',
    ],
    why: 'Es exactamente lo que estás haciendo con Pulso. Aprender a dirigir estos agentes es una de las habilidades más valiosas ahora mismo.',
    context: 'Hace poco la IA solo autocompletaba líneas de código. Ahora gestiona proyectos enteros, aunque sigue necesitando a alguien que sepa qué quiere construir.',
    hypeNote: 'Funciona de verdad para prototipos. Para productos serios sigue haciendo falta entender, revisar y probar el código.',
    concepts: ['agente', 'vibe-coding', 'mcp'],
    explain: {
      principiante: 'Le describes a la IA la app que quieres, como si se la contaras a un programador, y ella la construye: escribe el código, lo prueba y arregla los fallos.',
      intermedio: 'Un [[agente]] de código combina un [[llm|LLM]] con herramientas: leer y escribir archivos, ejecutar comandos y pruebas. Repite el ciclo hasta que el código funciona.',
      experto: 'La calidad depende del contexto que le das (CLAUDE.md, convenciones, tests) y de cómo divides el trabajo. [[subagente|Subagentes]], [[skill|skills]] y [[mcp|MCP]] permiten escalar a proyectos grandes manteniendo el contexto limpio.',
    },
    quiz: { q: '¿Qué diferencia a un agente de programación de un simple autocompletado?', options: ['Puede actuar: ejecutar, probar y corregir', 'Escribe con mejor letra', 'Solo funciona en inglés'], answer: 0, explain: 'Los agentes ejecutan acciones en bucle hasta cumplir el objetivo.' },
  },
  {
    id: 'n5', cat: 'empresas', emoji: '🏗️', importance: 2, hype: 45, minutesAgo: 300, readMin: 4,
    source: 'Informes trimestrales', sources: 18,
    title: 'Las grandes tecnológicas vuelven a disparar su inversión en centros de datos',
    bullets: [
      'Microsoft, Google, Amazon y Meta aumentan su gasto en infraestructura para IA.',
      'La mayor parte va a [[gpu|chips]], energía y edificios para [[entrenamiento|entrenar]] y servir modelos.',
      'Algunos analistas advierten de una posible burbuja si los ingresos no acompañan.',
    ],
    why: 'Esta inversión decide qué empresas liderarán la IA en los próximos años y explica por qué Nvidia vale lo que vale.',
    context: 'El gasto en infraestructura de IA lleva varios años creciendo a ritmo récord. La gran pregunta del mercado es cuándo se convertirá en beneficios.',
    hypeNote: 'Las cifras de gasto son reales; las promesas de retorno, todavía una apuesta.',
    concepts: ['gpu', 'entrenamiento', 'inferencia'],
    explain: {
      principiante: 'Las grandes empresas están construyendo «fábricas de IA» gigantes, llenas de ordenadores especiales. Cuestan muchísimo dinero, y todos se preguntan si lo recuperarán.',
      intermedio: 'El gasto en infraestructura se destina a [[gpu|GPUs]], redes, refrigeración y energía. Se necesita tanto para [[entrenamiento|entrenar]] modelos nuevos como para la [[inferencia]] de millones de usuarios.',
      experto: 'La tesis optimista apuesta por que la demanda de [[inferencia]] (agentes, uso empresarial) crezca más rápido que la caída del coste por [[token]]. El riesgo: exceso de capacidad y una amortización acelerada del hardware.',
    },
    quiz: { q: '¿En qué se gasta principalmente la inversión en centros de datos de IA?', options: ['Chips, energía e instalaciones', 'Publicidad en televisión', 'Oficinas para empleados'], answer: 0, explain: 'Entrenar y servir modelos exige hardware y electricidad a una escala enorme.' },
  },
  {
    id: 'n4', cat: 'herramientas', emoji: '💻', importance: 2, hype: 20, minutesAgo: 240, readMin: 3,
    source: 'Comunidad open source', sources: 7,
    title: 'Ejecutar IA en tu propio ordenador es cada vez más fácil',
    bullets: [
      'Herramientas como Ollama o LM Studio permiten usar [[ia-local|IA local]] con un par de clics.',
      'Los [[modelo-abierto|modelos abiertos]] pequeños ya rinden como los grandes de hace un año.',
      'Ventajas: privacidad total, sin coste por uso y funciona sin internet.',
    ],
    why: 'Puedes experimentar gratis y sin límites mientras aprendes, y crear productos que procesan datos sensibles sin enviarlos a la nube.',
    context: 'Hace un par de años necesitabas un equipo caro y conocimientos técnicos. Hoy un portátil moderno mueve modelos de varios miles de millones de [[parametros|parámetros]].',
    hypeNote: 'Tendencia real y comprobable. Eso sí: los modelos más potentes siguen estando en la nube.',
    concepts: ['ia-local', 'modelo-abierto', 'parametros'],
    explain: {
      principiante: 'Es como tener tu propio ChatGPT instalado en el ordenador, igual que cualquier programa. Nadie ve lo que escribes y no pagas nada por usarlo.',
      intermedio: 'Descargas los pesos de un [[modelo-abierto|modelo abierto]] y lo ejecutas con tu procesador o tarjeta gráfica. Los modelos de 3 a 8 mil millones de [[parametros|parámetros]] funcionan bien en portátiles; los grandes necesitan más memoria.',
      experto: 'La cuantización (4–8 bits) y formatos como GGUF reducen muchísimo la memoria necesaria con poca pérdida de calidad. Ollama expone además una [[api|API]] local para integrarlo en tus apps.',
    },
    quiz: { q: '¿Cuál es una ventaja clave de la IA local?', options: ['Tus datos no salen de tu ordenador', 'Siempre es el modelo más potente', 'Necesita internet rapidísimo'], answer: 0, explain: 'Todo se procesa en tu equipo: privacidad total y sin coste por uso.' },
  },
  {
    id: 'n6', cat: 'investigacion', emoji: '🌦️', importance: 1, hype: 30, minutesAgo: 420, readMin: 3,
    source: 'Revista científica', sources: 5,
    title: 'Un modelo de IA predice el tiempo con días de antelación usando una fracción del cómputo',
    bullets: [
      'El modelo aprende de décadas de datos meteorológicos en lugar de simular la física paso a paso.',
      'Iguala o supera a los sistemas tradicionales en muchas pruebas de predicción ([[benchmark|benchmarks]]).',
      'Una predicción que antes requería un superordenador se genera en minutos.',
    ],
    why: 'Es un ejemplo de que la IA no solo chatea: también acelera la ciencia en clima, medicina o nuevos materiales.',
    context: 'Los grandes laboratorios de IA llevan años aplicando modelos a problemas científicos, desde el plegamiento de proteínas hasta la meteorología.',
    hypeNote: 'Resultados publicados y revisados. Todavía complementa, no sustituye, a los modelos físicos.',
    concepts: ['entrenamiento', 'benchmark', 'inferencia'],
    explain: {
      principiante: 'En vez de calcular cómo se mueve cada nube, la IA ha «visto» millones de días de tiempo y ha aprendido qué suele pasar después. Así predice mucho más rápido.',
      intermedio: 'Se [[entrenamiento|entrena]] una red neuronal con décadas de datos históricos. Una vez entrenada, la [[inferencia]] es rapidísima comparada con las simulaciones físicas tradicionales.',
      experto: 'Los modelos sobre datos históricos de reanálisis superan a los sistemas numéricos en muchas métricas a medio plazo, aunque fallan más en fenómenos extremos poco representados en los datos.',
    },
    quiz: { q: '¿Cómo predice el tiempo este tipo de modelo?', options: ['Aprendiendo patrones de décadas de datos históricos', 'Mirando por la ventana', 'Copiando la previsión de la tele'], answer: 0, explain: 'Aprende de datos pasados qué suele ocurrir después, en vez de simular la física paso a paso.' },
  },
  {
    id: 'n8', cat: 'dinero', emoji: '💶', importance: 1, hype: 50, minutesAgo: 600, readMin: 2,
    source: 'Prensa económica', sources: 4,
    title: 'Una startup de Madrid levanta 12 millones para crear agentes de atención al cliente',
    bullets: [
      'Lumen Labs automatiza las respuestas de soporte con [[agente|agentes]] de IA.',
      'Usa [[rag|RAG]] para responder con la documentación real de cada empresa cliente.',
      'Planea abrir oficinas en Latinoamérica el próximo año.',
    ],
    why: 'Muestra un modelo de negocio claro con IA: resolver un problema concreto (el soporte) a empresas que pagan por ahorrar tiempo.',
    context: 'La atención al cliente es uno de los usos de la IA con retorno más claro y fácil de medir.',
    hypeNote: 'Ronda moderada y caso de uso probado. Ojo con las cifras de «automatización» que dan las propias startups.',
    concepts: ['agente', 'rag', 'embeddings'],
    explain: {
      principiante: 'Una empresa española ha recibido 12 millones de euros de inversores para crear «empleados virtuales» que responden a los clientes de otras empresas.',
      intermedio: 'Sus [[agente|agentes]] combinan un [[llm|LLM]] con [[rag|RAG]]: buscan en la documentación de cada cliente y responden con esa información, pasando a un humano cuando no están seguros.',
      experto: 'La ventaja competitiva no está en el modelo (es intercambiable) sino en las integraciones, los datos de cada cliente y la evaluación continua de calidad. El riesgo: que los grandes proveedores ofrezcan lo mismo de serie.',
    },
    quiz: { q: '¿Para qué usa RAG esta startup?', options: ['Para responder con la documentación real de cada cliente', 'Para hacer la web más bonita', 'Para entrenar un modelo desde cero'], answer: 0, explain: 'RAG busca la información relevante y se la pasa al modelo para responder con datos reales.' },
  },
  {
    id: 'n9', cat: 'modelos', emoji: '👁️', importance: 1, hype: 45, minutesAgo: 720, readMin: 3,
    source: 'Blogs de laboratorios de IA', sources: 8,
    title: 'Los modelos multimodales ya entienden vídeo y voz en tiempo real',
    bullets: [
      'Los asistentes [[multimodal|multimodales]] pueden ver lo que enseña tu cámara y conversar a la vez.',
      'El retraso de la voz ya es casi el de una conversación entre personas.',
      'Abre la puerta a tutores, asistentes de accesibilidad y soporte técnico «en directo».',
    ],
    why: 'La IA deja de vivir solo en un chat de texto. Las apps más interesantes de los próximos años mezclarán voz, imagen y vídeo.',
    context: 'Procesar vídeo consume muchos [[token|tokens]]: cada fotograma cuenta. Por eso abaratar la [[inferencia]] es clave para estas funciones.',
    hypeNote: 'Las demos son espectaculares; en el uso diario todavía hay fallos de comprensión y el coste es alto.',
    concepts: ['multimodal', 'token', 'inferencia'],
    explain: {
      principiante: 'La IA ya no solo lee: también ve y escucha. Puedes enseñarle con el móvil lo que tienes delante y hablarle como a una persona.',
      intermedio: 'Los modelos [[multimodal|multimodales]] convierten imagen, audio y vídeo en [[token|tokens]] que procesan junto al texto. Las versiones en tiempo real reducen el retraso para conversar con naturalidad.',
      experto: 'El reto es el coste: el vídeo genera muchísimos tokens por segundo. Muestrear fotogramas y usar modelos nativos de audio (sin pasar por texto) reduce latencia y coste.',
    },
    quiz: { q: '¿Qué significa que un modelo sea multimodal?', options: ['Que entiende varios formatos: texto, imagen, audio…', 'Que tiene varios modos de color', 'Que funciona en varios móviles'], answer: 0, explain: 'Multimodal = varios «modos» de información, no solo texto.' },
  },
  {
    id: 'n10', cat: 'investigacion', emoji: '🌀', importance: 1, hype: 10, minutesAgo: 900, readMin: 3,
    source: 'Estudio académico', sources: 6,
    title: '¿Por qué los chatbots siguen inventándose cosas? Un estudio analiza las alucinaciones',
    bullets: [
      'Las [[alucinacion|alucinaciones]] aparecen sobre todo con datos poco frecuentes: fechas, cifras o citas.',
      'Los modelos que pueden decir «no lo sé» se inventan bastantes menos cosas.',
      'Darles fuentes con [[rag|RAG]] reduce mucho los errores.',
    ],
    why: 'Si vas a crear productos con IA (¡como Pulso!), necesitas saber cuándo fiarte de ella y cómo diseñar para minimizar errores.',
    context: 'Las alucinaciones han bajado mucho en los últimos modelos, pero no han desaparecido. Verificar sigue siendo obligatorio en temas importantes.',
    hypeNote: 'Estudio sobrio con conclusiones prácticas. Cero humo.',
    concepts: ['alucinacion', 'rag', 'llm'],
    explain: {
      principiante: 'A veces la IA es como ese amigo que nunca dice «no lo sé» y se inventa la respuesta con mucha seguridad. El estudio explica cuándo pasa más y cómo evitarlo.',
      intermedio: 'Los modelos generan el texto más probable. Con datos poco frecuentes en su [[entrenamiento]], «rellenan» huecos con información plausible pero falsa. Darles fuentes ([[rag|RAG]]) y permitir que digan «no lo sé» ayuda mucho.',
      experto: 'Parte del problema viene de cómo se evalúa: si los [[benchmark|benchmarks]] premian acertar y no penalizan inventar, el modelo aprende a adivinar. Calibrar la abstención reduce alucinaciones a costa de algo de cobertura.',
    },
    quiz: { q: '¿Qué ayuda más a reducir las alucinaciones?', options: ['Darle fuentes fiables y permitirle decir «no lo sé»', 'Escribir el prompt en mayúsculas', 'Pedirle que responda más rápido'], answer: 0, explain: 'Con fuentes reales y permiso para abstenerse, el modelo tiene menos motivos para inventar.' },
  },
];

/* ---------- GLOSARIO ---------- */
const CONCEPTS = {
  llm: { term: 'LLM (modelo de lenguaje)', emoji: '🧠', short: 'Una IA entrenada con enormes cantidades de texto para predecir la siguiente palabra.', long: 'Un Large Language Model aprende los patrones del lenguaje leyendo billones de palabras. Prediciendo palabra tras palabra puede conversar, programar, resumir o traducir. Claude, GPT o Gemini son LLMs.', example: 'Cuando le pides a Claude un correo, está prediciendo, token a token, el texto más útil para tu petición.', related: ['token', 'parametros', 'entrenamiento'], lesson: 'fund-1' },
  token: { term: 'Token', emoji: '🪙', short: 'El trocito de texto con el que trabaja un modelo (unos ¾ de palabra).', long: 'Los modelos no leen letras ni palabras completas, sino tokens. Todo se mide en tokens: cuánto puede leer de una vez, lo rápido que responde y cuánto cuesta usarlo por API.', example: '«Inteligencia artificial» son unos 4–5 tokens. Las APIs cobran por millón de tokens.', related: ['ventana-contexto', 'api'], lesson: 'fund-2' },
  'ventana-contexto': { term: 'Ventana de contexto', emoji: '🪟', short: 'Cuánta información puede «tener en mente» el modelo a la vez.', long: 'Es el máximo de tokens que el modelo puede procesar en una conversación: tus mensajes, sus respuestas y los documentos que le pases. Si te pasas, olvida lo más antiguo o da error.', example: 'Una ventana grande permite pasarle un libro entero y hacerle preguntas sobre él.', related: ['token', 'rag'], lesson: 'fund-2' },
  prompt: { term: 'Prompt', emoji: '💬', short: 'Las instrucciones que le das a una IA.', long: 'Un buen prompt da rol, contexto, una tarea clara, el formato de salida y ejemplos. La calidad de la respuesta depende muchísimo de la calidad del prompt.', example: 'Mal: «Escribe sobre IA». Bien: «Eres profesor. Explica qué es un token a un chico de 15 años en 3 frases».', related: ['few-shot', 'prompt-sistema', 'temperatura'], lesson: 'prompt-1' },
  'prompt-sistema': { term: 'Prompt de sistema', emoji: '⚙️', short: 'Instrucciones fijas que definen cómo se comporta la IA dentro de una app.', long: 'Es el «manual de comportamiento» que el desarrollador da al modelo antes de que hable el usuario: personalidad, reglas y formato. Todas las apps hechas con IA lo usan.', example: 'Pulso usará un prompt de sistema para que cada noticia se resuma igual: 3 puntos clave, por qué importa y contexto.', related: ['prompt', 'api'], lesson: 'prompt-3' },
  'few-shot': { term: 'Few-shot (con ejemplos)', emoji: '🎯', short: 'Darle al modelo ejemplos de lo que quieres para que los imite.', long: 'En vez de describir el estilo, se lo enseñas con 2 o 3 ejemplos. Es una de las técnicas de prompting más efectivas y sencillas.', example: '«Convierte frases en titulares. Ejemplo: "subió el precio del pan" → "El pan se dispara". Ahora: …»', related: ['prompt'], lesson: 'prompt-2' },
  temperatura: { term: 'Temperatura', emoji: '🌡️', short: 'Ajuste que controla lo creativo o predecible que es el modelo.', long: 'Con temperatura baja el modelo elige casi siempre la opción más probable: respuestas consistentes. Con temperatura alta se arriesga más: respuestas más variadas y creativas, pero también más errores.', example: 'Para resumir noticias usaremos temperatura baja; para generar ideas de publicaciones, una más alta.', related: ['prompt', 'llm'], lesson: 'prompt-3' },
  alucinacion: { term: 'Alucinación', emoji: '🌀', short: 'Cuando la IA inventa información falsa con total seguridad.', long: 'El modelo genera texto plausible, no necesariamente cierto. Si no conoce un dato, puede rellenar el hueco con algo que suena bien. Por eso hay que verificar cifras, citas y enlaces.', example: 'Pedirle la biografía de alguien poco conocido y que invente premios que nunca ganó.', related: ['rag', 'llm'], lesson: 'fund-3' },
  parametros: { term: 'Parámetros', emoji: '🎛️', short: 'Los «ajustes internos» que aprende el modelo. Se cuentan en miles de millones (B).', long: 'Un modelo es, en el fondo, una enorme lista de números (parámetros o pesos) ajustados durante el entrenamiento. Más parámetros suele significar más capacidad, pero también más memoria y más coste.', example: 'Un modelo «8B» tiene unos 8.000 millones de parámetros y cabe en un buen portátil.', related: ['entrenamiento', 'ia-local'], lesson: 'fund-1' },
  entrenamiento: { term: 'Entrenamiento', emoji: '🏋️', short: 'El proceso en el que el modelo aprende a partir de enormes cantidades de datos.', long: 'Durante el entrenamiento el modelo hace predicciones, mide su error y ajusta sus parámetros, billones de veces. Requiere miles de GPUs durante semanas y cuesta muchos millones.', example: 'Entrenar un modelo puntero puede costar cientos de millones en cómputo.', related: ['parametros', 'gpu', 'fine-tuning'], lesson: 'fund-1' },
  inferencia: { term: 'Inferencia', emoji: '🚀', short: 'Usar un modelo ya entrenado para obtener respuestas.', long: 'Cada vez que chateas con una IA se ejecuta una inferencia. Es mucho más barata que el entrenamiento, pero con millones de usuarios se convierte en el gran gasto del día a día.', example: 'Cuando Pulso resuma una noticia con la API, eso será una inferencia.', related: ['gpu', 'token', 'api'] },
  gpu: { term: 'GPU', emoji: '🔌', short: 'Chip que hace miles de cálculos a la vez. El motor de la IA moderna.', long: 'Las GPUs nacieron para los videojuegos, pero su capacidad de cálculo en paralelo es perfecta para las operaciones matemáticas de las redes neuronales. Nvidia domina este mercado.', example: 'Entrenar un gran modelo requiere decenas de miles de GPUs conectadas.', related: ['entrenamiento', 'inferencia'] },
  'fine-tuning': { term: 'Fine-tuning', emoji: '🔧', short: 'Reentrenar un modelo existente con tus datos para especializarlo.', long: 'En lugar de entrenar desde cero, partes de un modelo ya entrenado y lo ajustas con ejemplos de tu tarea. Útil para un estilo o formato muy concreto; para conocimiento actualizado suele ser mejor RAG.', example: 'Ajustar un modelo con 1.000 correos de tu empresa para que escriba con vuestro tono.', related: ['entrenamiento', 'rag', 'modelo-abierto'] },
  rag: { term: 'RAG', emoji: '📚', short: 'Buscar información relevante y dársela al modelo para que responda con datos reales.', long: 'RAG (Retrieval-Augmented Generation) combina un buscador con un LLM: primero recupera los documentos útiles y luego el modelo responde basándose en ellos. Reduce alucinaciones y permite usar datos privados o recientes.', example: 'Un chatbot de soporte que busca en el manual de la empresa antes de responder.', related: ['embeddings', 'alucinacion', 'ventana-contexto'], lesson: 'build-3' },
  embeddings: { term: 'Embeddings', emoji: '🧭', short: 'Representar textos como números que capturan su significado.', long: 'Un embedding convierte un texto en un vector (una lista de números). Textos con significado parecido quedan cerca, lo que permite buscar por sentido y no solo por palabras exactas.', example: '«Chip de IA» y «GPU» quedan cerca aunque no compartan palabras.', related: ['rag'], lesson: 'build-3' },
  api: { term: 'API', emoji: '🔗', short: 'La puerta por la que tu código habla con un servicio, como un modelo de IA.', long: 'Con una API tu app envía una petición (por ejemplo, un prompt) y recibe una respuesta. Se usa una clave secreta y se paga por uso, normalmente por tokens.', example: 'Pulso llamará cada hora a la API de un modelo para resumir las noticias nuevas.', related: ['token', 'prompt-sistema'], lesson: 'build-1' },
  agente: { term: 'Agente', emoji: '🤖', short: 'Una IA que usa herramientas en bucle para cumplir un objetivo por sí misma.', long: 'Un agente decide qué hacer, usa herramientas (buscar, leer archivos, ejecutar código), observa el resultado y repite hasta terminar. Claude Code es un ejemplo de agente.', example: '«Investiga 10 noticias, compáralas y escribe un resumen»: el agente busca, lee y redacta él solo.', related: ['subagente', 'mcp', 'skill'], lesson: 'ag-1' },
  subagente: { term: 'Subagente', emoji: '👥', short: 'Un agente que otro agente lanza para encargarse de una parte del trabajo.', long: 'El agente principal reparte tareas entre subagentes especializados, cada uno con su propio contexto limpio, y luego recibe solo sus conclusiones. Permite trabajos grandes y en paralelo.', example: 'Un subagente verifica las fuentes mientras otro redacta el resumen.', related: ['agente', 'ventana-contexto'], lesson: 'ag-2' },
  mcp: { term: 'MCP', emoji: '🧷', short: 'Estándar abierto para conectar la IA con herramientas y datos externos.', long: 'MCP (Model Context Protocol) es como un «USB-C para la IA»: una forma estándar de enchufar un modelo a Gmail, GitHub, bases de datos o tus propias herramientas.', example: 'Con un servidor MCP de tu base de datos, Claude puede consultar los usuarios de tu app.', related: ['agente', 'skill', 'api'], lesson: 'ag-3' },
  skill: { term: 'Skill', emoji: '🎓', short: 'Paquete de instrucciones que enseña a la IA a hacer una tarea concreta de forma experta.', long: 'Una skill agrupa instrucciones, ejemplos y a veces scripts para una tarea repetible: crear presentaciones, revisar código, redactar con tu estilo… La IA la carga cuando la necesita.', example: 'Una skill «resumir-noticia» con el formato exacto que usa Pulso.', related: ['agente', 'mcp', 'prompt-sistema'], lesson: 'ag-3' },
  'ia-local': { term: 'IA local', emoji: '💻', short: 'Ejecutar modelos de IA en tu propio ordenador, sin depender de la nube.', long: 'Con herramientas como Ollama o LM Studio descargas un modelo abierto y lo usas en tu equipo: gratis, privado y sin conexión. El límite lo pone la memoria de tu ordenador.', example: 'Probar un modelo de 8B en tu portátil para clasificar textos sin pagar API.', related: ['modelo-abierto', 'parametros'], lesson: 'herr-3' },
  'modelo-abierto': { term: 'Modelo abierto', emoji: '🔓', short: 'Modelo cuyos pesos se pueden descargar y usar libremente.', long: 'A diferencia de los modelos cerrados (solo vía API), los abiertos se pueden ejecutar en tu equipo, modificar y especializar. Llama, Mistral, Qwen o Gemma son ejemplos.', example: 'Descargar un modelo abierto y hacerle fine-tuning para tu sector.', related: ['ia-local', 'fine-tuning'], lesson: 'herr-3' },
  multimodal: { term: 'Multimodal', emoji: '👁️', short: 'Modelo que entiende (o genera) varios formatos: texto, imagen, audio, vídeo.', long: 'Los modelos multimodales pueden analizar una foto, escuchar tu voz o ver un vídeo y razonar sobre ello junto con el texto. Son la base de los asistentes de voz y visión.', example: 'Hacer una foto a un gráfico y pedirle que te lo explique.', related: ['llm', 'token'] },
  benchmark: { term: 'Benchmark', emoji: '📊', short: 'Prueba estandarizada para comparar modelos.', long: 'Los benchmarks miden habilidades concretas: matemáticas, programación, razonamiento… Son útiles para comparar, pero los modelos pueden optimizarse para ellos sin mejorar igual en el mundo real.', example: 'Un benchmark de programación mide cuántos problemas reales de código resuelve un modelo.', related: ['razonamiento', 'llm'] },
  razonamiento: { term: 'Modelo de razonamiento', emoji: '🧩', short: 'Modelos que «piensan» paso a paso antes de responder.', long: 'Dedican tiempo (y tokens) a planificar y revisar antes de dar la respuesta final. Mejoran mucho en matemáticas, programación y tareas complejas, a cambio de ser más lentos y caros.', example: 'Ante un problema de lógica, primero razona por partes y después da la respuesta.', related: ['llm', 'agente', 'benchmark'] },
  'vibe-coding': { term: 'Vibe coding', emoji: '🎸', short: 'Programar describiendo lo que quieres y dejando que la IA escriba el código.', long: 'Término popularizado en 2025 para crear software conversando con la IA, sin escribir código a mano. Ideal para prototipos; para productos serios conviene entender y revisar lo que se genera.', example: '«Hazme una app de noticias con modo oscuro y pestañas abajo» (¡como Pulso!).', related: ['agente', 'prompt'], lesson: 'herr-2' },
};

/* ---------- RUTAS DE APRENDIZAJE ---------- */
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

/* ---------- HERRAMIENTA DE LA SEMANA ---------- */
const TOOL_OF_WEEK = {
  name: 'Ollama', emoji: '🦙', level: 'Principiante', price: 'Gratis',
  tagline: 'Ejecuta modelos de IA en tu propio ordenador. Gratis y privado.',
  uses: ['Probar modelos abiertos sin pagar API', 'Trabajar con datos privados', 'Entender cómo funcionan los LLMs por dentro'],
  lesson: 'herr-3',
};

/* ---------- LABORATORIO ---------- */
const LAB_CHALLENGES = [
  { id: 'abuela', emoji: '👵', title: 'Explícaselo a tu abuela', desc: 'Escribe un prompt para que la IA explique qué es un chip de IA a una persona de 80 años, sin tecnicismos.' },
  { id: 'plan', emoji: '🗓️', title: 'Tu plan de estudio', desc: 'Pide a la IA un plan de 4 semanas para aprender a crear apps con IA desde cero.' },
  { id: 'pulso', emoji: '📰', title: 'El resumidor de Pulso', desc: 'Escribe el prompt que usará Pulso para resumir cada noticia. ¡Lo usaremos de verdad en la fase 2!' },
  { id: 'libre', emoji: '✨', title: 'Prompt libre', desc: 'Pega cualquier prompt que uses en tu día a día y descubre cómo mejorarlo.' },
];

/* ---------- LOGROS ---------- */
const ACHIEVEMENTS = [
  { id: 'briefing', emoji: '☀️', title: 'Madrugador', desc: 'Completa un briefing' },
  { id: 'primera-leccion', emoji: '🎓', title: 'Primer paso', desc: 'Completa una lección' },
  { id: 'lector-5', emoji: '📰', title: 'Bien informado', desc: 'Lee 5 noticias' },
  { id: 'quiz-perfecto', emoji: '🎯', title: 'Pleno', desc: 'Quiz del día sin fallos' },
  { id: 'prompt-80', emoji: '✍️', title: 'Prompt engineer', desc: 'Saca 80+ en el laboratorio' },
  { id: 'conceptos-10', emoji: '🧩', title: 'Coleccionista', desc: 'Domina 10 conceptos' },
  { id: 'racha-3', emoji: '🔥', title: 'En llamas', desc: 'Racha de 3 días' },
  { id: 'unidad', emoji: '🏆', title: 'Unidad completa', desc: 'Termina una unidad' },
  { id: 'racha-7', emoji: '⚡', title: 'Imparable', desc: 'Racha de 7 días' },
];
