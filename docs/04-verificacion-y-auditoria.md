# 04 · Verificación, Auditoría Continua y Diagnóstico Rápido

Desplegar `robots.txt`, `llms.txt` y `.well-known/agent.json` sin verificar qué responde exactamente el servidor edge ante distintos `User-Agent` suele ocultar fallos silenciosos (`403` por WAF, `404` por dotfiles o `Content-Type` incorrecto). Este capítulo reúne la batería de verificación ejecutable y la guía de diagnóstico rápido.

---

## 1. Script de auditoría HTTP (`curl`) para cualquier dominio

Guarda o ejecuta este script contra tu dominio antes y después de cada despliegue:

```bash
#!/usr/bin/env bash
set -euo pipefail

DOMAIN="${1:-https://geo.fenix.ninja}"

echo "=== 1. Artefactos de descubrimiento ==="
for path in "/robots.txt" "/sitemap.xml" "/llms.txt" "/llms-full.txt" "/.well-known/agent.json"; do
  status=$(curl -sS -o /dev/null -w "%{http_code} %{content_type}" "$DOMAIN$path")
  echo "$path -> $status"
done

echo ""
echo "=== 2. Prueba de agentes interactivos y crawlers de IA ==="
for ua in \
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" \
  "GPTBot/1.0 (+https://openai.com/gptbot)" \
  "OAI-SearchBot/1.0 (+https://openai.com/searchbot)" \
  "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot" \
  "ClaudeBot/1.0 (+claudebot@anthropic.com)" \
  "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; Claude-User/1.0; +Claude-User@anthropic.com" \
  "PerplexityBot/1.0 (+https://perplexity.ai/perplexitybot)"; do
  code=$(curl -sS -o /dev/null -w "%{http_code}" -A "$ua" "$DOMAIN/")
  echo "UA [$ua] -> HTTP $code"
done

echo ""
echo "=== 3. Comprobación CORS en /.well-known/agent.json ==="
curl -sSI "$DOMAIN/.well-known/agent.json" | grep -iE "^(http/|content-type|access-control-allow-origin|cache-control|cf-)" || true

echo ""
echo "=== 4. Comprobación de contenido HTML sin ejecutar JavaScript ==="
curl -sS "$DOMAIN/" | grep -iE "(<title>|<link rel=\"canonical\"|application/ld\+json|llms\.txt)" || true
```

### Resultados esperados en un sitio sano
- `/robots.txt` → `200 text/plain; charset=utf-8` (y su contenido coincide exactamente con el del repositorio).
- `/sitemap.xml` → `200 application/xml` o `text/xml`.
- `/llms.txt` y `/llms-full.txt` → `200 text/plain; charset=utf-8`.
- `/.well-known/agent.json` → `200 application/json` (idealmente con `Access-Control-Allow-Origin: *`).
- Todos los `User-Agent` anteriores → `HTTP 200` (o `Disallow` intencionado solo en `robots.txt` si sigues estrategia dual, pero **nunca `403` sorpresa** para `ChatGPT-User` / `Claude-User` / `OAI-SearchBot`).

---

## 2. Validación sintáctica local de JSON, JSON-LD y XML

Antes de hacer `git push`, valida sintaxis de forma determinista en tu terminal:

```bash
# 1. Validar .well-known/agent.json
python3 -m json.tool .well-known/agent.json > /dev/null && echo "agent.json OK"

# 2. Validar sitemap.xml
python3 -c 'import xml.etree.ElementTree as ET; ET.parse("sitemap.xml"); print("sitemap.xml OK")'

# 3. Extraer y validar todos los bloques <script type="application/ld+json"> de index.html
python3 - <<'PY'
import json, re
from pathlib import Path

html = Path("index.html").read_text(encoding="utf-8")
blocks = re.findall(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', html, re.S | re.I)
assert blocks, "No se encontró JSON-LD en index.html"
for i, raw in enumerate(blocks, 1):
    data = json.loads(raw)
    print(f"JSON-LD #{i} OK -> keys: {list(data.keys())}")
PY
```

---

## 3. Verificación de renderizado sin JavaScript (anti-CSR vacío)

Para comprobar lo que ve un fetcher rápido como `ChatGPT-User` o `Claude-User`, inspecciona el texto visible del HTML inicial:

```bash
curl -sS https://geo.fenix.ninja/ | python3 -c '
import sys, re, html
raw = sys.stdin.read()
no_script = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", raw, flags=re.S | re.I)
text = html.unescape(re.sub(r"<[^>]+>", " ", no_script))
clean = " ".join(text.split())
print("Caracteres visibles sin JS:", len(clean))
print("Muestra:", clean[:400])
'
```

Si la cifra de caracteres visibles útiles sin JS es menor a ~300–500 caracteres (por ejemplo solo `"You need to enable JavaScript to run this app"`), estás sufriendo el antipatrón CSR invisible del capítulo 02.

---

## 4. Matriz de diagnóstico rápido ante fallos reales

