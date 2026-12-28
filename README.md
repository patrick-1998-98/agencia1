# Qook Agency — sitio web

Sitio de Qook, construido con
**Astro 7 + TypeScript strict + Tailwind CSS 4**. Código
mantenible, formularios que funcionan de verdad, headers de seguridad y SEO corregido.

---

## Requisitos

- Node.js **22.12+** (probado con 24)
- npm 10+

## Puesta en marcha

```bash
npm ci                 # instala dependencias exactas del lockfile
cp .env.example .env   # completá las variables (ver abajo)
npm run dev            # http://localhost:4321
```

| Script                                 | Qué hace                                                                       |
| -------------------------------------- | ------------------------------------------------------------------------------ |
| `npm run dev`                          | Servidor de desarrollo con recarga en caliente                                 |
| `npm run build`                        | `astro check` (tipos) + build para Vercel en `.vercel/output/`                 |
| `npm run lint`                         | ESLint (TypeScript + Astro)                                                    |
| `npm run format` / `format:check`      | Prettier (con orden de clases de Tailwind)                                     |
| `node tools/generate-brand-assets.mjs` | Regenera `public/og-image.jpg`, `public/favicon.ico` y `public/apple-icon.png` |

> La CSP no se aplica en `npm run dev` (limitación de Vite). Se aplica en los deploys de Vercel (también en los de preview).
>
> Astro 7 permite un solo `astro dev` por proyecto; para levantar un segundo usá
> `VITE_CACHE_DIR=node_modules/.vite-2 npx astro dev --port 4322 --ignore-lock`.
> En Git Bash (Windows), anteponé `MSYS_NO_PATHCONV=1` al pasar rutas como `/faq` a los scripts de `tools/`.

## Variables de entorno

Todas están documentadas en [`.env.example`](.env.example). Ningún secreto vive en el código: se leen
con `astro:env` y el esquema está declarado en `astro.config.mjs`.

