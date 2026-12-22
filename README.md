# AI Discovery Guide (SEO + AEO + GEO) · `geo.fenix.ninja`

> Guía técnica completa en español para diseñar, desplegar y auditar el descubrimiento de un negocio por motores de búsqueda clásicos (**SEO**) y sistemas de inteligencia artificial (**GEO — Generative Engine Optimization**), documentada a partir de la arquitectura real en producción de [`fenix.ninja`](https://fenix.ninja/).

- **Edición web interactiva:** [https://geo.fenix.ninja/](https://geo.fenix.ninja/)
- **Repositorio público:** [https://github.com/fenixninja/ai-discovery-guide](https://github.com/fenixninja/ai-discovery-guide)
- **Servidor MCP oficial (`npx`):** [`fenixninja/ai-discovery-mcp`](https://github.com/fenixninja/ai-discovery-mcp) (`npx -y github:fenixninja/ai-discovery-mcp`)
- **Dossier legible por LLMs:** [`llms.txt`](https://geo.fenix.ninja/llms.txt) · [`llms-full.txt`](https://geo.fenix.ninja/llms-full.txt)
- **Manifiesto de agente:** [`/.well-known/agent.json`](https://geo.fenix.ninja/.well-known/agent.json)
- **Autor:** Fénix Ríos Benítez — Frontier AI Architect ([`fenix.ninja`](https://fenix.ninja/) · [`@fenixbinario`](https://twitter.com/fenixbinario))

---

## ¿Qué resuelve esta guía?

El **SEO clásico** posiciona páginas HTML para buscadores basados en enlaces. El **AEO (*Answer Engine Optimization*)** estructura respuestas directas (*answer-first*), jerarquía `H1→H2→H3`, tablas comparativas atómicas (`≥3×3`) y `FAQPage` para AI Overviews, voz y snippets. El **AI Discovery (SEO + AEO + GEO)** garantiza que crawlers de indexación (`OAI-SearchBot`, `PerplexityBot`, `Google-Extended`, `ClaudeBot`) y **agentes interactivos bajo demanda** (`ChatGPT-User`, `Claude-User`, `Perplexity-User`) puedan:

1. **Alcanzar el origen sin bloqueos silenciosos** (`403` por WAF/Bot Fight Mode o sobrescritura de `robots.txt` en el edge).
2. **Leer contenido real sin depender de ejecución pesada de JavaScript** (HTML semántico, SSR/SSG o `llms.txt`).
3. **Resolver rutas estándar de descubrimiento** (`robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `/.well-known/agent.json`) con el `Content-Type` y el CORS correctos.
4. **Consolidar identidad y autoría** mediante un grafo `JSON-LD` (`schema.org`) con `@id` canónico único entre dominio raíz y subdominios.

---

## Índice de capítulos (`docs/`)

| Capítulo | Contenido | Enlace |
|---|---|---|
| **01** | Caso real `fenix.ninja`: migración a subdominios `*.fenix.ninja`, repos puente (`noindex, follow` + `canonical`), Pack SEO+GEO, bug de `.well-known/` y `Liquid Exception` en GitHub Pages, y diagnóstico/fix de Cloudflare (`Bot Preference Sync` + bloqueo `ChatGPT-User` / `Claude-User`) | [`docs/01-caso-fenix-ninja-y-cloudflare.md`](docs/01-caso-fenix-ninja-y-cloudflare.md) |
| **02** | Comparativa real de prácticas en la industria ("lo que hacen otros usuarios"): bloqueo total, estrategia dual (*training* vs *retrieval*), apertura GEO-first y el problema de las SPAs CSR + matriz completa de bots | [`docs/02-comparativa-practicas-industria.md`](docs/02-comparativa-practicas-industria.md) |
| **03** | Playbooks copiables listos para producción (headers MIME, CORS, `robots.txt`, `llms*.txt`, redirects y `curl`) en **Vercel, Netlify, AWS CloudFront, GitHub Pages, Nginx, Caddy, WordPress y Shopify** | [`docs/03-playbooks-plataformas.md`](docs/03-playbooks-plataformas.md) |
| **04** | Protocolo de verificación y auditoría continua: batería de comandos `curl`, validación de JSON-LD / XML y matriz de diagnóstico rápido ante `403`, `404` o discrepancias en `robots.txt` | [`docs/04-verificacion-y-auditoria.md`](docs/04-verificacion-y-auditoria.md) |

---

## Resumen del Pack SEO + AEO + GEO

| Artefacto | Ruta | Propósito técnico |
|---|---|---|
| `robots.txt` | `/robots.txt` | Política explícita por `User-agent` (búsqueda, entrenamiento y agentes bajo demanda) + puntero a `sitemap.xml` y `llms.txt`. |
| `sitemap.xml` | `/sitemap.xml` | Inventario XML UTF-8 canónico con `lastmod` y prioridad de rastreo. |
| `llms.txt` | `/llms.txt` | Índice Markdown curado según `llmstxt.org`: qué hace el negocio, enlaces clave y cuándo citarlo. |
| `llms-full.txt` | `/llms-full.txt` | Dossier técnico completo en texto plano/Markdown para ingestión directa en ventana de contexto o RAG. |
| `agent.json` | `/.well-known/agent.json` | Manifiesto JSON estructurado para descubrimiento programático por agentes, herramientas MCP y directorios. |
| `JSON-LD` + Meta | `<head>` en HTML | `canonical`, `<link rel="alternate" type="text/plain">`, OpenGraph, Twitter Cards y grafo `schema.org` con `@id` compartido. |

---

## Verificación rápida en 15 segundos (`curl`)

```bash
DOMAIN="https://geo.fenix.ninja"

# 1. Comprobar que el edge no sobrescribe robots.txt ni bloquea agentes interactivos
curl -sS "$DOMAIN/robots.txt"
curl -I -A "ChatGPT-User/1.0" "$DOMAIN/"
curl -I -A "Claude-User/1.0" "$DOMAIN/"

# 2. Comprobar descubrimiento LLM y manifiesto .well-known con MIME correcto
curl -I "$DOMAIN/llms.txt"
curl -I "$DOMAIN/llms-full.txt"
curl -i "$DOMAIN/.well-known/agent.json"
```

- **Cápsulas de audio:** 5 Audio Briefings (`eleven_v4`, `stability: 0.50`, `similarity_boost: 0.78`, `language_code: "es"`, `/with-timestamps`, Audio Tags `[warmly]`, `[playful]`, `[curious]`, `[confident]`, `[dramatic]`, `[softly]`, tono cercano y sin siglas crudas).

---

## Servidor MCP (`ai-discovery-mcp`)

Para ejecutar todas las auditorías, análisis de `robots.txt` y generación del Pack SEO + AEO + GEO directamente desde tu IDE o agente (Cursor, Claude Desktop, Antigravity, VS Code, Windsurf) sin clonar repositorios ni compilar manualmente:

```json
{
  "mcpServers": {
    "ai-discovery": {
      "command": "npx",
      "args": ["-y", "github:fenixninja/ai-discovery-mcp"]
    }
  }
}
```

### 5 herramientas deterministas
| Herramienta | Red / Privacidad | Función |
|---|---|---|
| `audit_live_domain` | **Solo dominio objetivo** | Audita por HTTP/HTTPS un dominio público (`robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `.well-known/agent.json`, `canonical`, `JSON-LD`, `og:image`), detecta **Cloudflare Managed `robots.txt` / `Bot Preference Sync`** y bloqueos `403` sobre `GPTBot`, `ClaudeBot`, `ChatGPT-User` y `Claude-User`, y devuelve puntuación `0–100` con fixes concretos. |
| `audit_aeo_readiness` | **100 % local** | Evalúa la preparación **AEO** (*Answer Engine Optimization*) de un HTML o archivo local: *answer-first* (35–75 palabras), jerarquía `H1→H2→H3`, texto sin JS, tablas `≥3×3`, `max-snippet`/`nosnippet`, entidades huérfanas, integridad `FAQPage` y generador opcional `suggest_faq_schema`. |
| `scan_local_repo` | **100 % local** | Escanea un repositorio local, detecta el stack (**GitHub Pages, Astro, Next.js, Vercel, Netlify, Nginx, Caddy, WordPress, Shopify**) y reporta artefactos faltantes o rotos (p. ej. ausencia de `.nojekyll` / `include: [".well-known"]` ocultando `/.well-known/agent.json`). |
| `check_robots_matrix` | **100 % local** | Parsea un `robots.txt` según RFC 9309 y evalúa bot por bot los **26 User-Agents** oficiales 2026 de OpenAI, Anthropic, Google, Microsoft, Perplexity, Apple, Meta, Amazon, Common Crawl, ByteDance, Mistral y Cohere. |
| `generate_discovery_pack` | **100 % local** | Genera `robots.txt` (26 bots), `sitemap.xml`, `llms.txt`, `llms-full.txt`, `.well-known/agent.json`, snippet `<head>` con `JSON-LD` y configuraciones listas para **Vercel, Netlify, AWS CloudFront, GitHub Pages, Nginx, Caddy, WordPress y Shopify**. |

### 3 prompts de onboarding guiado y 4 recursos (`geo://`)
- **Prompts:** `onboarding-ai-discovery` (cuestionario dual para desarrolladores/consultores y protocolo para el agente IA), `auditar-este-repo-geo` (auditoría del workspace abierto + comparación opcional con producción) y `diagnosticar-dominio-live` (diagnóstico de `403`, `Bot Preference Sync`, `404` en `.well-known/` o CSR vacío).
- **Recursos:** `geo://onboarding-guide`, `geo://bots-matrix`, `geo://cloudflare-playbooks` y `geo://platforms-checklist`.
- **Privacidad garantizada:** `audit_aeo_readiness`, `scan_local_repo`, `check_robots_matrix` y `generate_discovery_pack` operan **100 % en local**. Únicamente `audit_live_domain` realiza peticiones HTTP/HTTPS salientes, exclusivamente al dominio público especificado por el usuario (con protección SSRF frente a IPs privadas/locales).

---

## Estructura del repositorio

```text
ai-discovery-guide/
├── .well-known/
│   └── agent.json                           # Manifiesto de agente (schema_version 1.0)
├── css/
│   └── styles.css                           # Sistema visual fenix-shell (edición web)
├── docs/
│   ├── 01-caso-fenix-ninja-y-cloudflare.md  # Caso real fenix.ninja + GitHub Pages + Cloudflare
│   ├── 02-comparativa-practicas-industria.md# Estrategias en la industria + matriz de bots
│   ├── 03-playbooks-plataformas.md          # Playbooks: 8 plataformas fuera de Cloudflare
│   └── 04-verificacion-y-auditoria.md       # Checklist ejecutable y diagnóstico de fallos
├── js/
│   ├── app.js                               # Navegación, simulador, playbooks y checklist
│   └── guide-data.js                        # Datos estructurados de la guía web
├── src/
│   └── logo_unicorn-bg.png                  # Identidad oficial fenix.ninja
├── CNAME                                    # Dominio custom: geo.fenix.ninja
├── _config.yml                              # Jekyll include: [".well-known"] + exclude docs
├── index.html                               # Edición web interactiva (SEO + AEO + GEO completo)
├── llms.txt                                 # Resumen para LLMs (llmstxt.org)
├── llms-full.txt                            # Dossier técnico completo para LLMs
├── robots.txt                               # Política permisiva de crawlers e IA
├── sitemap.xml                              # Mapa XML canónico
└── README.md                                # Este documento
```

---

## Licencia y autoría

Documentación y código de referencia mantenidos por **Fénix Ríos Benítez** ([`fenix.ninja`](https://fenix.ninja/)). Puedes reutilizar libremente las plantillas, configuraciones y snippets en tus propios proyectos citando la fuente (`https://geo.fenix.ninja/`).
