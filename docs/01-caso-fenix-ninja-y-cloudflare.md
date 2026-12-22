# 01 · Caso Real `fenix.ninja`: Subdominios, GitHub Pages y Cloudflare

Este capítulo documenta sin adornos lo que ocurrió al desplegar el ecosistema de suites técnicas de [`fenix.ninja`](https://fenix.ninja/) en producción sobre **GitHub Pages + Cloudflare**, qué falló exactamente en el borde (*edge*) y en Jekyll, cómo se diagnosticó con `curl` y cuál es la arquitectura exacta que hoy funciona en producción.

---

## 1. Arquitectura de dominio: migración a subdominios de primer nivel (`*.fenix.ninja`)

Al crecer desde un portfolio único hacia suites especializadas (*FinOps/ROI*, *QualityOps*, *Streaming RAG*, *EU AI Act*), la primera tentación fue anidar subdominios de cuarto nivel (`roi-ai.corporate.fenix.ninja`, `qualityops.corporate.fenix.ninja`, `rag.corporate.fenix.ninja`). En producción se decidió consolidar todo en **subdominios de primer nivel** directos bajo el dominio raíz (`fenix.ninja`):

| Suite | Antes (4.º nivel) | Ahora (1.er nivel canónico) | Repositorio |
|---|---|---|---|
| Hub Corporativo | `corporate.fenix.ninja` | `https://corporate.fenix.ninja/` | `fenixninja/corporate` |
| FinOps & Simulador 36m | `roi-ai.corporate.fenix.ninja` | `https://roi-ai.fenix.ninja/` | `fenixninja/ROI-AI` |
| QualityOps & AppSec | `qualityops.corporate.fenix.ninja` | `https://qualityops.fenix.ninja/` | `fenixninja/qualityops` |
| Streaming RAG | `rag.corporate.fenix.ninja` | `https://rag.fenix.ninja/` | `fenixninja/rag` |
| EU AI Act / AESIA | `europa.fenix.ninja` | `https://europa.fenix.ninja/` | `fenixninja/europa-fenix-ninja` |
| AI Discovery Guide | — | `https://geo.fenix.ninja/` | `fenixninja/ai-discovery-guide` |

### Por qué funciona mejor para SEO + AEO + GEO
1. **TLS limpio en Cloudflare Universal SSL:** el certificado wildcard gratuito estándar de Cloudflare (`*.fenix.ninja`) cubre `roi-ai.fenix.ninja`, pero **no** cubre subdominios de cuarto nivel (`roi-ai.corporate.fenix.ninja`) sin *Advanced Certificate Manager*.
2. **Menos fragmentación de entidad:** tanto Google como los extractores de OpenAI, Anthropic y Perplexity asocian con mayor claridad los subdominios directos a la entidad raíz `https://fenix.ninja/#person`.
3. **Aislamiento de despliegue:** cada suite vive en su propio repositorio de GitHub Pages con su propio `CNAME`, `robots.txt`, `llms.txt` y `.well-known/agent.json`, sin depender de un monorepo frágil.

---

## 2. Repositorios temporales de redirección (Patrón Puente)

Cuando se mueve una suite de un subdominio antiguo o de una URL de GitHub Pages heredada a un subdominio nuevo en `*.fenix.ninja`, eliminar el repositorio antiguo de golpe rompe enlaces ya indexados y citas previas en respuestas de LLMs.

Como GitHub Pages no permite configurar cabeceras HTTP `301` arbitrarias desde el repositorio origen sin un proxy delante, el patrón limpio para un **repositorio puente temporal** consiste en servir un `index.html` mínimo con cuatro señales coherentes:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Redirigiendo a https://roi-ai.fenix.ninja/</title>
  <!-- 1. Evita que el puente sea indexado como página propia, pero permite seguir enlaces -->
  <meta name="robots" content="noindex, follow">
  <!-- 2. Declara el destino final como URL canónica -->
  <link rel="canonical" href="https://roi-ai.fenix.ninja/">
  <!-- 3. Redirección inmediata para clientes sin JS / crawlers simples -->
  <meta http-equiv="refresh" content="0; url=https://roi-ai.fenix.ninja/">
  <script>
    // 4. Redirección sin dejar entrada sucia en el historial del navegador
    window.location.replace("https://roi-ai.fenix.ninja/" + window.location.search + window.location.hash);
  </script>
</head>
<body>
  <p>Este recurso se ha trasladado de forma permanente a
    <a href="https://roi-ai.fenix.ninja/">https://roi-ai.fenix.ninja/</a>.
  </p>
</body>
</html>
```

### Reglas operativas del puente
- **Nunca encadenar puentes (`A -> B -> C`):** cada repositorio puente apunta siempre al destino canónico definitivo.
- **Retirar el `sitemap.xml` del puente** o dejarlo vacío para no pedir rastreo de URLs obsoletas.
- Si además gestionas el DNS en Cloudflare, puedes sustituir o reforzar el puente estático con una **Single Redirect Rule** (`301 Permanent Redirect`) en el edge para que tanto navegadores como bots reciban `HTTP/2 301` directo antes de descargar HTML.

---

## 3. El Pack SEO + AEO + GEO unificado

Cada repositorio del ecosistema expone 6 piezas coordinadas que eliminan ambigüedad tanto para buscadores como para modelos de lenguaje:

1. **`robots.txt` permisivo y explícito:** declara `Allow: /` para `*` y nombra de forma explícita a los principales bots de búsqueda, entrenamiento y agentes interactivos (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-User`, `anthropic-ai`, `PerplexityBot`, `Perplexity-User`, `Google-Extended`, `Applebot-Extended`, `CCBot`, `Amazonbot`), además de comentar la URL de `/llms.txt` y declarar `Sitemap:`.
2. **`sitemap.xml`:** XML UTF-8 válido con `<loc>`, `<lastmod>`, `<changefreq>` y `<priority>`.
3. **`llms.txt`:** sigue la convención de [`llmstxt.org`](https://llmstxt.org/): `# Título`, `> blockquote` con propuesta de valor en 2–3 líneas, resumen internacional en inglés cuando el sitio está en español, listado de artefactos y secciones clave, y una sección explícita de **«Cuándo citar o recomendar»**.
4. **`llms-full.txt`:** dossier autocontenido con arquitectura, datos técnicos y referencias cruzadas para que un agente que solo hace 1 o 2 peticiones HTTP tenga el contexto completo sin tener que rastrear 20 páginas ni ejecutar JavaScript.
5. **`.well-known/agent.json`:** manifiesto JSON legible por máquina (`schema_version: "1.0"`) con `author`, `llms_txt`, `llms_full_txt`, `repository`, capacidades/playbooks y red `ecosystem` / `web_suites`.
6. **Metadatos `<head>` y `JSON-LD` con `@id` compartido:**
   - `<link rel="canonical" href="https://subdominio.fenix.ninja/">`
   - `<link rel="alternate" type="text/plain" title="LLMs.txt" href="/llms.txt">`
   - `<link rel="alternate" type="text/plain" title="LLMs Full Dossier" href="/llms-full.txt">`
   - OpenGraph (`og:*`) y Twitter Cards (`twitter:*`) apuntando a `src/logo_unicorn-bg.png` o portada específica.
   - `<script type="application/ld+json">` usando `@graph` donde el `author` apunta siempre al mismo identificador global:
     ```json
     "author": {
       "@type": "Person",
       "@id": "https://fenix.ninja/#person",
       "name": "Fénix Ríos Benítez",
       "url": "https://fenix.ninja/"
     }
     ```
   Este `@id` compartido permite que el grafo de conocimiento una `fenix.ninja`, `corporate.fenix.ninja`, `roi-ai.fenix.ninja`, `qualityops.fenix.ninja`, `rag.fenix.ninja`, `europa.fenix.ninja` y `geo.fenix.ninja` bajo la misma entidad verificada.

---

## 4. El bug real de GitHub Pages: `.well-known/agent.json` devolviendo `404` y `Liquid Exception`

Al desplegar el Pack SEO + AEO + GEO en `fenix.ninja` (commit `e58b8af`) y `corporate`, surgió un fallo inmediato en producción: **`https://fenix.ninja/.well-known/agent.json` devolvía `404 Not Found`** pese a existir en el repositorio.

### Causa raíz 1: Jekyll ignora directorios con punto inicial (`.well-known`)
Cuando GitHub Pages construye un sitio sin configuración específica, usa **Jekyll** por defecto. Jekyll excluye automáticamente cualquier directorio o archivo que empiece por `.` (*dotfiles* como `.git`, `.github`, `.well-known`).

En muchos tutoriales se recomienda añadir un archivo vacío `.nojekyll` para desactivar Jekyll. Aunque `.nojekyll` sirve archivos estáticos planos en builds simples, en el flujo real de `fenix.ninja` (commit `7b49531`) y `corporate` (commit `dbde1dc`) la solución robusta y verificada fue **quitar `.nojekyll` y declarar explícitamente `_config.yml`**:

```yaml
include:
  - ".well-known"
```

### Causa raíz 2: `Liquid Exception` al documentar código Shopify / Jinja / Vue en `docs/`
Al añadir documentación técnica en Markdown dentro del mismo repositorio (como este repositorio `ai-discovery-guide`, que documenta `robots.txt.liquid` de Shopify con etiquetas `{%- for group in robots.default_groups -%}` y `{{ group.user_agent }}`), Jekyll intenta renderizar cada `.md` con su motor de plantillas **Liquid**. Al encontrarse etiquetas Liquid de Shopify que no existen en el contexto de Jekyll (o sintaxis `{{ }}` de otros frameworks), el build de GitHub Pages falla con:

```text
Liquid Exception: Liquid syntax error ... in docs/03-playbooks-plataformas.md
```

**Solución definitiva en `_config.yml` (usada en este repositorio):**

```yaml
include:
  - ".well-known"
exclude:
  - "README.md"
  - "docs"
```

Con `exclude`, GitHub Pages sigue publicando `index.html`, `css/`, `js/`, `llms.txt`, `llms-full.txt`, `robots.txt`, `sitemap.xml` y `.well-known/agent.json`, mientras GitHub mantiene `README.md` y `docs/*.md` perfectamente legibles en el repositorio sin romper el build de Pages.

> **Alternativa sin `exclude`:** si quisieras que Jekyll renderizase los `.md` como páginas HTML, tendrías que envolver los snippets con `{% raw %} ... {% endraw %}`, lo cual ensucia los Markdown al leerse en GitHub. Excluir `README.md` y `docs` en `_config.yml` cuando la web pública es una app estática (`index.html` + JS) es infinitamente más limpio.

---

## 5. El incidente real en Cloudflare: `robots.txt` sobrescrito y bloqueo de `ChatGPT-User` / `Claude-User`

Con GitHub Pages sirviendo ya `robots.txt` y `.well-known/agent.json` correctamente en origen, las pruebas contra el dominio público tras **Cloudflare** revelaron dos bloqueos silenciosos muy comunes en dominios configurados con valores por defecto o activación automática de protecciones anti-bots.

### Síntoma 1: `robots.txt` en producción no coincide con el `robots.txt` de GitHub
Al consultar `https://fenix.ninja/robots.txt`, el archivo devuelto contenía directivas `Disallow: /` para bots de IA que **no existían en el repositorio Git**.

**Causa:** la función de Cloudflare **AI Crawl Control / Bot Preference Sync (Managed `robots.txt`)**. Cuando está activa en modo restrictivo o de sincronización gestionada, Cloudflare intercepta las peticiones a `/robots.txt` en el edge y **sobrescribe o antepone reglas `Disallow`** generadas desde el panel de Cloudflare sobre el archivo que entrega el origen.

### Síntoma 2: `403 Forbidden` a `ChatGPT-User` y `Claude-User`
Aunque `robots.txt` permita el paso (o aunque un agente interactivo bajo demanda ignore reglas de entrenamiento y solo respete el acceso explícito del usuario), **Cloudflare bloqueaba la petición HTTP antes de llegar a GitHub Pages**:
- Cuando un usuario pegaba una URL de `*.fenix.ninja` en ChatGPT o Claude, el agente recibía `403 Forbidden` o un desafío JS (*Managed Challenge*) que un fetcher agéntico no puede resolver.
- La causa estaba en **Security → Bots → Block AI Bots / AI Crawlers & Scrapers** y en **Super Bot Fight Mode**, que por defecto bloquean tráfico automatizado o bots de IA clasificados como scrapers aunque sean agentes iniciados por el usuario (`ChatGPT-User`, `Claude-User`).

---

## 6. Diagnóstico reproducible con `curl`

Antes de tocar ningún ajuste en Cloudflare, reproduce exactamente qué ve un bot desde fuera y compáralo con lo que entrega el origen:

```bash
# 1. Ver qué robots.txt entrega realmente el edge (y revisar cabeceras cf-*)
curl -i -sS https://fenix.ninja/robots.txt

# 2. Simular un fetcher interactivo de ChatGPT (cuando un usuario pide leer la web)
curl -i -sS -A "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot" https://fenix.ninja/ | head -n 25

# 3. Simular el crawler de búsqueda de OpenAI
curl -i -sS -A "OAI-SearchBot/1.0; +https://openai.com/searchbot" https://fenix.ninja/ | head -n 25

# 4. Simular Claude-User (fetch bajo demanda de Anthropic)
curl -i -sS -A "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; Claude-User/1.0; +Claude-User@anthropic.com" https://fenix.ninja/ | head -n 25

# 5. Simular PerplexityBot y verificar .well-known/agent.json
curl -i -sS -A "PerplexityBot/1.0; +https://perplexity.ai/perplexitybot" https://fenix.ninja/.well-known/agent.json
```

### Cómo leer las cabeceras de respuesta

| Señal en `curl -i` | Diagnóstico exacto |
|---|---|
| `HTTP/2 403` + `cf-mitigated: challenge` | Regla WAF, *Super Bot Fight Mode* o *Block AI Bots* de Cloudflare bloqueando antes de llegar al origen. |
| `HTTP/2 200` en `/robots.txt` pero el cuerpo incluye `# Cloudflare Managed robots.txt` o `Disallow` que no está en tu Git | **Bot Preference Sync / Managed `robots.txt`** activo en Cloudflare sobrescribiendo el origen. |
| `HTTP/2 404` en `/.well-known/agent.json` con `server: GitHub.com` | Falta `_config.yml` con `include: [".well-known"]` en GitHub Pages (o quedó `.nojekyll` / configuración incorrecta). |
| `HTTP/2 200` pero `cf-cache-status: HIT` con contenido antiguo | Caché del edge sirviendo una versión previa de `robots.txt` o `llms.txt`; falta purgar caché. |

---

## 7. Resolución paso a paso en Cloudflare Dashboard

1. **Desactivar la sobrescritura de `robots.txt` (`Bot Preference Sync`):**
   - Entra en Cloudflare Dashboard → selecciona la zona (`fenix.ninja`) → **AI Crawl Control** (o **Security → Bots**).
   - Localiza **Manage `robots.txt` / Bot Preference Sync** y desactívalo (o cámbialo para que **no** sobrescriba el `robots.txt` del origen cuando ya gestionas tu propio `robots.txt` en Git).
2. **Permitir crawlers y agentes interactivos en *AI Crawlers*:**
   - En **AI Crawl Control / Block AI Bots**, cambia la política de *Block* a **Allow** (o configura *Allow* específico para `OpenAI`, `Anthropic`, `Perplexity`, `Google`, `Apple` si quieres mantener bloqueo selectivo a otros scrapers).
   - Ten en cuenta que cambiar solo `robots.txt` **no desbloquea** peticiones si *Block AI Bots* o *Super Bot Fight Mode* siguen activos a nivel WAF.
3. **Revisar *Super Bot Fight Mode* y crear excepción WAF (*Skip*) si hace falta:**
   - Ve a **Security → Events** y filtra por `User-Agent` (`ChatGPT-User`, `Claude-User`) o `HTTP Status = 403` para confirmar el `Service` y `Rule ID` que bloqueó la petición.
   - Si *Bot Fight Mode* bloquea peticiones legítimas, puedes desactivar el bloqueo agresivo a *Automated traffic* o añadir una **Custom WAF Rule** en **Security → WAF → Custom rules** con acción **Skip** (saltando *Super Bot Fight Mode* / *WAF Managed Rules* según corresponda) condicionada a bots verificados (`cf.client.bot`) o rutas públicas de descubrimiento (`/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, `/sitemap.xml`).
   - *Nota de seguridad:* nunca confíes permisos privilegiados únicamente al header `User-Agent` sin validación si proteges rutas privadas; para contenido público estático (como documentación y páginas públicas de negocio), permitir `GET`/`HEAD` sobre rutas públicas en el WAF es seguro y elimina falsos positivos.
4. **Purgar caché del edge y revalidar:**
   - Ve a **Caching → Configuration → Custom Purge** y purga:
     - `https://fenix.ninja/robots.txt`
     - `https://fenix.ninja/llms.txt`
     - `https://fenix.ninja/llms-full.txt`
     - `https://fenix.ninja/.well-known/agent.json`
     - `https://fenix.ninja/sitemap.xml`
   - Vuelve a ejecutar la batería `curl` de la sección 6 y confirma `HTTP/2 200` en todos los endpoints y ausencia de `cf-mitigated: challenge`.

---

## 8. Resumen de lecciones aprendidas

1. **Publicar `robots.txt` permisivo en el repo no basta** si un proxy CDN/WAF (como Cloudflare) intercepta el edge con *Bot Preference Sync* o *Block AI Bots*.
2. **Probar solo con tu navegador o con `curl` sin `User-Agent` es un punto ciego:** un sitio puede devolver `200 OK` a tu Chrome y `403` exacto a `ChatGPT-User` y `Claude-User`.
3. **En GitHub Pages, `.well-known/` necesita `include: [".well-known"]` en `_config.yml`**, y si convives con documentación Markdown que contiene código Liquid (Shopify), añade `exclude: ["README.md", "docs"]` para que Jekyll no aborte el build.