| Variable                                             | Obligatoria       | Uso                                                                                                      |
| ---------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                                           | recomendada       | Origen canónico (canonical, Open Graph, sitemap). Default `https://qook.agency`                          |
| `RESEND_API_KEY`                                     | sí, en producción | Envío de los formularios por email ([Resend](https://resend.com))                                        |
| `CONTACT_TO_EMAIL`                                   | sí, en producción | Bandeja que recibe los leads                                                                             |
| `CONTACT_FROM_EMAIL`                                 | sí, en producción | Remitente verificado en Resend                                                                           |
| `PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | no                | Activa Cloudflare Turnstile en los formularios (si faltan, se usa honeypot + tiempo mínimo + rate limit) |

---

## Estructura

```
├── public/                  Archivos servidos tal cual (fuentes WOFF2, favicon, og-image, frames de la promo)
├── vercel.json              Config de Vercel: headers de seguridad, caché, URLs limpias
├── tools/                   Scripts de mantenimiento (comparación visual, assets de marca)
└── src/
    ├── assets/images/       Imágenes optimizadas por astro:assets (AVIF/WebP + srcset)
    ├── components/
    │   ├── layout/          Header, Footer, Seo, ThemeToggle, PageTransition, AdminPromo
    │   ├── ui/              Piezas genéricas: Icon, Section, SocialLinks
    │   ├── sections/        Secciones compartidas entre páginas: PageHero, CtaBanner, ServicesGrid, PortfolioCarousel
    │   └── <área>/          Componentes propios de cada área (home, services, portfolio, faq, contact, admin, legal)
    ├── content/             CONTENIDO EDITABLE (YAML/JSON) + esquemas por área en content/collections/
    ├── content.config.ts    Registro de colecciones
    ├── data/                Datos globales: site.ts (marca, nav, redes), sitemap.ts, admin/
    ├── icons/               Íconos SVG (se usan con <Icon name="…" />)
    ├── layouts/             BaseLayout (sitio) y AdminLayout (demo admin)
    ├── lib/                 Lógica pura y testeable (validación/sanitizado/rate limit del formulario)
    ├── pages/               Rutas (mismas URLs que el sitio original) + api/ + sitemap.xml + robots.txt
    ├── scripts/             TypeScript de cliente (tema, reveal on scroll, transición de página…)
    └── styles/global.css    Design tokens (colores claro/oscuro, tipografía, animaciones) y base
```

## Cómo editar el contenido

No hace falta tocar componentes para cambiar textos, listados o imágenes:

| Quiero cambiar…                                                                            | Archivo                                                                                                                                                     |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Email, redes, links del nav/footer, nombre de marca                                        | `src/data/site.ts`                                                                                                                                          |
| Título SEO, descripción, hero y CTA final de una página                                    | `src/content/pages/<página>.yaml`                                                                                                                           |
| Políticas legales                                                                          | `src/content/legal/{privacy,terms,cookies}.yaml`                                                                                                            |
| Textos de cada sección (stats, proceso, beneficios, pricing, ROI, "How the studio works"…) | `src/content/sections/<sección>.yaml` (un archivo por bloque; ej. `home-stats.yaml`, `pricing.yaml`)                                                        |
| Servicios (tarjetas + páginas `/services/<slug>`)                                          | `src/content/services/<slug>.yaml` — `order` define el orden                                                                                                |
| Testimonios                                                                                | `src/content/testimonials/<persona>.yaml` (avatar en `src/assets/images/testimonials/`)                                                                     |
| Casos de estudio del portfolio                                                             | `src/content/portfolio/<slug>.yaml` — un archivo nuevo crea la página y la suma al carrusel y al sitemap; textos de la página `/portfolios` en `_page.yaml` |
| Preguntas frecuentes                                                                       | `src/content/faq/faq-page.yaml` (página FAQ) y `contact-quick-answers.yaml` (bloque de /contact)                                                            |
| Textos de los formularios de contacto (pasos, presupuestos, servicios, link de agenda)     | `src/content/contact/contact.yaml`                                                                                                                          |
| Datos de la demo admin                                                                     | `src/data/admin/sample.json` y `config.ts`                                                                                                                  |
| Colores, tipografía, radios, animaciones                                                   | `src/styles/global.css` (tokens en `:root` / `.dark` y `@theme`)                                                                                            |

Las colecciones están tipadas con Zod: si falta un campo o una imagen no existe, `npm run build` falla con
un mensaje claro. Las imágenes se referencian con rutas relativas (`../../assets/images/...`) y Astro las
convierte a AVIF/WebP con `width`/`height` explícitos y `srcset`.

## Formularios de contacto

`POST /api/contact` (ruta on-demand; el resto del sitio es estático):

1. Comprobación de origen (Astro `security.checkOrigin`) y límite de tamaño del cuerpo.
2. Rate limiting por IP (ventana deslizante en memoria).
3. Anti-spam: honeypot + tiempo mínimo de llenado + Cloudflare Turnstile opcional.
4. Validación con Zod por tipo de formulario, recorte de longitud y sanitizado (caracteres de control,
   escape de HTML en el email).
5. Envío por Resend; responde `{ ticket }`. Sin JavaScript, el formulario clásico funciona con un POST
   normal y redirección.

> En Vercel el rate limit en memoria no se comparte entre instancias de la función: solo frena ráfagas
> contra una instancia caliente. Con el tráfico actual alcanza junto con el honeypot; la mejora es
> activar Turnstile (o mover el límite a Upstash Redis).

## Seguridad

- **CSP por página** generada por Astro con hashes SHA-256 de cada script (sin `unsafe-inline` en
  `script-src`); se envía como header HTTP. Incluye `frame-ancestors 'none'`, `object-src 'none'`,
  `base-uri 'self'`, `form-action 'self'`. Turnstile se agrega solo si está configurado.
- `vercel.json` agrega `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy` y `Cross-Origin-Opener-Policy` a todas las respuestas.
- Sin dependencias de runtime de terceros en el cliente (ni React, ni GSAP, ni analytics).
- `npm audit`: 0 vulnerabilidades.

## Deploy (Vercel)

El sitio se despliega en Vercel con `@astrojs/vercel`: las páginas son estáticas y `/api/contact` y
`/contacto/enviado` corren como una Vercel Function.

1. En Vercel: **Add New → Project**, importá este repositorio. El framework se detecta como Astro;
   el comando de build sale de [`vercel.json`](vercel.json) (`npm run build`).
2. Cargá las variables de entorno (ver tabla de arriba) en **Settings → Environment Variables**, para
   _Production_ y _Preview_: `SITE_URL`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` y,
   si usás Turnstile, `PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY`. `SITE_URL` y
   `PUBLIC_TURNSTILE_SITE_KEY` se leen al compilar: si cambian, hay que volver a desplegar.
3. En **Settings → Domains** agregá `qook.agency` y `www.qook.agency` (uno redirige al otro).

Qué hace cada pieza:

- **`astro.config.mjs`**: adaptador, redirecciones de URLs viejas (301), `allowedDomains`
  (`qook.agency`, `www.qook.agency`, `*.vercel.app`) y la CSP.
- **`vercel.json`**: headers de seguridad para todas las respuestas, CSP de respaldo para la API y los
  archivos estáticos, caché (`/fonts/` un año, `/videos/` e íconos un día; `/_astro/` un año
  `immutable` lo pone el adaptador) y normalización de URLs: `cleanUrls` (`.html` e `/index` → URL
  limpia) y `trailingSlash: false` (barra final → sin barra).
- **`tools/vercel-postbuild.mjs`**: corre después de `astro build` y copia la CSP de la página 404 a
  la ruta que sirve el 404 para URLs desconocidas, así ninguna página sale sin CSP.

Para probar el build: `npm run build` genera `.vercel/output/` (la configuración de rutas y headers
queda en `.vercel/output/config.json`). `vercel build` hace lo mismo pero necesita el proyecto
vinculado (`vercel link`) y, en Windows, permisos para crear symlinks (modo desarrollador).

> ⚠️ El dominio canónico es `https://qook.agency`. Registralo y apuntalo a Vercel antes de publicar;
> si no, Google no consolida el posicionamiento en ninguna URL.

## Pendientes que dependen de vos

Contenido heredado del sitio original que es placeholder o requiere una decisión:

- **Dominio**: registrar `qook.agency` y apuntarlo a Vercel (`SITE_URL` ya lo usa).
- **Email público**: `[EMAIL]` (en `src/data/site.ts` y en los textos legales) es un placeholder.
- **Link de agenda**: los formularios ofrecen "Book a call" a `cal.com/your-studio/intro` (placeholder, en `src/content/contact/contact.yaml`).
- **Live preview del demo admin**: abre `flux-theme.online` (sitio externo) en una pestaña nueva — decidir si se mantiene.
- **Redes**: los links apuntan a `instagram.com`, `twitter.com` y `behance.net` genéricos, no a perfiles.
- **Videos de portfolio**: siguen alojados en `cdn.dribbble.com` (9–17 MB c/u). Para no depender de Dribbble, subirlos a un storage propio/CDN y actualizar las URLs y `media-src` de la CSP.
- **Accesibilidad opcional**: Lighthouse marca `target-size` en el link "Behance" del footer (queda pegado a la fila de íconos, igual que en el original). Se resuelve separando 8 px esa fila (`pt-2`), lo que cambia levemente el diseño.
