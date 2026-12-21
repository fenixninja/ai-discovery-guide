/* ==========================================================================
   geo.fenix.ninja — Guiones de Audio Briefing (eleven_v4 + Audio Tags)
   Tour guiado continuo de 5 pasos hasta la instalación de ai-discovery-mcp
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
      title: 'Fundamentos de descubrimiento generativo y el paquete base',
      src: 'assets/audio/tab1-geo.mp3?v=20261221e',
      timestampsSrc: 'assets/audio/tab1-geo.json?v=20261221e',
      nextTab: 'caso',
      nextLabel: 'Siguiente: 2. Caso Fenix →',
      script:
        '[warmly] Bienvenido a este recorrido en cinco pasos para lograr que tanto los buscadores clásicos como las inteligencias artificiales comprendan tu negocio sin alucinaciones. [confident] Al final del camino tendrás instalado en tu propio editor de código el servidor eme ce pe de ai discovery, listo para auditar y generar todos los archivos por ti. [curious] Empecemos por la diferencia clave: los buscadores tradicionales ejecutan scripts en diferido, pero casi ningún agente de conversación lo hace. Si tu página llega vacía en el primer byte, o si tiene demasiado ruido visual, los modelos pierden el contexto. [confident] Por eso reunimos seis artefactos esenciales: permisos claros para rastreadores, un índice ejecutivo y un dosier técnico en texto limpio, el manifiesto de agente en la carpeta punto well known, la configuración para publicar carpetas ocultas y un grafo semántico que unifica tu identidad. [softly] Explora el diagrama de cuatro capas y el inspector aquí abajo; en el siguiente paso veremos qué se rompe en producción real y cómo resolverlo.'
    },
    caso: {
      id: 'tab-caso',
      tabId: 'caso',
      step: 2,
      totalSteps: 5,
      eyebrow: 'Audio Briefing · Paso 2 de 5',
      title: 'Caso real en producción: subdominios, Jekyll y Cloudflare',
      src: 'assets/audio/tab2-caso.mp3?v=20261221e',
      timestampsSrc: 'assets/audio/tab2-caso.json?v=20261221e',
      nextTab: 'industria',
      nextLabel: 'Siguiente: 3. Industria →',
      script:
        '[confident] En el segundo paso aterrizamos en un caso real de producción sobre GitHub Pages y Cloudflare. [warmly] El primer movimiento fue consolidar todas las herramientas en subdominios de primer nivel, usando repositorios puente con etiqueta canónica para transferir autoridad sin dejar enlaces rotos ni contenido duplicado. [dramatic] Pero al desplegar aparecieron dos bloqueos silenciosos muy comunes. Primero, Jekyll ignora por defecto cualquier carpeta que empieza por punto, devolviendo un error cuatrocientos cuatro en el manifiesto de agente hasta incluirla de forma explícita y excluir la documentación de ejemplo. [serious] Segundo, en la capa de borde, Cloudflare estaba sobrescribiendo el archivo de permisos desde su control automático y bloqueando con un error cuatrocientos tres a agentes en vivo como ChatGPT User y Claude User. [softly] Prueba aquí abajo los cinco escenarios de diagnóstico para ver el fallo y el parche exacto, y acompáñame al paso tres para elegir la política adecuada según tu sector.'
    },
    industria: {
      id: 'tab-industria',
      tabId: 'industria',
      step: 3,
      totalSteps: 5,
      eyebrow: 'Audio Briefing · Paso 3 de 5',
      title: 'Estrategias del sector y matriz oficial de catorce bots',
      src: 'assets/audio/tab3-industria.mp3?v=20261221e',
      timestampsSrc: 'assets/audio/tab3-industria.json?v=20261221e',
      nextTab: 'playbooks',
      nextLabel: 'Siguiente: 4. Playbooks →',
      script:
        '[curious] Llegamos al paso tres: ¿debes abrir todo por completo o bloquear ciertos rastreadores? La respuesta depende de tu modelo de negocio. [confident] En la industria conviven cuatro estrategias claras: desde el cierre total de medios con muro de pago, hasta la apertura estructurada para productos técnicos y documentaciones, pasando por un enfoque dual muy extendido en comercio electrónico y software empresarial. [warmly] La clave del enfoque dual está en la matriz de catorce agentes que tienes justo debajo. No es lo mismo un rastreador de entrenamiento continuo que un buscador de respuestas o un agente bajo demanda como ChatGPT User o Claude User, que visita tu página en directo cuando un cliente te menciona en su conversación. [softly] Filtra la tabla por categoría para definir tu regla sin perder citas por accidente, y pasemos al paso cuatro para llevar esta política a tu servidor.'
    },
    playbooks: {
      id: 'tab-playbooks',
      tabId: 'playbooks',
      step: 4,
      totalSteps: 5,
      eyebrow: 'Audio Briefing · Paso 4 de 5',
      title: 'Configuración lista para ocho plataformas y capa de borde',
      src: 'assets/audio/tab4-playbooks.mp3?v=20261221e',
      timestampsSrc: 'assets/audio/tab4-playbooks.json?v=20261221e',
      nextTab: 'auditoria',
      nextLabel: 'Siguiente: 5. Auditoría →',
      script:
        '[confident] En el paso cuatro pasamos de la estrategia a la configuración exacta en producción. [warmly] Hemos reunido ocho configuraciones técnicas listas para copiar según tu plataforma: Vercel, Netlify, CloudFront de Amazon, GitHub Pages, Nginx, Caddy, WordPress y Shopify, además del ajuste maestro en Cloudflare. [serious] Cada entorno tiene trampas distintas: desde cabeceras de tipo de contenido y acceso abierto entre orígenes para que cualquier agente lea tu manifiesto, hasta exclusiones de caché o filtros en WordPress para no chocar con tus complementos actuales. [confident] Recuerda purgar siempre la caché de borde tras cada despliegue y validar las respuestas desde terminal. [warmly] Con esto ya tienes todo listo para el quinto y último paso: la auditoría de dieciséis comprobaciones y la instalación en un minuto de nuestro servidor eme ce pe en tu editor.'
    },
    auditoria: {
      id: 'tab-auditoria',
      tabId: 'auditoria',
      step: 5,
      totalSteps: 5,
      eyebrow: 'Audio Briefing · Paso 5 de 5',
      title: 'Auditoría final e instalación del servidor MCP',
      src: 'assets/audio/tab5-auditoria.mp3?v=20261221e',
      timestampsSrc: 'assets/audio/tab5-auditoria.json?v=20261221e',
      nextTab: null,
      actionTarget: '#mcp-server-card',
      nextLabel: 'Ir a instalar ai-discovery-mcp ↓',
      script:
        '[confident] Hemos llegado al paso cinco, el cierre práctico del recorrido. [warmly] Arriba tienes la lista de dieciséis comprobaciones persistentes para validar tu despliegue, exportar el informe en Markdown y lanzar las pruebas rápidas desde terminal. [confident] Y justo debajo te espera el objetivo final: la tarjeta para instalar el servidor eme ce pe de ai discovery en tu propio entorno de trabajo. [warmly] Solo tienes que elegir tu editor entre Antigravity, Cursor, Visual Studio Code, Claude Desktop, Claude Code, Windsurf o Codex, copiar el bloque de configuración o pegar directamente uno de los dos mensajes listos para tu chat de inteligencia artificial. [confident] Desde ese instante podrás auditar dominios en vivo buscando bloqueos de Cloudflare, analizar tu repositorio en local con cero bytes saliendo de tu equipo y generar el paquete completo automáticamente. [softly] Cuando termine este audio te llevaré directo a la tarjeta de instalación para que lo dejes funcionando ahora mismo.'
    }
  }
};
