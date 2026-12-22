/* ==========================================================================
   geo.fenix.ninja — Guiones de Audio Briefing (eleven_v4 + Audio Tags)
   Tour guiado continuo de 5 pasos — tono amigable, cercano y sin humo
   ========================================================================== */

window.GEO_AUDIO_DATA = {
  order: ['geo', 'caso', 'industria', 'playbooks', 'auditoria'],
  tabs: {
    geo: {
      id: 'tab-geo',
      tabId: 'geo',
      step: 1,
      totalSteps: 5,
      eyebrow: 'Audio Briefing · Paso 1 de 5',
      title: 'Que las máquinas te entiendan (sin vender humo)',
      src: 'assets/audio/tab1-geo.mp3?v=20261222b',
      timestampsSrc: 'assets/audio/tab1-geo.json?v=20261222b',
      nextTab: 'caso',
      nextLabel: 'Siguiente: 2. Caso Fenix →',
      script:
        '[warmly] ¡Ey, qué tal! Bienvenido a este recorrido exprés de cinco pasos para que tanto los buscadores de toda la vida como las inteligencias artificiales entiendan tu proyecto sin inventarse películas. [playful] La parte de magia la pone el unicornio; aquí venimos a hacer ingeniería de verdad. [curious] Quédate con dos ideas clave antes de tocar nada. Primero: casi ningún asistente de conversación ejecuta JavaScript, así que si tu página llega en blanco en el primer byte, para ellos literalmente no existes. Segundo: cuando haces una pregunta compleja, los modelos la trocean en varias subconsultas paralelas. [confident] Y te cuento la verdad sobre el famoso archivo de texto para modelos: no sirve para subir posiciones en Google, así que que nadie te cobre un dineral por eso. Su superpoder real es guiar a los agentes de programación y a tu servidor local. [softly] Curiosea la tabla de cuatro capas y las preguntas frecuentes aquí abajo; en el paso dos nos metemos en el barro con fallos reales de producción.'
    },
    caso: {
      id: 'tab-caso',
      tabId: 'caso',
      step: 2,
      totalSteps: 5,
      eyebrow: 'Audio Briefing · Paso 2 de 5',
      title: 'Crónica real: subdominios, Jekyll y Cloudflare',
      src: 'assets/audio/tab2-caso.mp3?v=20261222b',
      timestampsSrc: 'assets/audio/tab2-caso.json?v=20261222b',
      nextTab: 'industria',
      nextLabel: 'Siguiente: 3. Industria →',
      script:
        '[warmly] Paso dos, aquí es donde empiezan las risas y los sustos de producción. [confident] Lo primero fue ordenar la casa: llevar cada suite a su propio subdominio usando repositorios puente con etiqueta canónica para heredar autoridad sin duplicar nada. Todo parecía de película... hasta que desplegamos. [dramatic] ¡Sorpresa! Dos bloqueos silenciosos nos estaban haciendo la zancadilla. El primero: Jekyll ignora por defecto las carpetas que empiezan por punto, así que nuestro manifiesto de agente devolvía un precioso error cuatrocientos cuatro hasta que lo incluimos de forma explícita. [playful] Y el segundo fue un clásico de domingo por la tarde: Cloudflare nos estaba reescribiendo el archivo de permisos a escondidas y recibiendo a agentes en directo como ChatGPT User y Claude User con un elegante portazo cuatrocientos tres. [softly] Juega aquí abajo con los cinco escenarios para ver el fallo y la cura exacta, y nos vemos en el paso tres.'
    },
    industria: {
      id: 'tab-industria',
      tabId: 'industria',
      step: 3,
      totalSteps: 5,
      eyebrow: 'Audio Briefing · Paso 3 de 5',
      title: 'Estrategias y la lista de veinticinco rastreadores',
      src: 'assets/audio/tab3-industria.mp3?v=20261222b',
      timestampsSrc: 'assets/audio/tab3-industria.json?v=20261222b',
      nextTab: 'playbooks',
      nextLabel: 'Siguiente: 4. Playbooks →',
      script:
        '[curious] Llegamos al paso tres con la pregunta del millón: ¿abrimos la puerta a todo el mundo o ponemos portero de discoteca? [warmly] Depende de cómo ganes dinero. Si vives de un muro de pago, cierras; si vives de que te encuentren y te citen, abres. Y en medio tienes el truco favorito de muchas empresas: bloquear el entrenamiento continuo, pero dejar pasar a los buscadores en tiempo real y a los agentes que envía un usuario cuando pregunta por ti. [playful] Por cierto, ni se te ocurra esconder instrucciones invisibles para engañar a los modelos: en producción ya te pillan, te sacan los colores delante del usuario y hasta te ganas un susto legal. [confident] En nuestra lista actualizada ya contemplamos veinticinco rastreadores separados por función, desde los clásicos hasta los más nuevos de Meta y Amazon. [softly] Filtra la tabla, elige tu política sin miedo y salta conmigo al paso cuatro.'
    },
    playbooks: {
      id: 'tab-playbooks',
      tabId: 'playbooks',
      step: 4,
      totalSteps: 5,
      eyebrow: 'Audio Briefing · Paso 4 de 5',
      title: 'Recetas listas para ocho plataformas y el borde',
      src: 'assets/audio/tab4-playbooks.mp3?v=20261222b',
      timestampsSrc: 'assets/audio/tab4-playbooks.json?v=20261222b',
      nextTab: 'auditoria',
      nextLabel: 'Siguiente: 5. Auditoría →',
      script:
        '[confident] ¡Paso cuatro, modo manos en el teclado! [warmly] Aquí no hay filosofía: tienes ocho recetas listas para copiar y pegar según dónde vivan tus proyectos, ya sea Vercel, Netlify, CloudFront de Amazon, GitHub Pages, Nginx, Caddy, WordPress o Shopify, más el ajuste fino en Cloudflare. [playful] Cada plataforma tiene su pequeña manía: una se come las cabeceras de tipo de contenido, otra bloquea peticiones entre orígenes y otra choca con tus complementos de toda la vida. Aquí te ahorramos las tres horas de darle cabezazos al registro de errores. [confident] Consejo de oro de amigo: cada vez que despliegues, purga la caché de borde y comprueba la respuesta desde la terminal. [warmly] Cuando lo tengas listo, nos vemos en el quinto y último paso para auditarlo todo y montar nuestro servidor local en un minuto.'
    },
    auditoria: {
      id: 'tab-auditoria',
      tabId: 'auditoria',
      step: 5,
      totalSteps: 5,
      eyebrow: 'Audio Briefing · Paso 5 de 5',
      title: 'Auditoría, analítica y tu servidor local en un clic',
      src: 'assets/audio/tab5-auditoria.mp3?v=20261222b',
      timestampsSrc: 'assets/audio/tab5-auditoria.json?v=20261222b',
      nextTab: null,
      actionTarget: '#mcp-server-card',
      nextLabel: 'Ir a instalar ai-discovery-mcp ↓',
      script:
        '[warmly] ¡Bravo, llegamos al paso cinco, la recta final! [confident] Arriba tienes la lista de comprobaciones para revisar que nada se quedó suelto, las pruebas rápidas para terminal y un regalo extra muy práctico: la expresión regular lista para copiar en tu analítica web y pillar las visitas de Perplexity, Claude y compañía que el canal nativo todavía deja escaparse. [playful] Así dejas de pensar que el tráfico fantasma viene de marcianos. [warmly] Y justo debajo te espera la joya de la corona: la instalación en un minuto de nuestro servidor local de ai discovery. Elige tu editor favorito, copia el bloque o pega el mensaje listo en tu chat, y audita cualquier dominio o repositorio en local con cero bytes saliendo de tu máquina. [softly] Al terminar este audio te llevo directo a la tarjeta para que lo dejes funcionando ahora mismo. ¡A darle caña!'
    }
  }
};
