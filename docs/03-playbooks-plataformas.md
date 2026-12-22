# 03 · Playbooks Multiplataforma (8 Entornos Fuera de Cloudflare)

Configuraciones completas y copiables para desplegar el **Pack SEO + AEO + GEO** (`robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `/.well-known/agent.json`, redirecciones canónicas y CORS) en **8 plataformas distintas**:

1. [Vercel](#1-vercel)
2. [Netlify](#2-netlify)
3. [AWS CloudFront (+ S3)](#3-aws-cloudfront--s3)
4. [GitHub Pages](#4-github-pages)
5. [Nginx](#5-nginx)
6. [Caddy](#6-caddy)
7. [WordPress](#7-wordpress)
8. [Shopify](#8-shopify)

---

## Requisitos comunes en todas las plataformas

Sea cual sea tu infraestructura, el objetivo de protocolo HTTP es idéntico:
- `/robots.txt` → `200 OK`, `Content-Type: text/plain; charset=utf-8`, sin caché excesiva (`max-age=300` o `3600`).
- `/sitemap.xml` → `200 OK`, `Content-Type: application/xml; charset=utf-8`.
- `/llms.txt` y `/llms-full.txt` → `200 OK`, `Content-Type: text/plain; charset=utf-8` (o `text/markdown; charset=utf-8`) + `X-Robots-Tag: all`.
- `/.well-known/agent.json` → `200 OK`, `Content-Type: application/json; charset=utf-8` + `Access-Control-Allow-Origin: *`.
- Sin bloqueo HTTP `403` ni Challenge JS sobre `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-User`, `PerplexityBot`, `Google-Extended`.

---

## 1. Vercel

En Vercel, si usas Next.js / Astro / Vite o un sitio estático, coloca `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt` y `.well-known/agent.json` dentro de `public/` (o en la raíz si es estático puro).

**Cuidado con `rewrites` SPA:** si tienes un rewrite catch-all (`"source": "/(.*)", "destination": "/index.html"`), debes excluir `llms.txt`, `robots.txt`, `sitemap.xml` y `.well-known/` o servirlos como archivos estáticos antes del fallback.

### `vercel.json` completo

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "headers": [
    {
      "source": "/.well-known/(.*)",
      "headers": [
        { "key": "Content-Type", "value": "application/json; charset=utf-8" },
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "Access-Control-Allow-Methods", "value": "GET, HEAD, OPTIONS" },
        { "key": "Cache-Control", "value": "public, max-age=3600, s-maxage=86400" }
      ]
    },
    {
      "source": "/(llms|llms-full).txt",
      "headers": [
        { "key": "Content-Type", "value": "text/plain; charset=utf-8" },
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "X-Robots-Tag", "value": "all" },
        { "key": "Cache-Control", "value": "public, max-age=1800, s-maxage=3600" }
      ]
    },
    {
      "source": "/robots.txt",
      "headers": [
        { "key": "Content-Type", "value": "text/plain; charset=utf-8" },
        { "key": "Cache-Control", "value": "public, max-age=300, must-revalidate" }
      ]
    },
    {
      "source": "/sitemap.xml",
      "headers": [
        { "key": "Content-Type", "value": "application/xml; charset=utf-8" },
        { "key": "Cache-Control", "value": "public, max-age=3600" }
      ]
    }
  ],
  "redirects": [
    {
      "source": "/old-guide/:path*",
      "destination": "https://geo.fenix.ninja/:path*",
      "permanent": true
    }
  ],
  "rewrites": [
    {
      "source": "/((?!\\.well-known/|llms\\.txt|llms-full\\.txt|robots\\.txt|sitemap\\.xml|assets/).*)",
      "destination": "/index.html"
    }
  ]
}
```

### Nota Vercel Firewall / Attack Challenge Mode
- Si activas **Vercel Attack Challenge Mode** o reglas personalizadas en **Vercel Firewall**, comprueba con `curl -I -A "ChatGPT-User/1.0"` que no devuelva `403` ni desafío Vercel Security Checkpoint a los bots verificados de búsqueda/IA.

---

## 2. Netlify

En Netlify puedes gestionar cabeceras y redirecciones desde `netlify.toml` (recomendado por ir versionado junto a la build) o mediante `_headers` + `_redirects`.

### `netlify.toml` completo

```toml
[build]
  publish = "dist"

[[headers]]
  for = "/.well-known/*"
  [headers.values]
    Content-Type = "application/json; charset=utf-8"
    Access-Control-Allow-Origin = "*"
    Access-Control-Allow-Methods = "GET, HEAD, OPTIONS"
    Cache-Control = "public, max-age=3600"

[[headers]]
  for = "/llms.txt"
  [headers.values]
    Content-Type = "text/plain; charset=utf-8"
    Access-Control-Allow-Origin = "*"
    X-Robots-Tag = "all"
    Cache-Control = "public, max-age=1800"

[[headers]]
  for = "/llms-full.txt"
  [headers.values]
    Content-Type = "text/plain; charset=utf-8"
    Access-Control-Allow-Origin = "*"
    X-Robots-Tag = "all"
    Cache-Control = "public, max-age=1800"

[[headers]]
  for = "/robots.txt"
  [headers.values]
    Content-Type = "text/plain; charset=utf-8"
    Cache-Control = "public, max-age=300, must-revalidate"

[[redirects]]
  from = "https://antiguo.tu-dominio.com/*"
  to = "https://nuevo.tu-dominio.com/:splat"
  status = 301
  force = true

# Excluir archivos de descubrimiento antes del fallback SPA (si aplica)
[[redirects]]
  from = "/.well-known/*"
  to = "/.well-known/:splat"
  status = 200

[[redirects]]
  from = "/llms.txt"
  to = "/llms.txt"
  status = 200

[[redirects]]
  from = "/llms-full.txt"
  to = "/llms-full.txt"
  status = 200
```

### Alternativa equivalente en `_headers` (si no usas `netlify.toml`)

```text
/.well-known/*
  Content-Type: application/json; charset=utf-8
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=3600

/llms.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *
  X-Robots-Tag: all

/llms-full.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *
  X-Robots-Tag: all
```

---

## 3. AWS CloudFront (+ S3)

En **Amazon S3 + CloudFront** aparecen tres trampas clásicas:
1. Subir `.well-known/agent.json` o `llms.txt` sin `Content-Type` explícito hace que S3 lo sirva o CloudFront lo cachee sin UTF-8 o sin CORS.
2. Si configuras un **Custom Error Response** (`403` / `404` → `/index.html` con código `200`) para una SPA, cualquier archivo inexistente en `.well-known/` devolverá HTML `200` en lugar de `404` real, confundiendo a bots y validadores.
3. Las subrutas limpias (`/guia/`) necesitan una **CloudFront Function** (`viewer-request`) para añadir `index.html`.

### Paso A — Subida a S3 con MIME y Cache-Control exactos (AWS CLI)

```bash
BUCKET="s3://mi-bucket-geo"

aws s3 cp robots.txt "$BUCKET/robots.txt" \
  --content-type "text/plain; charset=utf-8" \
  --cache-control "public, max-age=300"

aws s3 cp sitemap.xml "$BUCKET/sitemap.xml" \
  --content-type "application/xml; charset=utf-8" \
  --cache-control "public, max-age=3600"

aws s3 cp llms.txt "$BUCKET/llms.txt" \
  --content-type "text/plain; charset=utf-8" \
  --cache-control "public, max-age=1800"

aws s3 cp llms-full.txt "$BUCKET/llms-full.txt" \
  --content-type "text/plain; charset=utf-8" \
  --cache-control "public, max-age=1800"

aws s3 cp .well-known/agent.json "$BUCKET/.well-known/agent.json" \
  --content-type "application/json; charset=utf-8" \
  --cache-control "public, max-age=3600"
```

### Paso B — CloudFront Function (`viewer-request`) para directorios limpios sin romper `/.well-known/`

```javascript
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  // No reescribir archivos de descubrimiento ni extensiones explícitas
  if (
    uri === '/robots.txt' ||
    uri === '/sitemap.xml' ||
    uri === '/llms.txt' ||
    uri === '/llms-full.txt' ||
    uri.startsWith('/.well-known/')
  ) {
    return request;
  }

  if (uri.endsWith('/')) {
    request.uri += 'index.html';
  } else if (!uri.includes('.')) {
    request.uri += '/index.html';
  }

  return request;
}
```

### Paso C — Behavior dedicado para `/.well-known/*` + Response Headers Policy + WAF
- Crea un **Cache Behavior** específico con Path Pattern `/.well-known/*` y asígnale una **Response Headers Policy** con `Access-Control-Allow-Origin: *` y `Access-Control-Allow-Methods: GET, HEAD, OPTIONS`.
- Si usas **AWS WAF**, revisa las reglas gestionadas (`AWSManagedRulesBotControlRuleSet` o reglas de Rate Limiting) para no bloquear `ChatGPT-User`, `Claude-User`, `OAI-SearchBot` ni `PerplexityBot`.
- Tras cada despliegue, invalida el edge:
  ```bash
  aws cloudfront create-invalidation \
    --distribution-id E1234567890ABC \
    --paths "/robots.txt" "/sitemap.xml" "/llms.txt" "/llms-full.txt" "/.well-known/agent.json" "/"
  ```

---

## 4. GitHub Pages

Patrón exacto verificado en producción en `fenix.ninja` y `geo.fenix.ninja`.

### Archivos obligatorios en la raíz del repositorio

1. **`CNAME`** (una sola línea con el dominio o subdominio):
   ```text
   geo.fenix.ninja
   ```
2. **`_config.yml`** (sin archivo `.nojekyll`):
   ```yaml
   include:
     - ".well-known"
   exclude:
     - "README.md"
     - "docs"
   ```
   - `include: [".well-known"]` fuerza a Jekyll a publicar `/.well-known/agent.json` en lugar de devolver `404`.
   - `exclude: ["README.md", "docs"]` evita `Liquid Exception` si tu documentación Markdown contiene ejemplos de Liquid de Shopify (`{% ... %}`) o Vue/Jinja (`{{ ... }}`).

3. **Configuración DNS para subdominio (`geo.fenix.ninja`):**
   ```text
   Tipo: CNAME
   Nombre: geo
   Destino: fenixninja.github.io.
   ```
   Para dominio apex (`fenix.ninja`), usa los registros `A` oficiales de GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) o CNAME flattening si tu proveedor DNS lo soporta.

