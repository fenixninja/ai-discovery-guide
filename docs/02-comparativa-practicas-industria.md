# 02 · Comparativa de Prácticas en la Industria ("Lo que hacen otros usuarios")

Cuando analizas cómo gestionan miles de empresas, medios, SaaS y desarrolladores el tráfico de IA en producción, no existe una única postura: hay **cuatro patrones reales** dominantes en la industria, cada uno con consecuencias muy distintas sobre tu visibilidad, consumo de ancho de banda y citación en modelos generativos.

---

## 1. Los 4 modelos estratégicos reales

### Modelo A — Bloqueo total defensivo ("Puertas cerradas")
- **Quién lo usa:** medios de pago (*paywalls*), bancos, intranets expuestas por error, sitios cansados de scrapers agresivos sin caché CDN.
- **Cómo se implementa:**
  - `Disallow: /` en `robots.txt` para `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `CCBot` y `Bytespider`.
  - Bloqueo por WAF / Cloudflare *Block AI Bots* / *Bot Fight Mode*.
- **Ventajas:** reduce picos de rastreo en orígenes débiles sin caché y evita que contenido propietario alimente corpora de entrenamiento abiertos.
- **Riesgo crítico:** **invisibilidad absoluta en respuestas generativas**. Si un cliente potencial pregunta en ChatGPT Search, Perplexity o Claude por tu categoría o compara tu producto con la competencia, los modelos citarán a tu competidor porque no pueden leer ni verificar tu web. Además, bloquear `ChatGPT-User` o `Claude-User` rompe la experiencia incluso cuando el propio usuario pega tu enlace en el chat.

### Modelo B — Estrategia dual: bloquear entrenamiento y permitir búsqueda/citación en vivo
- **Quién lo usa:** grandes editoriales, SaaS B2B, marketplaces y empresas con documentación comercial que quieren aparecer citadas en respuestas en tiempo real sin regalar todo su histórico para pre-entrenamiento de pesos base.
- **Cómo se implementa:** separar explícitamente los `User-Agent` de **entrenamiento** frente a los de **búsqueda / indexación RAG / fetch iniciado por el usuario**:
  ```text
  # Bloqueo de entrenamiento de modelos base
  User-agent: GPTBot
  Disallow: /

  User-agent: Google-Extended
  Disallow: /

  User-agent: Applebot-Extended
  Disallow: /

  User-agent: CCBot
  Disallow: /

  User-agent: Bytespider
  Disallow: /

  # Permitido: búsqueda en tiempo real y citación bajo demanda
  User-agent: OAI-SearchBot
  Allow: /

  User-agent: ChatGPT-User
  Allow: /

  User-agent: Claude-User
  Allow: /

  User-agent: PerplexityBot
  Allow: /

  User-agent: Perplexity-User
  Allow: /
  ```
- **Nota técnica importante:** en la práctica, si tienes activado Cloudflare *Block AI Bots* o un WAF genérico, **ese WAF bloqueará también a `OAI-SearchBot` y `ChatGPT-User`**, arruinando la estrategia dual aunque tu `robots.txt` esté bien escrito. Debes alinear CDN/WAF con `robots.txt`.

### Modelo C — Apertura total + GEO estructurado (Modelo `fenix.ninja`)
- **Quién lo usa:** consultoras técnicas, proyectos open-source, herramientas para desarrolladores, productos B2B técnicos y marcas personales de ingeniería que compiten por **ser la fuente canónica citada con exactitud** (comandos, precios, especificaciones, autoría).
- **Cómo se implementa:**
  - `robots.txt` permisivo para todos los bots (búsqueda, entrenamiento y agentes).
  - `/llms.txt` (índice curado según `llmstxt.org`) y `/llms-full.txt` (dossier técnico completo sin ruido HTML).
  - `/.well-known/agent.json` con metadatos estructurados y enlaces al ecosistema.
  - `JSON-LD` con `@id` canónico único y `<link rel="alternate" type="text/plain" href="/llms.txt">`.
- **Por qué gana en precisión:** un LLM que lee un HTML con menús, scripts y CSS extrae fragmentos ruidosos o inventa detalles que no encontró; un modelo que lee `llms.txt` / `llms-full.txt` obtiene datos verificables, comandos exactos (`npx ...`), URLs canónicas y reglas claras de cuándo citar al autor.

### Modelo D — El antipatrón silencioso: SPAs CSR invisibles vs SSR/Alternativas planas
- **Qué ocurre:** miles de empresas modernas despliegan aplicaciones React, Vue o Angular en modo **CSR (Client-Side Rendering)** puro. Cuando un navegador humano entra, ejecuta 400 KB de JS y ve la web. Cuando entra un crawler de IA ligero o un fetcher HTTP como `curl`, `ChatGPT-User` o `Claude-User`, el servidor devuelve únicamente:
  ```html
  <body>
    <div id="root"></div>
    <script src="/assets/index-8f3a1b.js"></script>
  </body>
  ```
- **Resultado:** para gran parte de los bots de IA, esa empresa **está en blanco**. Aunque Googlebot renderiza JS en una segunda cola diferida (más lenta), la mayoría de los fetchers de LLMs en tiempo real tienen timeouts agresivos y no ejecutan aplicaciones SPA pesadas.
- **Cómo lo resuelven los equipos que sí aparecen:**
  1. Migrar landing y documentación a **SSR / SSG / Astro / Next.js / HTML estático semántico** para que el contenido principal exista ya en el primer HTML recibido (`curl -s URL`).
  2. Mantener **contenido textual equivalente o superior en `/llms.txt` y `/llms-full.txt`**, enlazado desde `<link rel="alternate" type="text/plain" href="/llms.txt">` y desde `robots.txt`.
  3. En apps interactivas puramente client-side (como calculadoras o dashboards), mantener al menos la cabecera, resumen ejecutivo, glosario y metadatos `JSON-LD` renderizados en el HTML inicial estático o mediante pre-renderizado en build.

---

## 2. Matriz oficial de bots de búsqueda e IA

| `User-Agent` | Operador | Propósito principal | ¿Ejecuta JS pesado? | Política recomendada (Dual vs GEO Abierto) |
|---|---|---|---|---|
| `Googlebot` | Google | Búsqueda orgánica clásica | Sí (en cola diferida) | `Allow: /` siempre |
| `Google-Extended` | Google | Entrenamiento Gemini / Vertex AI (no bloquea Google Search) | No garantizado | Dual: `Disallow` · GEO abierto: `Allow` |
| `GPTBot` | OpenAI | Pre-entrenamiento de modelos base | No / muy limitado | Dual: `Disallow` · GEO abierto: `Allow` |
| `OAI-SearchBot` | OpenAI | Indexación para **ChatGPT Search** (citación con enlaces) | Parcial / limitado | `Allow: /` en ambos modelos |
| `ChatGPT-User` | OpenAI | **Fetch bajo demanda** cuando un usuario pide leer una URL en ChatGPT | No (fetcher HTTP rápido) | `Allow: /` (nunca bloquear en WAF si quieres citación viva) |
| `ClaudeBot` | Anthropic | Rastreo e indexación web para Claude | No / limitado | Dual: evaluar · GEO abierto: `Allow` |
| `Claude-User` | Anthropic | **Fetch bajo demanda** disparado por acción del usuario en Claude | No (fetcher HTTP rápido) | `Allow: /` (evitar Challenge/403 en CDN) |
| `anthropic-ai` | Anthropic | Crawler heredado / entrenamiento Anthropic | No | Dual: `Disallow` · GEO abierto: `Allow` |
| `Claude-SearchBot` | Anthropic | Indexación de búsqueda en Claude | Limitado | `Allow: /` |
| `PerplexityBot` | Perplexity | Indexación de respuestas y citas en Perplexity | Limitado | `Allow: /` |
| `Perplexity-User` | Perplexity | Fetch bajo demanda por usuario en Perplexity | No | `Allow: /` |
| `Applebot` | Apple | Búsqueda Spotlight / Safari / Siri | Parcial | `Allow: /` |
| `Applebot-Extended` | Apple | Entrenamiento Apple Intelligence | No | Dual: `Disallow` · GEO abierto: `Allow` |
| `Amazonbot` | Amazon | Respuestas Alexa / Q&A y rastreo web | Limitado | Según caso (recomendado `Allow` en comercio/docs) |
| `CCBot` | Common Crawl | Corpus abierto usado por múltiples modelos | No | Dual: `Disallow` · GEO abierto: `Allow` |
| `Bytespider` | ByteDance | Rastreo masivo / entrenamiento | No | Frecuentemente limitado o `Disallow` por volumen |
| `Meta-ExternalAgent` | Meta | Entrenamiento / asistente Meta AI | No | Dual: `Disallow` · GEO abierto: `Allow` |

---

## 3. Regla práctica de decisión rápida

| Si tu negocio es... | Estrategia recomendada | Prioridad técnica |
|---|---|---|
| Consultoría, SaaS dev, open-source, agencia, marca técnica | **Modelo C (GEO Abierto)** | `robots.txt` permisivo + `llms.txt` + `llms-full.txt` + `.well-known/agent.json` + JSON-LD `@id` |
| E-commerce (Shopify / WooCommerce) | **Modelo B o C** | Permitir `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-User` + Schema `Product`/`Offer` |
| Medio editorial / suscripción | **Modelo B (Dual)** | Bloquear `GPTBot`/`CCBot`/`Google-Extended`, permitir búsqueda/citación en resúmenes públicos y proteger paywall en servidor |
| Aplicación web SPA (React/Vue CSR) | **Corregir Modelo D** | Añadir SSR/SSG en páginas comerciales y exponer `/llms.txt` + HTML semántico sin JS |
