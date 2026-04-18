/* ═══════════════════════════════════════════════════════════════
   NeuroVerse — Interactive JavaScript
   All interactivity: particle canvas, typing, scroll reveals,
   flip cards, AI simulator, counters, mobile menu, smooth scroll
   ═══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────────────────────────
     1. PARTICLE NEURAL NETWORK CANVAS
     Nodes that connect when close to each other, reacting to mouse
  ───────────────────────────────────────────────────────────── */
  const canvas = document.getElementById('neural-canvas');
  const ctx = canvas.getContext('2d');
  let mouse = { x: null, y: null, radius: 150 };
  let particles = [];
  const PARTICLE_COUNT = 90;
  const CONNECTION_DIST = 140;
  const MOUSE_ATTRACTION = 0.02;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2.5 + 1;
      this.speedX = (Math.random() - 0.5) * 0.8;
      this.speedY = (Math.random() - 0.5) * 0.8;
      this.baseAlpha = Math.random() * 0.5 + 0.3;
    }

    update() {
      // Move
      this.x += this.speedX;
      this.y += this.speedY;

      // Mouse attraction
      if (mouse.x !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          this.x += dx * MOUSE_ATTRACTION;
          this.y += dy * MOUSE_ATTRACTION;
        }
      }

      // Wrap around screen edges
      if (this.x < 0) this.x = canvas.width;
      if (this.x > canvas.width) this.x = 0;
      if (this.y < 0) this.y = canvas.height;
      if (this.y > canvas.height) this.y = 0;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(124, 58, 237, ${this.baseAlpha})`;
      ctx.fill();

      // Glow effect
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(124, 58, 237, ${this.baseAlpha * 0.15})`;
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    const count = window.innerWidth < 768 ? 40 : PARTICLE_COUNT;
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DIST) {
          const alpha = (1 - dist / CONNECTION_DIST) * 0.25;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(6, 214, 160, ${alpha})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
  }

  function animateCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    drawConnections();
    requestAnimationFrame(animateCanvas);
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
  });

  canvas.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  resizeCanvas();
  initParticles();
  animateCanvas();


  /* ─────────────────────────────────────────────────────────────
     2. TYPING EFFECT — Typewriter for hero headline
  ───────────────────────────────────────────────────────────── */
  const typedEl = document.getElementById('typed-text');
  const phrases = [
    'El futuro es inteligente.',
    'La IA transforma el mundo.',
    'Aprende. Crea. Innova.',
    'Bienvenido a NeuroVerse.'
  ];
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const TYPE_SPEED = 70;
  const DELETE_SPEED = 40;
  const PAUSE_END = 2000;
  const PAUSE_START = 500;

  function typeEffect() {
    const currentPhrase = phrases[phraseIndex];

    if (!isDeleting) {
      typedEl.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
      if (charIndex === currentPhrase.length) {
        isDeleting = true;
        setTimeout(typeEffect, PAUSE_END);
        return;
      }
      setTimeout(typeEffect, TYPE_SPEED);
    } else {
      typedEl.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(typeEffect, PAUSE_START);
        return;
      }
      setTimeout(typeEffect, DELETE_SPEED);
    }
  }

  setTimeout(typeEffect, 1000);


  /* ─────────────────────────────────────────────────────────────
     3. SCROLL REVEAL — Intersection Observer for .reveal elements
  ───────────────────────────────────────────────────────────── */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


  /* ─────────────────────────────────────────────────────────────
     4. FLIP CARDS — Toggle flipped class on click (mobile)
  ───────────────────────────────────────────────────────────── */
  document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', () => {
      // On touch devices, toggle the flipped class
      if (window.matchMedia('(hover: none)').matches) {
        card.classList.toggle('flipped');
      }
    });
  });


  /* ─────────────────────────────────────────────────────────────
     5. AI TEXT SIMULATOR — Fake streaming AI responses
  ───────────────────────────────────────────────────────────── */
  const demoForm = document.getElementById('demo-form');
  const demoInput = document.getElementById('demo-input');
  const demoOutput = document.getElementById('demo-output');
  let isAiTyping = false;

  // ── Knowledge base: topics with keyword arrays and responses ──
  const knowledgeBase = [
    // === Core AI topics ===
    {
      keywords: ['red neuronal', 'neuronal', 'neural', 'neuronas artificiales'],
      response: 'Una red neuronal artificial es un modelo computacional inspirado en el cerebro humano. Está compuesta por capas de «neuronas» (nodos) que procesan información. Cada conexión tiene un peso que se ajusta durante el entrenamiento. Las redes profundas (Deep Learning) tienen muchas capas ocultas y son la base de avances como el reconocimiento de voz, visión y generación de texto.'
    },
    {
      keywords: ['machine learning', 'aprendizaje automático', 'aprendizaje automatico', 'aprendizaje de máquinas'],
      response: 'El aprendizaje automático (Machine Learning) es una rama de la IA donde los algoritmos aprenden patrones a partir de datos, sin ser programados explícitamente. Existen tres tipos principales: supervisado (con etiquetas), no supervisado (descubre estructura) y por refuerzo (aprende por recompensas). Es la tecnología detrás de recomendaciones de Netflix, filtros de spam y diagnósticos médicos.'
    },
    {
      keywords: ['nlp', 'lenguaje natural', 'procesamiento de lenguaje'],
      response: 'El Procesamiento de Lenguaje Natural (NLP) permite a las máquinas entender, interpretar y generar lenguaje humano. Utiliza técnicas como tokenización, embeddings y modelos Transformer. Aplicaciones: chatbots, traducción automática, análisis de sentimiento y generación de texto. GPT y BERT son modelos emblemáticos de esta área.'
    },
    {
      keywords: ['futuro de la ia', 'futuro de la inteligencia', 'futuro ia'],
      response: 'El futuro de la IA apunta hacia agentes autónomos capaces de razonar, planificar y actuar en el mundo real. Veremos IA multimodal (texto, imagen, audio), modelos más eficientes y personalizados, y una integración profunda en medicina, educación, ciencia y creatividad. El desafío será garantizar que esta tecnología sea ética, segura y accesible para todos.'
    },
    {
      keywords: ['deep learning', 'aprendizaje profundo'],
      response: 'El aprendizaje profundo (Deep Learning) utiliza redes neuronales con muchas capas ocultas para aprender representaciones cada vez más abstractas de los datos. Es responsable de los avances más impactantes en IA: reconocimiento facial, conducción autónoma, generación de imágenes y modelos de lenguaje como GPT. Su éxito se debe al aumento masivo de datos y capacidad computacional (GPUs).'
    },
    {
      keywords: ['chatgpt', 'gpt', 'openai', 'chat gpt'],
      response: 'ChatGPT es un modelo de lenguaje desarrollado por OpenAI basado en la arquitectura Transformer. Fue entrenado con grandes cantidades de texto para predecir la siguiente palabra en una secuencia. Su capacidad para mantener conversaciones coherentes, escribir código, resumir textos y crear contenido lo convirtió en la aplicación de IA más popular de la historia, alcanzando 100 millones de usuarios en solo 2 meses.'
    },
    {
      keywords: ['transformer', 'transformers', 'attention', 'atención'],
      response: 'Los Transformers son la arquitectura de IA más influyente de la última década. Introducidos en 2017 con el paper «Attention is All You Need», revolucionaron el procesamiento de texto al permitir que el modelo atienda a todas las partes de la entrada simultáneamente. Son la base de GPT, BERT, LLaMA y prácticamente todos los modelos de lenguaje modernos.'
    },
    {
      keywords: ['ética', 'etica', 'sesgo', 'bias', 'riesgo', 'peligro'],
      response: 'La ética en IA es un tema crucial. Los principales desafíos incluyen: sesgos algorítmicos (modelos que discriminan por género o raza), privacidad de datos, deepfakes, desplazamiento laboral y la concentración de poder en pocas empresas. Organizaciones como la UNESCO y la UE están creando marcos regulatorios para garantizar que la IA sea justa, transparente y beneficiosa para todos.'
    },
    {
      keywords: ['visión', 'vision', 'computer vision', 'imagen', 'imágenes', 'imagenes', 'reconocimiento facial'],
      response: 'La Visión por Computadora permite a las máquinas «ver» e interpretar imágenes y video. Usa redes convolucionales (CNN) y Transformers de visión (ViT) para tareas como detección de objetos, reconocimiento facial, diagnóstico médico por imágenes y conducción autónoma. Modelos como YOLO pueden detectar objetos en tiempo real con más del 95% de precisión.'
    },
    {
      keywords: ['generativa', 'dall-e', 'dalle', 'midjourney', 'stable diffusion', 'generar imagen'],
      response: 'La IA generativa crea contenido nuevo: imágenes, texto, música, video y código. Modelos como DALL·E, Midjourney y Stable Diffusion generan imágenes a partir de texto. Funcionan mediante modelos de difusión que aprenden a eliminar ruido paso a paso. Esta tecnología está transformando el diseño, la publicidad, el entretenimiento y la educación.'
    },
    {
      keywords: ['robótica', 'robotica', 'robot', 'robots', 'boston dynamics'],
      response: 'La robótica con IA combina hardware y software para crear máquinas inteligentes. Boston Dynamics desarrolla robots como Atlas (humanoide) y Spot (cuadrúpedo) que navegan terreno complejo. En manufactura, robots con IA realizan ensamblaje adaptativo. En medicina, el sistema Da Vinci asiste en cirugías con precisión milimétrica. El aprendizaje por refuerzo es clave para enseñar a los robots nuevas tareas.'
    },

    // === AI applied to real-world domains ===
    {
      keywords: ['fútbol', 'futbol', 'soccer', 'deporte', 'deportes', 'liga', 'gol', 'partido', 'equipo', 'mundial', 'champions'],
      response: 'La IA está revolucionando el deporte. En fútbol, sistemas como el VAR usan visión por computadora para decisiones arbitrales. Equipos como el Liverpool y el Manchester City usan modelos de machine learning para analizar tácticas rivales, prevenir lesiones y optimizar fichajes. La empresa StatsBomb usa IA para generar «expected goals» (xG). Incluso los videojuegos como FIFA/EA FC usan redes neuronales para que los jugadores virtuales se muevan de forma realista.'
    },
    {
      keywords: ['música', 'musica', 'canción', 'cancion', 'canciones', 'artista', 'cantante', 'spotify', 'suno'],
      response: 'La IA está transformando la música de múltiples formas. Spotify usa algoritmos de recomendación basados en redes neuronales para crear playlists personalizadas. Herramientas como Suno y Udio generan canciones completas a partir de texto. AIVA compone música orquestal para películas. También se usa IA para masterización automática (LANDR), separación de pistas y análisis de tendencias musicales. El debate sobre derechos de autor en música generada por IA es uno de los más activos actualmente.'
    },
    {
      keywords: ['medicina', 'salud', 'médico', 'medico', 'doctor', 'hospital', 'enfermedad', 'diagnóstico', 'diagnostico', 'cáncer', 'cancer'],
      response: 'La IA está salvando vidas en medicina. DeepMind creó AlphaFold, que predijo la estructura 3D de casi todas las proteínas conocidas. En radiología, modelos de deep learning detectan cáncer de mama con mayor precisión que radiólogos humanos. La IA ayuda a descubrir nuevos fármacos un 80% más rápido, predice brotes epidemiológicos y personaliza tratamientos según el perfil genético del paciente.'
    },
    {
      keywords: ['videojuego', 'videojuegos', 'gaming', 'juego', 'juegos', 'gamer'],
      response: 'La IA es fundamental en los videojuegos modernos. Los NPCs (personajes no jugables) usan árboles de comportamiento y redes neuronales para actuar de forma inteligente. La generación procedural con IA crea mundos infinitos (como en No Man\'s Sky). NVIDIA usa IA para mejorar gráficos en tiempo real con DLSS. DeepMind entrenó agentes que dominan StarCraft II, y OpenAI creó bots que vencieron a profesionales en Dota 2.'
    },
    {
      keywords: ['educación', 'educacion', 'estudiar', 'escuela', 'universidad', 'profesor', 'alumno', 'enseñar', 'enseñanza'],
      response: 'La IA está personalizando la educación como nunca antes. Plataformas como Khan Academy usan tutores de IA que se adaptan al ritmo de cada estudiante. Los sistemas de evaluación automática califican ensayos con NLP. La IA genera material didáctico, resume textos y crea evaluaciones personalizadas. El desafío es integrarla sin reemplazar la conexión humana entre profesor y alumno.'
    },
    {
      keywords: ['arte', 'pintura', 'dibujo', 'diseño', 'creatividad', 'artístico', 'artistico'],
      response: 'La IA generativa está redefiniendo el arte. Herramientas como Midjourney, DALL·E y Stable Diffusion crean imágenes impresionantes a partir de descripciones de texto. En 2022, una obra generada por IA ganó un premio en la Feria Estatal de Colorado, generando debate. Los artistas usan IA como co-creador, no como reemplazo: bocetos automáticos, variaciones de estilo y exploración creativa acelerada.'
    },
    {
      keywords: ['auto', 'autos', 'coche', 'coches', 'conducción autónoma', 'conduccion autonoma', 'tesla', 'waymo', 'vehículo'],
      response: 'Los vehículos autónomos usan múltiples sistemas de IA trabajando juntos: visión por computadora para detectar peatones y señales, LiDAR para mapear el entorno en 3D, y modelos de deep learning para tomar decisiones de conducción. Tesla usa un enfoque basado solo en cámaras, mientras que Waymo combina cámaras con LiDAR. Se estima que los autos autónomos podrían reducir los accidentes de tráfico en un 90%.'
    },
    {
      keywords: ['clima', 'tiempo', 'meteorología', 'meteorologia', 'medio ambiente', 'cambio climático', 'cambio climatico', 'calentamiento'],
      response: 'La IA es una herramienta clave contra el cambio climático. DeepMind redujo el consumo energético de los centros de datos de Google en un 40% con IA. Los modelos de pronóstico meteorológico con deep learning (como GraphCast de Google) son más precisos que los métodos tradicionales. La IA también optimiza redes eléctricas, monitorea deforestación con satélites y diseña materiales sostenibles.'
    },
    {
      keywords: ['programación', 'programacion', 'código', 'codigo', 'programar', 'desarrollar', 'software', 'copilot', 'github'],
      response: 'La IA está transformando la programación. GitHub Copilot, basado en modelos de OpenAI, genera código a partir de comentarios en lenguaje natural. Los desarrolladores reportan un aumento del 55% en productividad. Herramientas como Cursor y Windsurf integran IA para debugging, refactorización y generación de tests. Sin embargo, el código generado aún necesita revisión humana para garantizar seguridad y calidad.'
    },
    {
      keywords: ['película', 'pelicula', 'cine', 'películas', 'peliculas', 'netflix', 'series', 'hollywood'],
      response: 'La IA está presente en todo el ciclo del cine y el streaming. Netflix usa algoritmos de recomendación que ahorran $1 billón al año en retención de usuarios. En producción, la IA genera efectos visuales (como el rejuvenecimiento facial), compone bandas sonoras y hasta escribe guiones preliminares. Los deepfakes plantean dilemas éticos, pero también permiten doblar actores a cualquier idioma de forma realista.'
    },
    {
      keywords: ['cocina', 'comida', 'receta', 'recetas', 'chef', 'cocinar', 'alimento', 'alimentación'],
      response: 'La IA está innovando en el mundo culinario. Sistemas como Chef Watson de IBM combinan ingredientes inusuales para crear recetas originales basadas en perfiles de sabor. En la industria alimentaria, la IA optimiza cadenas de suministro, predice demanda y reduce el desperdicio de alimentos. Robots con IA ya preparan hamburguesas y pizzas en restaurantes automatizados, y apps como Whisk planifican menús personalizados según tus preferencias nutricionales.'
    },
    {
      keywords: ['espacio', 'nasa', 'astronomía', 'astronomia', 'planetas', 'estrella', 'galaxia', 'universo', 'marte'],
      response: 'La IA es esencial en la exploración espacial. La NASA usa machine learning para descubrir exoplanetas en datos del telescopio Kepler, encontrando patrones que los humanos no detectarían. Los rovers en Marte usan IA para navegar de forma autónoma. SpaceX utiliza redes neuronales para aterrizar cohetes con precisión milimétrica. Y el James Webb Space Telescope procesa sus imágenes con algoritmos de deep learning.'
    },
    {
      keywords: ['hola', 'saludos', 'hey', 'buenas', 'buenos días', 'buenos dias', 'qué tal', 'que tal', 'cómo estás', 'como estas'],
      response: '¡Hola! Soy NeuroVerse AI, un simulador de inteligencia artificial. Puedo explicarte conceptos sobre IA, machine learning, redes neuronales, y cómo la IA se aplica en campos como la medicina, el deporte, la música y más. ¡Pregúntame sobre cualquier tema y te contaré cómo se relaciona con la inteligencia artificial!'
    },
    {
      keywords: ['quién eres', 'quien eres', 'qué eres', 'que eres', 'tu nombre', 'cómo te llamas', 'como te llamas'],
      response: 'Soy NeuroVerse AI, un simulador de conversación diseñado para demostrar cómo funciona una interfaz de inteligencia artificial. Aunque no soy un modelo de lenguaje real como GPT-4, tengo una base de conocimiento sobre IA y puedo explicarte cómo la inteligencia artificial se aplica en muchos campos. ¡Hazme una pregunta!'
    }
  ];

  // ── Contextual fallback: detect topic and relate it to AI ──
  const topicPatterns = [
    { pattern: /\b(fútbol|futbol|soccer|balon|balón|gol|portero|delantero|defensa)\b/i, topic: 'el deporte' },
    { pattern: /\b(basket|básquet|basquet|baloncesto|nba)\b/i, topic: 'el baloncesto' },
    { pattern: /\b(béisbol|beisbol|baseball)\b/i, topic: 'el béisbol' },
    { pattern: /\b(tenis|tennis|raqueta)\b/i, topic: 'el tenis' },
    { pattern: /\b(natación|natacion|nadar|piscina)\b/i, topic: 'la natación' },
    { pattern: /\b(cocina|comida|receta|chef|cocinar|pizza|hamburguesa|pasta)\b/i, topic: 'la gastronomía' },
    { pattern: /\b(moda|ropa|vestido|zapato|diseñador)\b/i, topic: 'la moda' },
    { pattern: /\b(viaje|viajar|turismo|vacaciones|playa|hotel)\b/i, topic: 'el turismo' },
    { pattern: /\b(historia|guerra|antiguo|civilización|civilizacion|imperio)\b/i, topic: 'la historia' },
    { pattern: /\b(política|politica|gobierno|presidente|elección|eleccion|democracia)\b/i, topic: 'la política' },
    { pattern: /\b(economía|economia|dinero|finanzas|inversión|inversion|bolsa|mercado)\b/i, topic: 'las finanzas' },
    { pattern: /\b(matemáticas|matematicas|álgebra|algebra|cálculo|calculo|geometría|geometria)\b/i, topic: 'las matemáticas' },
    { pattern: /\b(física|fisica|newton|einstein|cuántica|cuantica|relatividad)\b/i, topic: 'la física' },
    { pattern: /\b(química|quimica|molécula|molecula|átomo|atomo|elemento)\b/i, topic: 'la química' },
    { pattern: /\b(biología|biologia|célula|celula|adn|genética|genetica|evolución|evolucion)\b/i, topic: 'la biología' },
    { pattern: /\b(animal|animales|perro|gato|mascota|fauna|naturaleza)\b/i, topic: 'la naturaleza y los animales' },
    { pattern: /\b(libro|libros|leer|lectura|novela|escritor|literatura)\b/i, topic: 'la literatura' },
    { pattern: /\b(fotografía|fotografia|foto|fotos|cámara|camara)\b/i, topic: 'la fotografía' },
    { pattern: /\b(arquitectura|edificio|construcción|construccion|casa|diseño arquitect)\b/i, topic: 'la arquitectura' },
    { pattern: /\b(psicología|psicologia|mente|mental|emociones|terapia)\b/i, topic: 'la psicología' },
    { pattern: /\b(idioma|idiomas|inglés|ingles|francés|frances|traducir|traducción|traduccion|lengua)\b/i, topic: 'los idiomas' },
  ];

  const contextualFallbacks = [
    (topic) => `¡Interesante pregunta! Aunque soy una IA especializada en tecnología, te cuento que la inteligencia artificial tiene un impacto creciente en ${topic}. Se usan algoritmos de machine learning para analizar datos, predecir tendencias y optimizar procesos. Por ejemplo, modelos de deep learning ayudan a encontrar patrones que los humanos no detectarían. ¿Te gustaría saber más sobre cómo la IA se aplica en algún campo específico?`,
    (topic) => `Gran tema. La IA se está integrando cada vez más en ${topic}. Desde modelos predictivos que analizan grandes volúmenes de datos hasta sistemas de recomendación personalizados, la inteligencia artificial está transformando cómo entendemos y nos relacionamos con ${topic}. Si quieres, puedo explicarte conceptos como redes neuronales, machine learning o visión por computadora.`,
    (topic) => `Me preguntas sobre ${topic} — un área donde la IA ya está dejando huella. Los algoritmos de aprendizaje automático ayudan a procesar datos masivos, generar insights y automatizar tareas repetitivas relacionadas con ${topic}. La clave está en los datos: cuantos más datos de calidad, mejor puede aprender un modelo. ¿Quieres que profundice en algún aspecto de la IA?`
  ];

  function getAiResponse(prompt) {
    const lower = prompt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const lowerOriginal = prompt.toLowerCase();

    // Search exact match in knowledge base
    for (const entry of knowledgeBase) {
      for (const kw of entry.keywords) {
        const kwNorm = kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (lowerOriginal.includes(kw) || lower.includes(kwNorm)) {
          return entry.response;
        }
      }
    }

    // Try contextual fallback by detecting the topic
    for (const tp of topicPatterns) {
      if (tp.pattern.test(lowerOriginal) || tp.pattern.test(lower)) {
        const randomFallback = contextualFallbacks[Math.floor(Math.random() * contextualFallbacks.length)];
        return randomFallback(tp.topic);
      }
    }

    // Ultimate fallback: acknowledge the question honestly
    return `Esa es una pregunta interesante. Como simulador de IA, mi base de conocimiento se centra en inteligencia artificial y sus aplicaciones. Lo que puedo decirte es que la IA está impactando prácticamente todos los campos del conocimiento humano: analiza datos, hace predicciones, genera contenido y automatiza tareas. ¡Prueba preguntándome sobre redes neuronales, machine learning, visión por computadora, o cómo la IA se aplica en deportes, música, medicina o videojuegos!`;
  }

  function addOutputLine(text, className) {
    const div = document.createElement('div');
    div.className = `output-line ${className}`;
    div.innerHTML = text;
    demoOutput.appendChild(div);
    demoOutput.scrollTop = demoOutput.scrollHeight;
    return div;
  }

  async function streamAiResponse(response) {
    isAiTyping = true;
    const line = addOutputLine(`<span class="prompt-prefix">ia &gt;</span> <span class="ai-response-text"></span><span class="ai-cursor"></span>`, 'ai-line');
    const textSpan = line.querySelector('.ai-response-text');
    const cursor = line.querySelector('.ai-cursor');

    for (let i = 0; i < response.length; i++) {
      textSpan.textContent += response[i];
      demoOutput.scrollTop = demoOutput.scrollHeight;
      await new Promise(r => setTimeout(r, 18 + Math.random() * 22));
    }

    cursor.remove();
    isAiTyping = false;
  }

  demoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = demoInput.value.trim();
    if (!prompt || isAiTyping) return;

    addOutputLine(`<span class="prompt-prefix">tú &gt;</span> ${escapeHtml(prompt)}`, 'user-line');
    demoInput.value = '';

    // Fake "thinking" delay
    await new Promise(r => setTimeout(r, 600));
    const response = getAiResponse(prompt);
    await streamAiResponse(response);
  });

  // Suggestion chips
  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      if (isAiTyping) return;
      demoInput.value = chip.dataset.prompt;
      demoForm.dispatchEvent(new Event('submit'));
    });
  });

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }


  /* ─────────────────────────────────────────────────────────────
     6. ANIMATED COUNTERS — Count up when visible
  ───────────────────────────────────────────────────────────── */
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll('.stat-number').forEach(el => counterObserver.observe(el));

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }


  /* ─────────────────────────────────────────────────────────────
     7. MOBILE HAMBURGER MENU
  ───────────────────────────────────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const overlay = document.getElementById('mobile-overlay');

  function toggleMenu() {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
    overlay.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  }

  hamburger.addEventListener('click', toggleMenu);
  overlay.addEventListener('click', toggleMenu);

  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks.classList.contains('open')) toggleMenu();
    });
  });


  /* ─────────────────────────────────────────────────────────────
     8. NAVBAR SCROLL EFFECT
  ───────────────────────────────────────────────────────────── */
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });


  /* ─────────────────────────────────────────────────────────────
     9. SMOOTH SCROLL with offset for fixed navbar
  ───────────────────────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = anchor.getAttribute('href');
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      const navHeight = navbar.offsetHeight;
      const targetPos = targetEl.getBoundingClientRect().top + window.scrollY - navHeight - 10;

      window.scrollTo({ top: targetPos, behavior: 'smooth' });
    });
  });


  /* ─────────────────────────────────────────────────────────────
     10. CONTACT FORM — Validation with micro-interactions
  ───────────────────────────────────────────────────────────── */
  const contactForm = document.getElementById('contact-form');
  const formSubmitBtn = document.getElementById('form-submit');

  // Live validation on blur
  contactForm.querySelectorAll('.form-input[required]').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.closest('.form-group').classList.contains('error')) {
        validateField(input);
      }
    });
  });

  function validateField(field) {
    const group = field.closest('.form-group');
    let isValid = true;

    if (field.type === 'email') {
      isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
    } else if (field.tagName === 'SELECT') {
      isValid = field.value !== '';
    } else {
      isValid = field.value.trim().length >= (field.minLength || 1);
    }

    group.classList.toggle('error', !isValid);
    group.classList.toggle('success', isValid && field.value.trim() !== '');
    return isValid;
  }

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate all required fields
    let allValid = true;
    contactForm.querySelectorAll('.form-input[required]').forEach(f => {
      if (!validateField(f)) allValid = false;
    });

    if (!allValid) return;

    // Simulate sending
    formSubmitBtn.classList.add('loading');
    formSubmitBtn.disabled = true;

    await new Promise(r => setTimeout(r, 1500));

    formSubmitBtn.classList.remove('loading');
    formSubmitBtn.classList.add('success');

    await new Promise(r => setTimeout(r, 2500));

    formSubmitBtn.classList.remove('success');
    formSubmitBtn.disabled = false;
    contactForm.reset();
    contactForm.querySelectorAll('.form-group').forEach(g => {
      g.classList.remove('success', 'error');
    });
  });

});