4. **Verificación tras el push:**
   ```bash
   curl -i https://geo.fenix.ninja/.well-known/agent.json
   curl -i https://geo.fenix.ninja/llms.txt
   ```

---

## 5. Nginx

Configuración directa para servidor Nginx con TLS, compresión, CORS para `.well-known/`, codificación UTF-8 garantizada y redirección canónica sin perder cabeceras.

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name geo.tu-dominio.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name geo.tu-dominio.com;

    ssl_certificate     /etc/letsencrypt/live/geo.tu-dominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/geo.tu-dominio.com/privkey.pem;

    root /var/www/ai-discovery-guide;
    index index.html;
    charset utf-8;

    # Evitar bloqueo accidental por User-Agent en reglas heredadas y servir .well-known/
    location ^~ /.well-known/ {
        default_type application/json;
        add_header Access-Control-Allow-Origin "*" always;
        add_header Access-Control-Allow-Methods "GET, HEAD, OPTIONS" always;
        add_header Cache-Control "public, max-age=3600" always;
        try_files $uri =404;
    }

    location = /llms.txt {
        default_type text/plain;
        add_header Access-Control-Allow-Origin "*" always;
        add_header X-Robots-Tag "all" always;
        add_header Cache-Control "public, max-age=1800" always;
        try_files $uri =404;
    }

    location = /llms-full.txt {
        default_type text/plain;
        add_header Access-Control-Allow-Origin "*" always;
        add_header X-Robots-Tag "all" always;
        add_header Cache-Control "public, max-age=1800" always;
        try_files $uri =404;
    }

    location = /robots.txt {
        default_type text/plain;
        add_header Cache-Control "public, max-age=300, must-revalidate" always;
        try_files $uri =404;
    }

    location = /sitemap.xml {
        default_type application/xml;
        add_header Cache-Control "public, max-age=3600" always;
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Validación y recarga segura en Nginx
```bash
sudo nginx -t && sudo systemctl reload nginx
```
> **Ojo con `add_header` en Nginx:** recuerda que definir `add_header` dentro de un bloque `location` anula los `add_header` heredados del bloque `server`. Si tienes cabeceras de seguridad globales (`Strict-Transport-Security`, `X-Content-Type-Options`), inclúyelas mediante un `include snippets/security-headers.conf;` dentro de cada `location` relevante.

---

## 6. Caddy

Caddy gestiona HTTPS automático (Let's Encrypt / ZeroSSL) y permite expresar reglas limpias de descubrimiento por ruta en muy pocas líneas.

### `Caddyfile` completo

```caddyfile
# Redirección canónica desde dominio heredado
antiguo.tu-dominio.com {
    redir https://geo.tu-dominio.com{uri} permanent
}

geo.tu-dominio.com {
    root * /var/www/ai-discovery-guide
    encode zstd gzip

    @wellknown path /.well-known/agent.json
    handle @wellknown {
        header Content-Type "application/json; charset=utf-8"
        header Access-Control-Allow-Origin "*"
        header Access-Control-Allow-Methods "GET, HEAD, OPTIONS"
        header Cache-Control "public, max-age=3600"
        file_server
    }

    @llmstxt path /llms.txt /llms-full.txt
    handle @llmstxt {
        header Content-Type "text/plain; charset=utf-8"
        header Access-Control-Allow-Origin "*"
        header X-Robots-Tag "all"
        header Cache-Control "public, max-age=1800"
        file_server
    }

    @robots path /robots.txt
    handle @robots {
        header Content-Type "text/plain; charset=utf-8"
        header Cache-Control "public, max-age=300, must-revalidate"
        file_server
    }

    handle {
        file_server
    }
}
```

> **Importante (TLS / ACME HTTP-01):** limita siempre el matcher a `/.well-known/agent.json` (o a extensiones `*.json`) y nunca uses `/.well-known/*` con `Content-Type: application/json` forzado. Caddy utiliza `/.well-known/acme-challenge/*` de forma interna para emitir y renovar certificados TLS mediante HTTP-01; sobrescribir cabeceras o capturar todo `/.well-known/*` puede romper la renovación automática de HTTPS.

### Validación y recarga
```bash
caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
```

---

## 7. WordPress

En WordPress los problemas más frecuentes son:
1. **`robots.txt` virtual sobrescrito** por Yoast SEO / RankMath o ignorado si creas un `robots.txt` físico sin controlarlo.
2. **Plugins de seguridad** (Wordfence, iThemes/Solid Security, Sucuri) bloqueando `ChatGPT-User`, `Claude-User` o peticiones sin cookies a `/.well-known/agent.json`.
3. **Servidores Apache/LiteSpeed** bloqueando directorios ocultos (`/.well-known`) por reglas `.htaccess` restrictivas (`RewriteRule "(^|/)\." - [F]`).

### Paso A — Añadir bots de IA al `robots.txt` dinámico de WordPress (sin conflicto con Yoast/RankMath)

Añade este snippet en un mu-plugin (`wp-content/mu-plugins/ai-discovery.php`) para extender el `robots.txt` generado por WordPress:

```php
<?php
/**
 * Plugin Name: AI Discovery (SEO + AEO + GEO)
 * Description: Extiende robots.txt para crawlers/agentes de IA y expone /llms.txt, /llms-full.txt y /.well-known/agent.json si no existen como archivos físicos.
 */

if (!defined('ABSPATH')) {
    exit;
}

add_filter('robots_txt', function ($output, $public) {
    if ('0' === (string) $public) {
        return $output;
    }

    $ai_rules = "\n# AI Discovery Policy\n"
        . "# LLMs: " . home_url('/llms.txt') . "\n"
        . "# LLMs Full: " . home_url('/llms-full.txt') . "\n\n"
        . "User-agent: GPTBot\nAllow: /\n\n"
        . "User-agent: OAI-SearchBot\nAllow: /\n\n"
        . "User-agent: ChatGPT-User\nAllow: /\n\n"
        . "User-agent: ClaudeBot\nAllow: /\n\n"
        . "User-agent: Claude-User\nAllow: /\n\n"
        . "User-agent: PerplexityBot\nAllow: /\n\n"
        . "User-agent: Google-Extended\nAllow: /\n";

    return $output . $ai_rules;
}, 99, 2);

// Opcional: añadir enlaces <link rel="alternate"> hacia llms.txt en <head>
add_action('wp_head', function () {
    echo '<link rel="alternate" type="text/plain" title="LLMs.txt" href="' . esc_url(home_url('/llms.txt')) . '">' . "\n";
    echo '<link rel="alternate" type="text/plain" title="LLMs Full Dossier" href="' . esc_url(home_url('/llms-full.txt')) . '">' . "\n";
}, 5);
```

### Paso B — Permitir `/.well-known/agent.json` en Apache (`.htaccess`) y colocar archivos estáticos
Si subes `llms.txt`, `llms-full.txt` y `.well-known/agent.json` a la raíz pública (`public_html/`), asegúrate en `.htaccess` de permitir `.well-known` y fijar UTF-8 + CORS:

```apache
# Permitir .well-known aunque exista bloqueo de dotfiles
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteRule ^\.well-known/ - [L]
</IfModule>

<FilesMatch "^(llms|llms-full)\.txt$">
  ForceType "text/plain; charset=utf-8"
  Header set Access-Control-Allow-Origin "*"
</FilesMatch>

<Files "agent.json">
  ForceType "application/json; charset=utf-8"
  Header set Access-Control-Allow-Origin "*"
</Files>
```

### Paso C — Revisar plugins de seguridad
- En **Wordfence → Firewall → Blocking / Rate Limiting**: verifica en *Live Traffic* que no esté bloqueando los rangos/UAs de OpenAI (`OAI-SearchBot`, `ChatGPT-User`), Anthropic (`ClaudeBot`, `Claude-User`) o Perplexity.

---

## 8. Shopify

Shopify es una plataforma SaaS cerrada donde **no puedes subir archivos arbitrarios directamente a la raíz** (`/llms.txt` o `/.well-known/agent.json`) vía FTP. Sin embargo, sí puedes controlar `robots.txt`, el HTML (`theme.liquid`) y exponer `/llms.txt` y `/.well-known/agent.json` mediante **URL Redirects + Files CDN**, **Shopify App Proxy** o un **proxy/worker en el edge**.

### Paso A — Personalizar `templates/robots.txt.liquid` en el tema
En Shopify Admin → *Online Store → Themes → Edit code* → añade la plantilla `templates/robots.txt.liquid`:

```liquid
# Shopify AI Discovery (SEO + AEO + GEO)
# LLMs: {{ shop.url }}/llms.txt

{%- for group in robots.default_groups -%}
  {{- group.user_agent -}}

  {%- for rule in group.rules -%}
    {{- rule -}}
  {%- endfor -%}

  {%- if group.sitemap != blank -%}
    {{ group.sitemap }}
  {%- endif -%}
{%- endfor -%}

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /
```

### Paso B — Exponer `/llms.txt`, `/llms-full.txt` y `/.well-known/agent.json` en Shopify
Tienes dos vías reales en producción:

1. **Vía rápida sin infraestructura externa (Shopify Files + URL Redirects):**
   - Sube `llms.txt` y `agent.json` en *Content → Files* (obtendrás URLs `https://cdn.shopify.com/s/files/.../llms.txt`).
   - En *Online Store → Navigation → View URL redirects*, crea redirecciones `301` desde `/llms.txt` y `/llms-full.txt` hacia la URL de *Shopify Files*.
   - *Limitación:* la ruta `/.well-known/` puede estar reservada por Shopify para Apple Pay / Passkeys; además, algunos agentes esperan `200 OK` directo en `/llms.txt` sin salto de dominio a `cdn.shopify.com`.
2. **Vía limpia recomendada (`200 OK` directo en el dominio principal):**
   - Usa un **Shopify App Proxy** (ruta `/apps/ai-discovery/...` o subruta) o sitúa un **edge proxy / Worker** (Cloudflare Worker, Fastly o CloudFront delante de un dominio custom) que intercepte únicamente `GET /llms.txt`, `GET /llms-full.txt` y `GET /.well-known/agent.json` respondiendo `200 OK` con el MIME exacto y delegando el resto del tráfico ecommerce a `shops.myshopify.com`.

### Paso C — Añadir descubrimiento y `JSON-LD` en `layout/theme.liquid`

```liquid
<link rel="canonical" href="{{ canonical_url }}">
<link rel="alternate" type="text/plain" title="LLMs.txt" href="{{ shop.url }}/llms.txt">
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "{{ shop.url }}/#organization",
  "name": {{ shop.name | json }},
  "url": {{ shop.url | json }},
  "description": {{ shop.description | default: page_description | json }}
}
</script>
```

---

## 9. Verificación final común tras aplicar cualquier playbook

```bash
DOMAIN="https://tu-dominio.com"
curl -sSI "$DOMAIN/robots.txt"
curl -sSI "$DOMAIN/llms.txt"
curl -sSI "$DOMAIN/.well-known/agent.json"
curl -sSI -A "ChatGPT-User/1.0" "$DOMAIN/"
curl -sSI -A "Claude-User/1.0" "$DOMAIN/"
```
