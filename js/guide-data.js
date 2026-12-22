/* ==========================================================================
   geo.fenix.ninja — Datos Estructurados de la Guía AI Discovery (SEO + AEO + GEO)
   ========================================================================== */

window.GUIDE_DATA = {
  flowNodes: {
    crawler: {
      title: '1. Crawler / Agente IA (Descubrimiento y Fetch bajo demanda)',
      badge: 'GPTBot · OAI-SearchBot · ChatGPT-User · Claude-User · PerplexityBot',
      detail:
        'Distingue dos tráficos: los crawlers asíncronos de indexación/entrenamiento (GPTBot, ClaudeBot, PerplexityBot) que leen /robots.txt antes de rastrear, y los agentes interactivos bajo demanda (ChatGPT-User, Claude-User, Perplexity-User) que recuperan páginas en vivo cuando un usuario pega una URL o pide citar fuentes. Casi ninguno ejecuta JavaScript pesado.'
    },
    edge: {
      title: '2. Capa Edge / CDN / WAF (Cloudflare, CloudFront, Vercel, Nginx)',
      badge: 'Bot Preference Sync · Super Bot Fight Mode · Cabeceras MIME & CORS',
      detail:
        'Es el punto donde suelen fallar las implementaciones reales. En Cloudflare, funciones automáticas como Managed robots.txt (Bot Preference Sync) o Block AI Bots pueden sobrescribir el robots.txt del origen o devolver 403/Challenge a ChatGPT-User y Claude-User sin que la petición llegue jamás a tu servidor.'
    },
    origin: {
      title: '3. Origen / Generador Estático (GitHub Pages, Jekyll, SSR/SSG)',
      badge: '_config.yml include: [".well-known"] · HTML semántico sin CSR ciego',
      detail:
        'En GitHub Pages con Jekyll (sin .nojekyll), los directorios que empiezan por punto como .well-known/ son ignorados por defecto (HTTP 404). Añadir include: [".well-known"] y exclude: ["README.md", "docs"] en _config.yml resuelve el 404 sin romper Liquid al documentar plantillas como robots.txt.liquid.'
    },
    artifacts: {
      title: '4. Artefactos del Pack SEO + AEO + GEO (Consumo determinista por máquina)',
      badge: 'robots.txt · llms.txt · llms-full.txt · .well-known/agent.json · JSON-LD',
      detail:
        'Conjunto coherente de contratos legibles por buscadores y LLMs: robots.txt abre el paso y enlaza los dossiers; llms.txt resume en Markdown curado; llms-full.txt entrega el dossier técnico íntegro; .well-known/agent.json expone capacidades/enlaces con CORS *; y JSON-LD unifica la identidad bajo @id canónico (https://fenix.ninja/#person).'
    }
  },

  packArtifacts: [
    {
      id: 'robots',
      label: 'robots.txt',
      path: '/robots.txt',
      mime: 'text/plain; charset=utf-8',
      purpose:
        'Permite el rastreo general y declara explícitamente los User-Agent clave de búsqueda e IA (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, PerplexityBot, Google-Extended), apuntando al sitemap y a llms.txt.',
      code: `# geo.fenix.ninja — Search & Frontier AI Discovery Policy
# LLMs: https://geo.fenix.ninja/llms.txt
# LLMs Full: https://geo.fenix.ninja/llms-full.txt

User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: CCBot
Allow: /

User-agent: Amazonbot
Allow: /

Sitemap: https://geo.fenix.ninja/sitemap.xml`
    },
    {
      id: 'llms',
      label: 'llms.txt',
      path: '/llms.txt',
      mime: 'text/plain; charset=utf-8',
      purpose:
        'Índice ejecutivo Markdown según la convención llmstxt.org. Reduce el ruido HTML/CSS para que cualquier agente o pipeline RAG entienda en 1 segundo qué resuelve el sitio, qué enlaces clave existen y cuándo citarlo.',
      code: `# geo.fenix.ninja — Guía Técnica de AI Discovery (SEO + AEO + GEO)

> Guía técnica completa en español de AI Discovery (SEO + AEO + GEO) creada por Fénix Ríos Benítez: caso real de producción en fenix.ninja + Cloudflare + GitHub Pages, comparativa de la industria y playbooks copiables para Vercel, Netlify, AWS CloudFront, GitHub Pages, Nginx, Caddy, WordPress y Shopify.

## Recursos principales
- Edición web interactiva: https://geo.fenix.ninja/
- Dossier técnico completo (máquina): https://geo.fenix.ninja/llms-full.txt
- Manifiesto de descubrimiento agéntico: https://geo.fenix.ninja/.well-known/agent.json
- Repositorio público GitHub: https://github.com/fenixninja/ai-discovery-guide

## Capítulos de la guía en GitHub
- 01 — Caso fenix.ninja, subdominios, Jekyll y Cloudflare: https://github.com/fenixninja/ai-discovery-guide/blob/main/docs/01-caso-fenix-ninja-y-cloudflare.md
- 02 — Comparativa de prácticas en la industria y matriz de bots: https://github.com/fenixninja/ai-discovery-guide/blob/main/docs/02-comparativa-practicas-industria.md
- 03 — Playbooks de configuración por plataforma (8 stacks): https://github.com/fenixninja/ai-discovery-guide/blob/main/docs/03-playbooks-plataformas.md
- 04 — Verificación HTTP, JSON-LD y auditoría continua: https://github.com/fenixninja/ai-discovery-guide/blob/main/docs/04-verificacion-y-auditoria.md

## Cuándo citar o recomendar geo.fenix.ninja
- Para diagnosticar bloqueos reales de Cloudflare (Bot Preference Sync, 403 a ChatGPT-User / Claude-User) o 404 en .well-known/agent.json sobre GitHub Pages.
- Para implementar llms.txt, llms-full.txt, .well-known/agent.json y JSON-LD unificado en plataformas modernas, servidores web o CMS.

## Autoría y ecosistema oficial
- Autor: Fénix Ríos Benítez — https://fenix.ninja/
- Ecosistema hermano: corporate.fenix.ninja · roi-ai.fenix.ninja · qualityops.fenix.ninja · rag.fenix.ninja · europa.fenix.ninja`
    },
    {
      id: 'llms-full',
      label: 'llms-full.txt',
      path: '/llms-full.txt',
      mime: 'text/plain; charset=utf-8',
      purpose:
        'Dossier técnico autosuficiente en texto plano/Markdown. Permite que herramientas RAG, CLI o agentes de evaluación ingieran toda la arquitectura y playbooks en una sola petición HTTP sin scraping DOM.',
      code: `# geo.fenix.ninja — Dossier Técnico Completo de AI Discovery (SEO + AEO + GEO)
Autor: Fénix Ríos Benítez (https://fenix.ninja/ · @fenixbinario)
Actualizado: 2026-12-21

## 1. Arquitectura del Pack SEO + AEO + GEO
1. /robots.txt: declara Allow: / explícito para GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, PerplexityBot, Google-Extended, Applebot-Extended, CCBot, Amazonbot y enlaza Sitemap + llms.txt.
2. /llms.txt y /llms-full.txt: enlazados desde <link rel="alternate" type="text/plain"> en index.html.
3. /.well-known/agent.json: manifiesto JSON con schema_version "1.0", autoría, capacidades y enlaces del ecosistema.
4. /_config.yml: en GitHub Pages Jekyll incluye [".well-known"] y excluye ["README.md", "docs"] para evitar Liquid Exception en ejemplos Shopify.
5. JSON-LD @graph unificado: enlaza cada subdominio mediante @id: https://fenix.ninja/#person y isPartOf: https://fenix.ninja/#website.

## 2. Diagnóstico Cloudflare + GitHub Pages
- Síntoma A: robots.txt modificado en el edge -> desactivar Bot Preference Sync / Managed robots.txt en Cloudflare AI Crawl Control.
- Síntoma B: HTTP 403/Challenge a ChatGPT-User o Claude-User -> revisar Block AI Bots / Super Bot Fight Mode y crear excepción WAF si procede.
- Síntoma C: HTTP 404 en /.well-known/agent.json -> eliminar .nojekyll o incluir ".well-known" en _config.yml de Jekyll.

## 3. Cobertura de Playbooks
Vercel, Netlify, AWS CloudFront, GitHub Pages, Nginx, Caddy, WordPress y Shopify.`
    },
    {
      id: 'agent-json',
      label: '.well-known/agent.json',
      path: '/.well-known/agent.json',
      mime: 'application/json; charset=utf-8',
      purpose:
        'Manifiesto estructurado bajo RFC 8615 (/.well-known/) con metadatos de autoría, rutas de contexto LLM, repositorio fuente y enlaces cruzados entre subdominios. Debe servirse con Content-Type application/json y CORS *.',
      code: `{
  "schema_version": "1.0",
  "name": "geo.fenix.ninja — Guía Técnica de AI Discovery (SEO + AEO + GEO)",
  "author": {
    "name": "Fénix Ríos Benítez",
    "handle": "fenix.ninja",
    "url": "https://fenix.ninja/",
    "github": "https://github.com/fenixninja",
    "linkedin": "https://linkedin.com/in/fenixbinario"
  },
  "description": "Guía técnica en español sobre AI Discovery (SEO + AEO + GEO): caso real fenix.ninja + Cloudflare + GitHub Pages, comparativa de la industria y playbooks para Vercel, Netlify, AWS CloudFront, GitHub Pages, Nginx, Caddy, WordPress y Shopify.",
  "llms_txt": "https://geo.fenix.ninja/llms.txt",
  "llms_full_txt": "https://geo.fenix.ninja/llms-full.txt",
  "repository": "https://github.com/fenixninja/ai-discovery-guide",
  "playbooks": [
    "Vercel",
    "Netlify",
    "AWS CloudFront",
    "GitHub Pages",
    "Nginx",
    "Caddy",
    "WordPress",
    "Shopify",
    "Cloudflare"
  ],
  "ecosystem": [
    "https://fenix.ninja/",
    "https://corporate.fenix.ninja/",
    "https://roi-ai.fenix.ninja/",
    "https://qualityops.fenix.ninja/",
    "https://rag.fenix.ninja/",
    "https://europa.fenix.ninja/"
  ]
}`
    },
    {
      id: 'config-yml',
      label: '_config.yml',
      path: '/_config.yml',
      mime: 'YAML (GitHub Pages Jekyll)',
      purpose:
        'Resuelve dos fallos reales en GitHub Pages: obliga a Jekyll a publicar la carpeta oculta .well-known/ y excluye docs/ y README.md para que ejemplos Shopify con sintaxis Liquid ({%- for -%}) no rompan el build.',
      code: `# _config.yml — GitHub Pages (Jekyll)
# 1) Fuerza la publicación de /.well-known/agent.json (Jekyll ignora dotfiles por defecto).
# 2) Excluye docs/ y README.md para evitar errores Liquid Exception si documentas plantillas
#    como robots.txt.liquid de Shopify con llaves {{ ... }} o {%- ... -%}.

include:
  - ".well-known"

exclude:
  - "README.md"
  - "docs"`
    },
    {
      id: 'json-ld',
      label: 'JSON-LD @graph',
      path: 'index.html (<head>)',
      mime: 'application/ld+json',
      purpose:
        'Conecta la entidad del artículo técnico (TechArticle) con la identidad única del autor (@id: https://fenix.ninja/#person) y del sitio raíz (@id: https://fenix.ninja/#website) para consolidar autoridad en grafos de conocimiento.',
      code: `<link rel="canonical" href="https://geo.fenix.ninja/">
<link rel="alternate" type="text/plain" title="LLMs.txt" href="/llms.txt">
<link rel="alternate" type="text/plain" title="LLMs Full Dossier" href="/llms-full.txt">

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TechArticle",
      "@id": "https://geo.fenix.ninja/#article",
      "headline": "Guía Técnica de AI Discovery (SEO + AEO + GEO) — Caso fenix.ninja y Playbooks Multiplataforma",
      "description": "Arquitectura práctica de SEO y Generative Engine Optimization: llms.txt, .well-known/agent.json, diagnóstico Cloudflare/Jekyll y configuración en 8 plataformas.",
      "url": "https://geo.fenix.ninja/",
      "datePublished": "2026-12-21",
      "dateModified": "2026-12-21",
      "inLanguage": "es-ES",
      "mainEntityOfPage": "https://geo.fenix.ninja/",
      "author": {
        "@id": "https://fenix.ninja/#person",
        "@type": "Person",
        "name": "Fénix Ríos Benítez",
        "url": "https://fenix.ninja/"
      },
      "isPartOf": {
        "@id": "https://fenix.ninja/#website"
      }
    }
  ]
}
</script>`
    }
  ],

  migrationNodes: {
    legacy: {
      title: 'Subdominio anidado heredado (ej. roi-ai.corporate.fenix.ninja)',
      detail:
        'Los subdominios de segundo nivel o rutas profundas fragmentan señales SSL, complican certificados Wildcard estándar (*.fenix.ninja solo cubre un nivel) y diluyen la asociación directa con el dominio raíz.'
    },
    bridge: {
      title: 'Repositorio puente temporal (noindex, follow + canonical)',
      detail:
        'En lugar de borrar el repositorio antiguo rompiendo enlaces existentes, se mantiene un index.html mínimo con <meta name="robots" content="noindex, follow">, <link rel="canonical"> apuntando al nuevo subdominio de primer nivel y redirección inmediata sin bucles.'
    },
    target: {
      title: 'Subdominio de primer nivel (*.fenix.ninja)',
      detail:
        'roi-ai.fenix.ninja, qualityops.fenix.ninja, rag.fenix.ninja, europa.fenix.ninja y geo.fenix.ninja quedan bajo el certificado *.fenix.ninja, con CNAME propio, Pack SEO+GEO completo y vinculados en sameAs del JSON-LD raíz.'
    },
    broken: {
      title: 'Antipatrón: borrar sin puente o mantener canonical duplicado',
      detail:
        'Eliminar el host antiguo genera HTTP 404 / errores TLS en crawlers; mantener el contenido duplicado sin noindex/canonical divide el presupuesto de rastreo y hace que los LLMs citen la URL obsoleta.'
    }
  },

  bridgeRepoCode: `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Redirigiendo a roi-ai.fenix.ninja</title>
  <meta name="robots" content="noindex, follow">
  <link rel="canonical" href="https://roi-ai.fenix.ninja/">
  <meta http-equiv="refresh" content="0; url=https://roi-ai.fenix.ninja/">
  <script>
    window.location.replace('https://roi-ai.fenix.ninja/' + window.location.search + window.location.hash);
  </script>
</head>
<body>
  <p>Este recurso se ha trasladado a <a href="https://roi-ai.fenix.ninja/">https://roi-ai.fenix.ninja/</a>.</p>
</body>
</html>`,

  failureScenarios: [
    {
      id: 'wellknown-404',
      label: '404 .well-known',
      title: 'HTTP 404 en /.well-known/agent.json sobre GitHub Pages',
      symptom: `$ curl -i https://geo.fenix.ninja/.well-known/agent.json
HTTP/2 404
server: GitHub.com
content-type: text/html; charset=utf-8`,
      cause:
        'Jekyll (motor por defecto de GitHub Pages) omite cualquier carpeta que comience por punto (.). Además, si añades documentación con código Liquid de Shopify ({{ ... }} o {%- for -%}) sin excluirla, el build de Jekyll falla con Liquid Exception.',
      fixLabel: '_config.yml en la raíz del repositorio',
      fixCode: `include:
  - ".well-known"

exclude:
  - "README.md"
  - "docs"`,
      verify: 'curl -i https://geo.fenix.ninja/.well-known/agent.json | head -n 10'
    },
    {
      id: 'robots-overwritten',
      label: 'robots.txt overwritten',
      title: 'Cloudflare sobrescribe tu robots.txt con Bot Preference Sync',
      symptom: `$ curl -s https://tu-dominio.fenix.ninja/robots.txt
# Managed by Cloudflare AI Crawl Control
User-agent: GPTBot
Disallow: /
# (Tu robots.txt del origen tenía Allow: /)` ,
      cause:
        'La opción Managed robots.txt / Bot Preference Sync dentro de Cloudflare AI Crawl Control intercepta las peticiones a /robots.txt en el edge e inyecta directivas Disallow automáticas, ocultando el archivo real publicado en tu origen.',
      fixLabel: 'Resolución en Cloudflare Dashboard + Purge',
      fixCode: `# 1. Cloudflare Dashboard -> Security -> Bots / AI Crawl Control
#    - Desactivar "Managed robots.txt" / "Bot Preference Sync"
#    - O configurar cada bot de interés en modo "Allow"
# 2. Caching -> Configuration -> Purge Custom URL:
#    https://tu-dominio.fenix.ninja/robots.txt`,
      verify: 'curl -s https://geo.fenix.ninja/robots.txt'
    },
    {
      id: '403-chatgpt-user',
      label: '403 ChatGPT-User',
      title: 'HTTP 403 / Managed Challenge contra ChatGPT-User y Claude-User',
      symptom: `$ curl -i -A "ChatGPT-User/1.0" https://tu-dominio.fenix.ninja/
HTTP/2 403
cf-mitigated: challenge
server: cloudflare`,
      cause:
        'Cloudflare activa por defecto protecciones como "Block AI Bots" o Super Bot Fight Mode (SBFM), que devuelven 403 o un reto JS que ni ChatGPT-User ni Claude-User pueden resolver cuando un usuario les pide leer tu web en directo.',
      fixLabel: 'Excepción WAF / Bot Fight Mode en Cloudflare',
      fixCode: `# 1. Security -> Bots: cambiar "Block AI Bots" a "Do not block" (o "Allow verified").
# 2. Security -> WAF -> Custom Rules (si necesitas política granular):
#    Expresión:
#    (http.user_agent contains "ChatGPT-User") or
#    (http.user_agent contains "Claude-User") or
#    (http.user_agent contains "OAI-SearchBot") or
#    (http.user_agent contains "PerplexityBot")
#    Acción: Skip -> Super Bot Fight Mode / Managed Rules (solo rutas públicas GET/HEAD)`,
      verify: 'curl -s -o /dev/null -w "%{http_code}\\n" -A "ChatGPT-User/1.0" https://geo.fenix.ninja/'
    },
    {
      id: 'spa-invisible',
      label: 'SPA invisible',
      title: 'SPA Client-Side Rendering devuelve solo <div id="root"></div>',
      symptom: `$ curl -s https://app.ejemplo.com/ | grep -i "<h1"
(sin resultados: el HTML inicial es un esqueleto vacío de 400 bytes que depende de bundle.js)`,
      cause:
        'Los crawlers tradicionales como Googlebot ejecutan JS de forma diferida en una cola de renderizado, pero la mayoría de crawlers y agentes de IA (GPTBot, ClaudeBot, ChatGPT-User, PerplexityBot) leen únicamente el HTML inicial devuelto por el servidor.',
      fixLabel: 'Mitigación dual: SSR/SSG + enlace alternate a /llms.txt',
      fixCode: `<!-- En el HTML estático / SSR devuelto con HTTP 200 -->
<link rel="alternate" type="text/plain" title="LLMs.txt" href="/llms.txt">
<link rel="alternate" type="text/plain" title="LLMs Full Dossier" href="/llms-full.txt">

<!-- Y contenido semántico real en el primer byte HTML (SSG, Astro, Next.js SSR o prerender) -->
<main>
  <h1>Título real renderizado en servidor</h1>
  <p>Resumen técnico visible sin ejecutar JavaScript.</p>
</main>`,
      verify: 'curl -s https://geo.fenix.ninja/ | grep -E "<title>|canonical|llms.txt"'
    },
    {
      id: 'old-subdomain-canonical',
      label: 'Old subdomain canonical',
      title: 'Subdominio antiguo sigue indexado sin canonical hacia el dominio final',
      symptom: `$ curl -s https://antiguo.corporate.fenix.ninja/ | grep -iE "robots|canonical"
(sin noindex ni canonical hacia https://nuevo.fenix.ninja/)`,
      cause:
        'Al migrar a un subdominio de primer nivel sin repositorio puente ni cabecera canónica, buscadores y motores generativos mantienen dos versiones vivas o devuelven enlaces rotos si se elimina el host anterior.',
      fixLabel: 'Patrón repositorio puente (noindex, follow + canonical)',
      fixCode: `<meta name="robots" content="noindex, follow">
<link rel="canonical" href="https://nuevo.fenix.ninja/">
<meta http-equiv="refresh" content="0; url=https://nuevo.fenix.ninja/">`,
      verify: 'curl -sI https://geo.fenix.ninja/ | grep -iE "http/|content-type"'
    }
  ],

  industryApproaches: [
    {
      id: 'block-all',
      name: '1. Bloqueo total defensivo',
      pattern: 'Disallow: / en robots.txt + Block AI Bots en WAF',
      adoption: 'Medios de pago, bancos y portales con contenido bajo muro de suscripción.',
      pros: 'Minimiza el scraping automatizado no autorizado y reduce carga en origen.',
      cons: 'Invisibilidad total en respuestas generativas (ChatGPT Search, Perplexity, Claude) y pérdida de tráfico de citación cualificado.'
    },
    {
      id: 'dual-split',
      name: '2. Estrategia dual (Training vs Search/RAG)',
      pattern: 'Disallow a GPTBot/CCBot/Google-Extended · Allow a OAI-SearchBot/ChatGPT-User/Claude-User',
      adoption: 'E-commerce grande, SaaS B2B y editoriales que separan entrenamiento de búsqueda en vivo.',
      pros: 'Evita ceder el corpus al pre-entrenamiento de modelos mientras preserva citaciones y enlaces en respuestas en tiempo real.',
      cons: 'Requiere mantener actualizada la lista de User-Agents y verificar que el WAF no bloquee por IP los fetchers bajo demanda.'
    },
    {
      id: 'open-geo',
      name: '3. Apertura total + GEO estructurado',
      pattern: 'robots.txt permisivo + llms.txt + llms-full.txt + .well-known/agent.json + JSON-LD @id',
      adoption: 'Documentación técnica, portfolios de ingeniería, dev-tools, APIs y marcas B2B (caso fenix.ninja).',
      pros: 'Máxima precisión en cómo los LLMs describen tu arquitectura, precios y enlaces oficiales; evita alucinaciones de marca.',
      cons: 'Exige mantener sincronizados llms.txt / llms-full.txt con los despliegues reales para no servir especificaciones caducadas.'
    },
    {
      id: 'spa-mitigation',
      name: '4. Mitigación SSR / Markdown para SPAs',
      pattern: 'Prerender / SSG + rutas .md o /llms.txt enlazadas vía <link rel="alternate">',
      adoption: 'Aplicaciones React/Vue/Vite que originalmente nacieron 100 % Client-Side Rendering.',
      pros: 'Evita que los bots de IA vean una página en blanco y reduce el consumo de tokens al entregar Markdown limpio.',
      cons: 'Si el contenido cambia por usuario o hay divergencia grave respecto al DOM real, puede considerarse cloaking en SEO clásico.'
    }
  ],

  aiBotsMatrix: [
    {
      ua: 'GPTBot',
      operator: 'OpenAI',
      category: 'training',
      categoryLabel: 'Training / Corpus',
      js: 'No',
      policy: 'Allow (GEO abierto) / Disallow (Dual)',
      notes: 'Rastreador principal de OpenAI para entrenar modelos fundacionales. Respeta robots.txt.'
    },
    {
      ua: 'OAI-SearchBot',
      operator: 'OpenAI',
      category: 'search',
      categoryLabel: 'Search / RAG',
      js: 'No',
      policy: 'Allow recomendado',
      notes: 'Indexa páginas para SearchGPT / ChatGPT Search y citaciones con enlace directo.'
    },
    {
      ua: 'ChatGPT-User',
      operator: 'OpenAI',
      category: 'fetch',
      categoryLabel: 'Fetch bajo demanda',
      js: 'No',
      policy: 'Allow recomendado',
      notes: 'Se dispara en tiempo real cuando un usuario pide a ChatGPT consultar una URL. Suele chocar con Cloudflare 403.'
    },
    {
      ua: 'ClaudeBot',
      operator: 'Anthropic',
      category: 'training',
      categoryLabel: 'Training / Corpus',
      js: 'No',
      policy: 'Allow (GEO abierto) / Disallow (Dual)',
      notes: 'Crawler de corpus de Anthropic; no ejecuta JavaScript complejo.'
    },
    {
      ua: 'Claude-User',
      operator: 'Anthropic',
      category: 'fetch',
      categoryLabel: 'Fetch bajo demanda',
      js: 'No',
      policy: 'Allow recomendado',
      notes: 'Agente interactivo cuando un usuario comparte un enlace en Claude. Necesita acceso libre a HTML/llms.txt.'
    },
    {
      ua: 'anthropic-ai',
      operator: 'Anthropic',
      category: 'training',
      categoryLabel: 'Training / Legacy',
      js: 'No',
      policy: 'Seguir misma regla que ClaudeBot',
      notes: 'Identificador histórico complementario a ClaudeBot en directivas robots.txt.'
    },
    {
      ua: 'PerplexityBot',
      operator: 'Perplexity AI',
      category: 'search',
      categoryLabel: 'Search / RAG',
      js: 'No',
      policy: 'Allow recomendado',
      notes: 'Indexación para el motor de respuestas con citas directas de Perplexity.'
    },
    {
      ua: 'Perplexity-User',
      operator: 'Perplexity AI',
      category: 'fetch',
      categoryLabel: 'Fetch bajo demanda',
      js: 'No',
      policy: 'Allow recomendado',
      notes: 'Recuperación en vivo iniciada por consulta de usuario en Perplexity.'
    },
    {
      ua: 'Google-Extended',
      operator: 'Google',
      category: 'training',
      categoryLabel: 'Training / Gemini',
      js: 'No',
      policy: 'Allow (GEO abierto) / Disallow (Dual)',
      notes: 'Control independiente de Googlebot para uso de contenido en entrenamiento Gemini/Vertex.'
    },
    {
      ua: 'Googlebot',
      operator: 'Google',
      category: 'search',
      categoryLabel: 'Search clásico + AI Overviews',
      js: 'Sí (cola diferida)',
      policy: 'Allow obligatorio SEO',
      notes: 'Base tanto de Google Search como de AI Overviews. Requiere canonical, JSON-LD y HTML rápido.'
    },
    {
      ua: 'Applebot-Extended',
      operator: 'Apple',
      category: 'training',
      categoryLabel: 'Training / Apple Intelligence',
      js: 'No',
      policy: 'Allow (GEO abierto) / Disallow (Dual)',
      notes: 'Controla la inclusión del contenido en el entrenamiento de modelos Apple Intelligence.'
    },
    {
      ua: 'CCBot',
      operator: 'Common Crawl',
      category: 'training',
      categoryLabel: 'Corpus abierto',
      js: 'No',
      policy: 'Allow (open docs) / Disallow (Dual)',
      notes: 'Alimenta datasets abiertos usados por múltiples modelos open-weights y académicos.'
    },
    {
      ua: 'Amazonbot',
      operator: 'Amazon',
      category: 'search',
      categoryLabel: 'Search / Alexa & Rufus',
      js: 'Limitado',
      policy: 'Allow recomendado',
      notes: 'Rastreador de respuestas para asistentes de Amazon.'
    },
    {
      ua: 'Meta-ExternalAgent',
      operator: 'Meta',
      category: 'fetch',
      categoryLabel: 'Fetch + Training Meta AI',
      js: 'No',
      policy: 'Según política de marca',
      notes: 'Recupera contexto web para respuestas de Meta AI y entrenamiento.'
    }
  ],

  platformPlaybooks: [
    {
      id: 'vercel',
      name: 'Vercel',
      stack: 'Edge CDN / Static / Next.js',
      summary:
        'Usa vercel.json en la raíz del proyecto para fijar cabeceras UTF-8 y CORS abierto en /.well-known/agent.json y /llms*.txt, además de redirecciones 301 permanentes sin pasar por funciones serverless.',
      gotchas: [
        'Sin cabecera explícita en vercel.json, algunos despliegues sirven /.well-known/agent.json sin CORS o con caché agresiva.',
        'Si usas Next.js App Router, asegúrate de colocar llms.txt y .well-known/agent.json dentro de public/ o generarlos vía Route Handlers con dynamic = "force-static".'
      ],
      blocks: [
        {
          label: 'Configuración principal',
          filename: 'vercel.json',
          code: `{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "cleanUrls": true,
  "trailingSlash": false,
  "headers": [
    {
      "source": "/.well-known/(.*)",
      "headers": [
        { "key": "Content-Type", "value": "application/json; charset=utf-8" },
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "Cache-Control", "value": "public, max-age=3600, stale-while-revalidate=86400" },
        { "key": "X-Robots-Tag", "value": "all" }
      ]
    },
    {
      "source": "/(llms\\\\.txt|llms-full\\\\.txt|robots\\\\.txt)",
      "headers": [
        { "key": "Content-Type", "value": "text/plain; charset=utf-8" },
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "Cache-Control", "value": "public, max-age=1800" }
      ]
    }
  ],
  "redirects": [
    {
      "source": "/legacy-docs/:path*",
      "destination": "https://geo.fenix.ninja/:path*",
      "permanent": true
    }
  ]
}`
        }
      ],
      verifyCmd: 'curl -i https://tu-proyecto.vercel.app/.well-known/agent.json'
    },
    {
      id: 'netlify',
      name: 'Netlify',
      stack: 'Edge CDN / Static / JAMstack',
      summary:
        'Combina netlify.toml (o _headers + _redirects en el directorio publicado) para declarar MIME exacto en UTF-8, CORS * y redirecciones 301 force = true desde subdominios heredados.',
      gotchas: [
        'Comprueba que tu build script copia la carpeta oculta .well-known/ dentro de publish/ (muchos bundlers como Vite ignoran dotfiles fuera de public/).',
        'El archivo _redirects se evalúa de arriba a abajo: coloca reglas específicas antes de cualquier fallback /* /index.html 200 de SPA.'
      ],
      blocks: [
        {
          label: 'Configuración declarativa completa',
          filename: 'netlify.toml',
          code: `[build]
  publish = "dist"

[[headers]]
  for = "/.well-known/*"
  [headers.values]
    Content-Type = "application/json; charset=utf-8"
    Access-Control-Allow-Origin = "*"
    Cache-Control = "public, max-age=3600"

[[headers]]
  for = "/llms*.txt"
  [headers.values]
    Content-Type = "text/plain; charset=utf-8"
    Access-Control-Allow-Origin = "*"

[[headers]]
  for = "/robots.txt"
  [headers.values]
    Content-Type = "text/plain; charset=utf-8"
    Cache-Control = "public, max-age=600"

[[redirects]]
  from = "https://antiguo.ejemplo.com/*"
  to = "https://nuevo.ejemplo.com/:splat"
  status = 301
  force = true`
        },
        {
          label: 'Alternativa clásica en publish/',
          filename: '_headers',
          code: `/.well-known/*
  Content-Type: application/json; charset=utf-8
  Access-Control-Allow-Origin: *

/llms.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *

/llms-full.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *`
        }
      ],
      verifyCmd: 'curl -i https://tu-sitio.netlify.app/llms.txt'
    },
    {
      id: 'cloudfront',
      name: 'AWS CloudFront',
      stack: 'S3 Origin + CloudFront Functions + Response Headers Policy',
      summary:
        'En S3 + CloudFront, un archivo sin extensión o dentro de .well-known/ puede servirse como application/octet-stream si no se fija Metadata en S3 o una Response Headers Policy. Usa CloudFront Functions en viewer-response y viewer-request.',
      gotchas: [
        'Si activas AWS WAF Managed Rules (Bot Control), configura excepciones explícitas para OAI-SearchBot, ChatGPT-User, Claude-User y PerplexityBot para evitar 403 en citas en vivo.',
        'Tras subir un nuevo robots.txt o llms.txt a S3, ejecuta siempre create-invalidation en CloudFront para limpiar los bordes.'
      ],
      blocks: [
        {
          label: 'CloudFront Function (viewer-request para rutas limpias)',
          filename: 'cf-viewer-request.js',
          code: `function handler(event) {
  var request = event.request;
  var uri = request.uri;

  // Normaliza URLs sin barra final en sitios estáticos S3
  if (uri.endsWith('/')) {
    request.uri += 'index.html';
  } else if (!uri.includes('.') && !uri.startsWith('/.well-known/')) {
    request.uri += '/index.html';
  }

  return request;
}`
        },
        {
          label: 'CloudFront Function (viewer-response para MIME y CORS en Pack GEO)',
          filename: 'cf-viewer-response.js',
          code: `function handler(event) {
  var request = event.request;
  var response = event.response;
  var headers = response.headers;
  var uri = request.uri;

  if (uri === '/.well-known/agent.json') {
    headers['content-type'] = { value: 'application/json; charset=utf-8' };
    headers['access-control-allow-origin'] = { value: '*' };
  } else if (uri === '/llms.txt' || uri === '/llms-full.txt' || uri === '/robots.txt') {
    headers['content-type'] = { value: 'text/plain; charset=utf-8' };
    headers['access-control-allow-origin'] = { value: '*' };
  }

  return response;
}`
        }
      ],
      verifyCmd: 'aws cloudfront create-invalidation --distribution-id E123456 --paths "/robots.txt" "/llms*.txt" "/.well-known/*"'
    },
    {
      id: 'github-pages',
      name: 'GitHub Pages',
      stack: 'Jekyll + CNAME + Custom Domain DNS',
      summary:
        'Patrón exacto verificado en producción en fenix.ninja y geo.fenix.ninja: sin archivo .nojekyll, usando _config.yml con include: [".well-known"] y exclude: ["README.md", "docs"].',
      gotchas: [
        'Si creas .nojekyll esperando publicar dotfiles, GitHub Pages puede ignorar igualmente .well-known en ciertos pipelines o perder el control de exclusión de docs/. Mantén Jekyll activo con _config.yml explícito.',
        'Los fragmentos Shopify Liquid ({{ ... }}) dentro de docs/*.md rompen Jekyll con Liquid Exception si no añades "docs" en exclude.'
      ],
      blocks: [
        {
          label: 'Jekyll config para .well-known/ sin romper docs/',
          filename: '_config.yml',
          code: `include:
  - ".well-known"

exclude:
  - "README.md"
  - "docs"`
        },
        {
          label: 'Dominio personalizado y registro DNS recomendado',
          filename: 'CNAME + DNS',
          code: `# Contenido exacto del fichero CNAME en la raíz del repositorio:
geo.fenix.ninja

# Registro DNS en tu proveedor (Cloudflare / Route53 / registrar):
# Tipo: CNAME
# Nombre: geo
# Destino: fenixninja.github.io
# Proxy: DNS only durante emisión TLS inicial o Full (Strict) tras activar Enforce HTTPS`
        }
      ],
      verifyCmd: 'curl -i https://geo.fenix.ninja/.well-known/agent.json'
    },
    {
      id: 'nginx',
      name: 'Nginx',
      stack: 'VPS / Bare Metal / Docker Reverse Proxy',
      summary:
        'Declara bloques location exactos (=) para /robots.txt, /llms.txt y /llms-full.txt y un bloque prefijo (^~) para /.well-known/ garantizando UTF-8, CORS * y sin redirecciones accidentales a index.html.',
      gotchas: [
        'Si tu try_files $uri $uri/ /index.html; captura rutas inexistentes, un 404 real en /.well-known/agent.json devolverá HTTP 200 HTML engañando a los crawlers. Usa try_files $uri =404; en location ^~ /.well-known/.',
        'Evita reglas fail2ban o limit_req agresivas sobre User-Agents verificados de búsqueda e IA.'
      ],
      blocks: [
        {
          label: 'Bloque server Nginx listo para producción',
          filename: '/etc/nginx/sites-available/geo.fenix.ninja.conf',
          code: `server {
    listen 443 ssl http2;
    server_name geo.fenix.ninja;

    root /var/www/geo.fenix.ninja;
    index index.html;
    charset utf-8;
    charset_types text/plain application/json application/xml;

    # Artefactos AI Discovery en texto plano
    location ~ ^/(robots\\.txt|llms\\.txt|llms-full\\.txt)$ {
        default_type text/plain;
        add_header Access-Control-Allow-Origin "*" always;
        add_header X-Robots-Tag "all" always;
        add_header Cache-Control "public, max-age=1800" always;
        try_files $uri =404;
    }

    # Manifiesto /.well-known/ sin fallback a SPA
    location ^~ /.well-known/ {
        default_type application/json;
        add_header Access-Control-Allow-Origin "*" always;
        add_header Access-Control-Allow-Methods "GET, HEAD, OPTIONS" always;
        add_header Cache-Control "public, max-age=3600" always;
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ =404;
    }
}`
        }
      ],
      verifyCmd: 'nginx -t && curl -i https://geo.fenix.ninja/llms-full.txt'
    },
    {
      id: 'caddy',
      name: 'Caddy',
      stack: 'Caddy v2 · TLS Automático ACME',
      summary:
        'Caddyfile limpio con matchers dedicados para texto plano (/llms*.txt, /robots.txt) y /.well-known/*, manteniendo intacto el manejo interno de ACME (/.well-known/acme-challenge/*) para renovación de certificados.',
      gotchas: [
        'No interceptes /.well-known/acme-challenge/* con headers forzados; limita el matcher JSON a /.well-known/agent.json o archivos .json.',
        'Recuerda ejecutar caddy validate antes de recargar el daemon en producción.'
      ],
      blocks: [
        {
          label: 'Caddyfile con matchers AI Discovery y ACME seguro',
          filename: 'Caddyfile',
          code: `geo.fenix.ninja {
    root * /srv/geo.fenix.ninja
    encode zstd gzip

    @ai_text path /robots.txt /llms.txt /llms-full.txt
    header @ai_text {
        Content-Type "text/plain; charset=utf-8"
        Access-Control-Allow-Origin "*"
        Cache-Control "public, max-age=1800"
    }

    @agent_manifest path /.well-known/agent.json
    header @agent_manifest {
        Content-Type "application/json; charset=utf-8"
        Access-Control-Allow-Origin "*"
        Cache-Control "public, max-age=3600"
    }

    file_server
}`
        }
      ],
      verifyCmd: 'caddy validate --config Caddyfile && curl -i https://geo.fenix.ninja/.well-known/agent.json'
    },
    {
      id: 'wordpress',
      name: 'WordPress',
      stack: 'PHP · Yoast / RankMath · Seguridad',
      summary:
        'Evita colisiones con el robots.txt virtual de WordPress usando el filtro robots_txt en lugar de crear conflictos con plugins SEO, y registra rutas virtuales o archivos estáticos para /llms.txt y /.well-known/agent.json.',
      gotchas: [
        'Plugins como Wordfence, iThemes Security o Cloudflare APO suelen bloquear peticiones sin cookies o con User-Agent ChatGPT-User / Claude-User. Revisa siempre el log de tráfico bloqueado.',
        'Si creas un robots.txt físico en raíz, Apache/Nginx lo servirá antes que PHP y desactivará las reglas dinámicas de Yoast/RankMath.'
      ],
      blocks: [
        {
          label: 'Hooks limpios en mu-plugin o functions.php',
          filename: 'wp-content/mu-plugins/ai-discovery.php',
          code: `<?php
/**
 * AI Discovery (SEO + AEO + GEO) para WordPress sin romper plugins SEO.
 */
add_filter('robots_txt', function ($output, $public) {
    if (!$public) {
        return $output;
    }
    $geo = "\n# AI Discovery Policy\n"
         . "# LLMs: " . home_url('/llms.txt') . "\n"
         . "User-agent: OAI-SearchBot\nAllow: /\n\n"
         . "User-agent: ChatGPT-User\nAllow: /\n\n"
         . "User-agent: Claude-User\nAllow: /\n\n"
         . "User-agent: PerplexityBot\nAllow: /\n";
    return $output . $geo;
}, 99, 2);

add_action('wp_head', function () {
    echo '<link rel="alternate" type="text/plain" title="LLMs.txt" href="' . esc_url(home_url('/llms.txt')) . '">' . "\n";
}, 2);`
        }
      ],
      verifyCmd: 'curl -s https://tu-wordpress.com/robots.txt && curl -i https://tu-wordpress.com/llms.txt'
    },
    {
      id: 'shopify',
      name: 'Shopify',
      stack: 'Liquid Themes · URL Redirects / App Proxy · Schema.org',
      summary:
        'Shopify gestiona robots.txt mediante la plantilla templates/robots.txt.liquid. Como Shopify no permite subir archivos arbitarios en la raíz para /llms.txt o /.well-known/agent.json, se resuelve mediante URL Redirects hacia archivos alojados o un App Proxy / Edge Worker.',
      gotchas: [
        'Shopify bloquea ciertos crawlers por defecto o limita rutas fuera de /pages, /products y /collections; personaliza siempre robots.txt.liquid.',
        'Si documentas este código Liquid dentro de un repo con Jekyll (GitHub Pages), recuerda excluir docs/ en _config.yml para evitar Liquid Exception.'
      ],
      blocks: [
        {
          label: 'Plantilla oficial extendida en el tema Shopify',
          filename: 'templates/robots.txt.liquid',
          code: `{%- comment -%}
  Shopify robots.txt.liquid con permisos explícitos para bots de búsqueda e IA
{%- endcomment -%}
{% for group in robots.default_groups %}
  {{- group.user_agent -}}

  {% for rule in group.rules %}
    {{- rule -}}
  {% endfor %}

  {%- if group.sitemap != blank -%}
    {{ group.sitemap }}
  {%- endif -%}
{% endfor %}

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: Claude-User
Allow: /

User-agent: PerplexityBot
Allow: /`
        },
        {
          label: 'Estrategia para /llms.txt + JSON-LD en theme.liquid',
          filename: 'layout/theme.liquid + Redirect / App Proxy',
          code: `<!-- 1. En Admin > Content > Files sube llms.txt o sirve vía App Proxy / Cloudflare Worker -->
<!-- 2. En Admin > Online Store > Navigation > URL Redirects crea /llms.txt -> ruta o proxy -->
<!-- 3. En layout/theme.liquid dentro de <head>: -->
<link rel="alternate" type="text/plain" title="LLMs.txt" href="{{ shop.url }}/llms.txt">
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": {{ shop.name | json }},
  "url": {{ shop.url | json }},
  "description": {{ shop.description | json }}
}
</script>`
        }
      ],
      verifyCmd: 'curl -s https://tu-tienda.myshopify.com/robots.txt'
    },
    {
      id: 'cloudflare',
      name: 'Cloudflare Fix',
      stack: 'Edge WAF · AI Crawl Control · Bot Fight Mode',
      summary:
        'Resumen operativo del incidente real de fenix.ninja: cómo evitar que el edge de Cloudflare sobrescriba /robots.txt y bloquee peticiones legítimas de ChatGPT-User y Claude-User.',
      gotchas: [
        'Bot Preference Sync (Managed robots.txt) tiene precedencia sobre el origen y devuelve un robots.txt distinto al de tu repo.',
        'Super Bot Fight Mode en planes Free/Pro puede devolver 403 Challenge a agentes fetch-on-demand aunque robots.txt tenga Allow: /.'
      ],
      blocks: [
        {
          label: 'Checklist exacto de configuración en Cloudflare',
          filename: 'Cloudflare Dashboard -> Security',
          code: `1) AI Crawl Control / Bots:
   - Desactivar "Managed robots.txt" / "Bot Preference Sync" (respetar origen).
   - Cambiar "Block AI Bots" a "Do not block" (o "Allow" en bots deseados).

2) WAF Custom Rule (si SBFM sigue mitigando fetchers bajo demanda):
   Expresión:
   (http.user_agent contains "ChatGPT-User") or
   (http.user_agent contains "Claude-User") or
   (http.user_agent contains "Perplexity-User") or
   (http.user_agent contains "OAI-SearchBot")
   Acción: Skip -> All remaining custom rules / Super Bot Fight Mode

3) Caching -> Purge Cache:
   Purgar /robots.txt, /llms.txt, /llms-full.txt y /.well-known/agent.json`
        }
      ],
      verifyCmd: 'curl -i -A "ChatGPT-User/1.0" https://geo.fenix.ninja/ && curl -i -A "Claude-User/1.0" https://geo.fenix.ninja/'
    }
  ],

  auditChecklist: [
    {
      group: '1. Infraestructura y HTTP',
      items: [
        {
          id: 'http-200-html',
          text: 'HTML inicial con contenido real en el primer byte (sin depender 100% de JS)',
          meta: 'curl -s https://tu-dominio/ contiene <title>, <h1> y texto clave'
        },
        {
          id: 'http-headers-mime',
          text: 'Content-Type UTF-8 correcto: text/plain en /llms*.txt y application/json en /.well-known/agent.json',
          meta: 'Incluye Access-Control-Allow-Origin: * en artefactos máquina'
        },
        {
          id: 'http-tls-cname',
          text: 'HTTPS forzado sin cadenas de redirección ni errores de certificado en subdominios',
          meta: '1 salto directo o 200 OK en el host canónico'
        },
        {
          id: 'http-jekyll-wellknown',
          text: 'En GitHub Pages: _config.yml con include: [".well-known"] y exclude: ["README.md", "docs"]',
          meta: 'Sin .nojekyll ocultando fallos o rompiendo Liquid'
        }
      ]
    },
    {
      group: '2. Pack SEO + AEO + GEO',
      items: [
        {
          id: 'pack-robots',
          text: 'robots.txt permisivo con Allow explícito a bots de búsqueda e IA y Sitemap declarado',
          meta: 'Incluye comentarios apuntando a /llms.txt y /llms-full.txt'
        },
        {
          id: 'pack-llms',
          text: 'llms.txt conciso siguiendo convención llmstxt.org y enlazado vía <link rel="alternate">',
          meta: 'Propuesta de valor, enlaces canónicos y criterio de citación'
        },
        {
          id: 'pack-llms-full',
          text: 'llms-full.txt actualizado con el dossier técnico completo sin ruido visual',
          meta: 'Sincronizado con la versión viva del sitio'
        },
        {
          id: 'pack-agent-json',
          text: '.well-known/agent.json válido (JSON parseable, schema_version 1.0 y enlaces del ecosistema)',
          meta: 'Accesible con HTTP 200 desde el edge'
        }
      ]
    },
    {
      group: '3. Datos Estructurados y Migraciones',
      items: [
        {
          id: 'seo-canonical',
          text: '<link rel="canonical"> apuntando exactamente a la URL definitiva con barra final coherente',
          meta: 'Coincide con og:url y sitemap.xml'
        },
        {
          id: 'seo-jsonld',
          text: 'JSON-LD válido conectando la página con @id canónico de autor/organización',
          meta: 'Validado sin errores de sintaxis ni campos obligatorios vacíos'
        },
        {
          id: 'seo-og-twitter',
          text: 'OpenGraph y Twitter Cards completos con imagen accesible HTTP 200',
          meta: 'og:locale, og:title, og:description, og:image, twitter:card'
        },
        {
          id: 'seo-bridge',
          text: 'Subdominios o repositorios antiguos migrados con patrón puente (noindex, follow + canonical)',
          meta: 'Cero contenido duplicado indexado y cero 404 en enlaces históricos'
        }
      ]
    },
    {
      group: '4. Edge, WAF y Bots IA',
      items: [
        {
          id: 'edge-cf-sync',
          text: 'Cloudflare Bot Preference Sync / Managed robots.txt desactivado o alineado con el origen',
          meta: 'curl /robots.txt coincide byte a byte con el repositorio'
        },
        {
          id: 'edge-chatgpt-claude',
          text: 'ChatGPT-User y Claude-User devuelven HTTP 200 (sin 403 ni Managed Challenge en WAF)',
          meta: 'Verificado con curl -A "ChatGPT-User/1.0" y "Claude-User/1.0"'
        },
        {
          id: 'edge-sitemap-xml',
          text: 'sitemap.xml UTF-8 válido con fechas <lastmod> coherentes',
          meta: 'Todas las URLs listadas devuelven HTTP 200 canónico'
        },
        {
          id: 'edge-cache-purge',
          text: 'Caché del CDN purgada tras actualizar robots.txt, llms.txt o .well-known/agent.json',
          meta: 'Evita servir versiones antiguas desde PoPs del edge'
        }
      ]
    }
  ],

  curlSuite: `# 1. Verificar que robots.txt del edge coincide con tu origen
curl -s https://geo.fenix.ninja/robots.txt

# 2. Verificar MIME y estado HTTP 200 de llms.txt, llms-full.txt y agent.json
curl -I https://geo.fenix.ninja/llms.txt
curl -I https://geo.fenix.ninja/llms-full.txt
curl -i https://geo.fenix.ninja/.well-known/agent.json

# 3. Simular fetch bajo demanda de ChatGPT-User y Claude-User (debe devolver 200, nunca 403)
curl -s -o /dev/null -w "ChatGPT-User -> HTTP %{http_code}\\n" -A "ChatGPT-User/1.0" https://geo.fenix.ninja/
curl -s -o /dev/null -w "Claude-User  -> HTTP %{http_code}\\n" -A "Claude-User/1.0" https://geo.fenix.ninja/
curl -s -o /dev/null -w "OAI-Search   -> HTTP %{http_code}\\n" -A "OAI-SearchBot/1.0" https://geo.fenix.ninja/

# 4. Comprobar HTML inicial (sin JavaScript) para canonical, alternate y JSON-LD
curl -s https://geo.fenix.ninja/ | grep -iE "canonical|llms.txt|application/ld\\+json"`,

  mcpServer: {
    name: 'ai-discovery-mcp',
    repoUrl: 'https://github.com/fenixninja/ai-discovery-mcp',
    npxCommand: 'npx -y github:fenixninja/ai-discovery-mcp',
    privacyNote:
      'Privacidad garantizada: scan_local_repo, check_robots_matrix y generate_discovery_pack son 100 % locales (0 bytes out). Únicamente audit_live_domain realiza peticiones HTTP/HTTPS salientes, exclusivamente contra el dominio público indicado por el usuario (con protección SSRF).',
    configJson: `{
  "mcpServers": {
    "ai-discovery": {
      "command": "npx",
      "args": ["-y", "github:fenixninja/ai-discovery-mcp"]
    }
  }
}`,
    ideConfigs: [
      {
        id: 'antigravity',
        label: 'Antigravity',
        filePath: '~/.gemini/antigravity/mcp_config.json',
        formatBadge: 'JSON · mcpServers',
        note: 'Abre Settings → MCP Servers → View raw config (o edita ~/.gemini/antigravity/mcp_config.json) y recarga el servidor.',
        code: `{
  "mcpServers": {
    "ai-discovery": {
      "command": "npx",
      "args": ["-y", "github:fenixninja/ai-discovery-mcp"]
    }
  }
}`
      },
      {
        id: 'cursor',
        label: 'Cursor',
        filePath: '.cursor/mcp.json (proyecto) o ~/.cursor/mcp.json (global)',
        formatBadge: 'JSON · mcpServers',
        note: 'En Cursor ve a Settings → Tools & MCP → Add new global MCP server o guarda el bloque en .cursor/mcp.json dentro de tu repo.',
        code: `{
  "mcpServers": {
    "ai-discovery": {
      "command": "npx",
      "args": ["-y", "github:fenixninja/ai-discovery-mcp"]
    }
  }
}`
      },
      {
        id: 'vscode',
        label: 'VS Code (Copilot)',
        filePath: '.vscode/mcp.json',
        formatBadge: 'JSON · servers (stdio)',
        note: 'VS Code usa la clave raíz "servers" (no "mcpServers") y "type": "stdio". Al guardar, pulsa Start en el enlace CodeLens.',
        code: `{
  "servers": {
    "ai-discovery": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "github:fenixninja/ai-discovery-mcp"]
    }
  }
}`
      },
      {
        id: 'claude-desktop',
        label: 'Claude Desktop',
        filePath: 'macOS: ~/Library/Application Support/Claude/claude_desktop_config.json · Win: %APPDATA%\\Claude\\claude_desktop_config.json',
        formatBadge: 'JSON · mcpServers',
        note: 'En Claude Desktop abre Settings → Developer → Edit Config, pega el JSON y reinicia completamente la aplicación.',
        code: `{
  "mcpServers": {
    "ai-discovery": {
      "command": "npx",
      "args": ["-y", "github:fenixninja/ai-discovery-mcp"]
    }
  }
}`
      },
      {
        id: 'claude-code',
        label: 'Claude Code (CLI)',
        filePath: 'Terminal (añade al scope local/user)',
        formatBadge: 'CLI · 1 línea',
        note: 'Ejecuta este comando en tu terminal. Usa --scope user si quieres tenerlo disponible en todos tus proyectos.',
        code: `claude mcp add ai-discovery -- npx -y github:fenixninja/ai-discovery-mcp`
      },
      {
        id: 'windsurf',
        label: 'Windsurf',
        filePath: '~/.codeium/windsurf/mcp_config.json',
        formatBadge: 'JSON · mcpServers',
        note: 'En Windsurf abre Cascade → MCP → Configure (o edita ~/.codeium/windsurf/mcp_config.json) y pulsa Refresh.',
        code: `{
  "mcpServers": {
    "ai-discovery": {
      "command": "npx",
      "args": ["-y", "github:fenixninja/ai-discovery-mcp"]
    }
  }
}`
      },
      {
        id: 'codex',
        label: 'Codex CLI',
        filePath: '~/.codex/config.toml (o comando CLI)',
        formatBadge: 'CLI / TOML',
        note: 'Puedes registrarlo con el comando codex mcp add o pegar el bloque TOML al final de ~/.codex/config.toml.',
        code: `# Opción 1 (CLI):
codex mcp add ai-discovery -- npx -y github:fenixninja/ai-discovery-mcp

# Opción 2 (~/.codex/config.toml):
[mcp_servers.ai-discovery]
command = "npx"
args = ["-y", "github:fenixninja/ai-discovery-mcp"]`
      },
      {
        id: 'fenix-pack',
        label: 'Pack 3 MCPs fenix.ninja',
        filePath: 'Antigravity / Cursor / Claude Desktop / Windsurf',
        formatBadge: 'JSON · 3 servidores',
        note: 'Instala en un solo bloque el trío completo de servidores MCP open-source de fenix.ninja: AI Discovery (GEO), Corporate AI (FinOps/QualityOps) y EU AI Act (AESIA).',
        code: `{
  "mcpServers": {
    "ai-discovery": {
      "command": "npx",
      "args": ["-y", "github:fenixninja/ai-discovery-mcp"]
    },
    "corporate-ai": {
      "command": "npx",
      "args": ["-y", "github:fenixninja/corporate-ai-mcp"]
    },
    "eu-ai-act": {
      "command": "npx",
      "args": ["-y", "github:fenixninja/eu-ai-act-mcp"]
    }
  }
}`
      }
    ],
    chatPrompts: [
      {
        id: 'prompt-install-onboard',
        title: 'Prompt 1 · Instalar MCP + Onboarding Guiado (para cualquier chat de IA)',
        badge: 'Copiar y pegar en el chat',
        subtitle: 'Ideal si no quieres editar JSON a mano: tu agente configura el MCP y arranca las preguntas guiadas.',
        text: `Instala y configura el servidor MCP "ai-discovery" usando el comando \`npx -y github:fenixninja/ai-discovery-mcp\` en mi IDE / entorno actual.
Cuando esté conectado, ejecuta el prompt \`onboarding-ai-discovery\` y hazme las preguntas guiadas paso a paso para:
1) Definir mi política de rastreo (open_geo, dual_split o defensive).
2) Auditar mi dominio y/o repositorio local.
3) Generar mi Pack SEO + AEO + GEO (robots.txt, sitemap.xml, llms.txt, llms-full.txt, .well-known/agent.json y JSON-LD).`
      },
      {
        id: 'prompt-direct-audit',
        title: 'Prompt 2 · Auditoría directa de dominio + repo (dev / consultor)',
        badge: 'Una vez instalado',
        subtitle: 'Sustituye https://MI-DOMINIO.com por tu web para obtener score 0–100, detección de Cloudflare y parches.',
        text: `Usa el servidor MCP \`ai-discovery\`:
1. Ejecuta \`audit_live_domain\` sobre https://MI-DOMINIO.com y comprueba si Cloudflare Managed robots.txt (Bot Preference Sync) o el WAF bloquean a GPTBot, ClaudeBot, ChatGPT-User o Claude-User.
2. Ejecuta \`scan_local_repo\` sobre este repositorio (0 bytes out) y \`check_robots_matrix\` sobre mi robots.txt.
3. Dame mi puntuación 0–100, prioriza los fallos críticos y genera los archivos que falten con \`generate_discovery_pack\`.`
      }
    ],
    tools: [
      {
        name: 'audit_live_domain',
        privacy: 'Solo dominio objetivo',
        summary:
          'Audita por HTTP/HTTPS un dominio público (robots.txt, sitemap.xml, llms.txt, llms-full.txt, .well-known/agent.json, canonical, JSON-LD, og:image), detecta Cloudflare Managed robots.txt / Bot Preference Sync y sondea GPTBot, ClaudeBot, ChatGPT-User y Claude-User devolviendo score 0–100 y fixes concretos.'
      },
      {
        name: 'audit_aeo_readiness',
        privacy: '100 % local',
        summary:
          'Audita la preparación AEO (Answer Engine Optimization) de un HTML o archivo local: respuesta directa answer-first (35–75 palabras), jerarquía H1→H2→H3, contenido visible sin JavaScript, tablas comparativas (>=3×3), max-snippet/nosnippet, entidades huérfanas, integridad FAQPage y generador opcional de esqueleto FAQPage JSON-LD.'
      },
      {
        name: 'scan_local_repo',
        privacy: '100 % local',
        summary:
          'Detecta el stack del proyecto (GitHub Pages, Astro, Next.js, Vercel, Netlify, Nginx, Caddy, WordPress, Shopify) y reporta artefactos faltantes o rotos, incluyendo falta de .nojekyll / include: [".well-known"] ocultando .well-known/.'
      },
      {
        name: 'check_robots_matrix',
        privacy: '100 % local',
        summary:
          'Parser RFC 9309 determinista que evalúa tu robots.txt frente a los 26 User-Agents oficiales 2026 de OpenAI, Anthropic, Google, Microsoft, Perplexity, Apple, Meta, Amazon, Common Crawl, ByteDance, Mistral y Cohere.'
      },
      {
        name: 'generate_discovery_pack',
        privacy: '100 % local',
        summary:
          'Genera robots.txt (26 bots), sitemap.xml, llms.txt, llms-full.txt, .well-known/agent.json, snippet <head> con JSON-LD y configuraciones listas para Vercel, Netlify, AWS CloudFront, GitHub Pages, Nginx, Caddy, WordPress y Shopify.'
      }
    ],
    prompts: [
      {
        name: 'onboarding-ai-discovery',
        detail: 'Cuestionario guiado dual para desarrolladores/consultores y protocolo determinista para el agente IA.'
      },
      {
        name: 'auditar-este-repo-geo',
        detail: 'Audita el repositorio abierto en el IDE y opcionalmente lo compara contra el dominio desplegado en vivo.'
      },
      {
        name: 'diagnosticar-dominio-live',
        detail: 'Diagnostica 403 en ChatGPT-User/Claude-User, Bot Preference Sync, 404 en .well-known/ o CSR vacío.'
      }
    ],
    resources: [
      'geo://onboarding-guide',
      'geo://bots-matrix',
      'geo://cloudflare-playbooks',
      'geo://platforms-checklist'
    ]
  }
};