| Síntoma observado | Causa probable | Diagnóstico rápido | Solución exacta |
|---|---|---|---|
| `/.well-known/agent.json` devuelve `404` en GitHub Pages | Jekyll ignora carpetas que empiezan por `.` | Comprueba cabecera `server: GitHub.com` | Eliminar `.nojekyll` y añadir `_config.yml` con `include: [".well-known"]` |
| Build de GitHub Pages falla con `Liquid Exception` | Archivos `.md` en `docs/` contienen `{% ... %}` o `{{ ... }}` (p. ej. Shopify Liquid) | Revisar log de GitHub Actions / Pages | Añadir `exclude: ["README.md", "docs"]` en `_config.yml` |
| `/robots.txt` muestra reglas `Disallow` que no están en Git | **Cloudflare Bot Preference Sync / Managed `robots.txt`** | Comparar `curl -s https://dominio/robots.txt` con `cat robots.txt` | Desactivar *Manage robots.txt* en Cloudflare *AI Crawl Control* y purgar caché |
| `ChatGPT-User` o `Claude-User` reciben `403` (tu navegador ve `200`) | **Cloudflare Block AI Bots**, *Super Bot Fight Mode*, Wordfence o regla WAF Nginx/AWS | `curl -i -A "ChatGPT-User/1.0" URL` y buscar `cf-mitigated` | Pasar *AI Crawlers* a *Allow*, añadir regla *Skip* en WAF y revisar firewalls del CMS |
| `/.well-known/agent.json` se descarga en lugar de abrirse o falla `fetch()` | S3 / CloudFront / servidor sin MIME `application/json` o sin CORS | `curl -I URL/.well-known/agent.json` | Configurar `Content-Type: application/json; charset=utf-8` y `Access-Control-Allow-Origin: *` |
| El subdominio antiguo compite con el nuevo en Google / respuestas IA | Migración sin `canonical` ni `noindex, follow` o sin `301` | `curl -i URL_ANTIGUA` | Aplicar `301` en edge/servidor o patrón puente HTML (`noindex, follow` + `canonical` + `refresh`) |
| Los LLMs inventan comandos o URLs antiguas de tu producto | Falta `llms.txt` / `llms-full.txt` o contienen rutas obsoletas | Revisar `curl -s URL/llms.txt` | Mantener `llms.txt` y `llms-full.txt` sincronizados con el código real y enlazarlos en `<head>` y `robots.txt` |

---

## 5. Verificación automatizada vía MCP (`ai-discovery-mcp`)

Todas las comprobaciones de este capítulo (más la detección de stack local y la generación de artefactos) pueden ejecutarse de forma determinista desde tu IDE o agente IA mediante el servidor MCP oficial [`fenixninja/ai-discovery-mcp`](https://github.com/fenixninja/ai-discovery-mcp):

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

### Herramientas disponibles (5 tools)
- **`audit_live_domain`** *(solo realiza HTTP/HTTPS hacia el dominio público objetivo; protección SSRF integrada)*: inspecciona `GET /`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, `/.well-known/agent.json`, `canonical`, `JSON-LD` y `og:image`; detecta Cloudflare Managed `robots.txt` / `Bot Preference Sync` y sondea en vivo `GPTBot`, `ClaudeBot`, `ChatGPT-User` y `Claude-User`, devolviendo un score `0–100` y fixes priorizados.
- **`audit_aeo_readiness`** *(100 % local)*: evalúa la preparación **AEO** (*Answer Engine Optimization*) de un HTML o archivo local (*answer-first*, `H1→H2→H3`, texto sin JS, tablas `≥3×3`, `max-snippet`/`nosnippet`, entidades huérfanas, integridad `FAQPage` y generador opcional `suggest_faq_schema`).
- **`scan_local_repo`** *(100 % local)*: detecta el stack del repositorio (**GitHub Pages, Astro, Next.js, Vercel, Netlify, Nginx, Caddy, WordPress, Shopify**) y valida la presencia e integridad de todos los artefactos (incluyendo `.nojekyll` / `include: [".well-known"]` en GitHub Pages).
- **`check_robots_matrix`** *(100 % local)*: evalúa cualquier `robots.txt` según RFC 9309 frente a los **26 bots** oficiales 2026 de OpenAI, Anthropic, Google, Microsoft, Perplexity, Apple, Meta, Amazon, Common Crawl, ByteDance, Mistral y Cohere.
- **`generate_discovery_pack`** *(100 % local)*: genera `robots.txt` (26 bots), `sitemap.xml`, `llms.txt`, `llms-full.txt`, `.well-known/agent.json`, snippet `<head>` (`JSON-LD`) y configuraciones para las 8 plataformas.

### Prompts de onboarding guiado y recursos (`geo://`)
- **Prompts:** `onboarding-ai-discovery`, `auditar-este-repo-geo`, `diagnosticar-dominio-live`.
- **Recursos:** `geo://onboarding-guide`, `geo://bots-matrix`, `geo://cloudflare-playbooks`, `geo://platforms-checklist`.
