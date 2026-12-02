/* Fuentes de noticias (RSS/Atom). Todas públicas y gratuitas.
   type: 'oficial' = blog de la empresa · 'medio' = prensa · 'comunidad' = foros/agregadores
   filter: true = la fuente habla de muchas cosas y solo nos quedamos con lo de IA. */
export const SOURCES = [
  // Blogs oficiales
  { id: 'openai', name: 'OpenAI', type: 'oficial', url: 'https://openai.com/news/rss.xml' },
  { id: 'deepmind', name: 'Google DeepMind', type: 'oficial', url: 'https://deepmind.google/blog/rss.xml' },
  { id: 'google-ai', name: 'Google AI', type: 'oficial', url: 'https://blog.google/technology/ai/rss/' },
  { id: 'nvidia', name: 'Nvidia', type: 'oficial', url: 'https://blogs.nvidia.com/feed/', filter: true },
  { id: 'huggingface', name: 'Hugging Face', type: 'oficial', url: 'https://huggingface.co/blog/feed.xml' },
  { id: 'microsoft-ai', name: 'Microsoft AI', type: 'oficial', url: 'https://blogs.microsoft.com/ai/feed/' },

  // Medios
  { id: 'techcrunch', name: 'TechCrunch', type: 'medio', url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
  { id: 'theverge', name: 'The Verge', type: 'medio', url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml' },
  { id: 'arstechnica', name: 'Ars Technica', type: 'medio', url: 'https://feeds.arstechnica.com/arstechnica/technology-lab', filter: true },
  { id: 'mittr', name: 'MIT Technology Review', type: 'medio', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed' },
  { id: 'venturebeat', name: 'VentureBeat', type: 'medio', url: 'https://venturebeat.com/category/ai/feed/' },
  { id: 'xataka', name: 'Xataka', type: 'medio', url: 'https://www.xataka.com/feedburner.xml', filter: true },

  // Comunidad
  { id: 'hackernews', name: 'Hacker News', type: 'comunidad', url: 'https://hnrss.org/frontpage?points=150' , filter: true },
];

/* Palabras para decidir si una noticia de una fuente "generalista" va de IA. */
export const AI_KEYWORDS = [
  'ia', 'ai', 'artificial intelligence', 'inteligencia artificial', 'llm', 'gpt', 'claude', 'gemini', 'llama',
  'openai', 'anthropic', 'deepmind', 'mistral', 'chatgpt', 'copilot', 'machine learning', 'aprendizaje automático',
  'neural', 'neuronal', 'model', 'modelo', 'agent', 'agente', 'gpu', 'nvidia', 'chip', 'inference', 'inferencia',
  'transformer', 'diffusion', 'robot', 'deep learning', 'datacenter', 'data center', 'centro de datos',
];
