# New Leben React

Real estate landing page for **New Leben** — a premium property development brand.  
Built with React 19, Vite 6, Redux Toolkit, Bootstrap 5, GSAP, and Motion.

---

## 🌐 Entornos y Sitios Oficiales

| Entorno / Rol | URL | Descripción |
|---|---|---|
| **Producción — Web Principal** | <https://ileben.cl> (o <https://leben.cl>) | Sitio web institucional y fichas de proyecto en producción |
| **Producción — Sitio Ventas** | <https://sale.ileben.cl> | Plataforma de cotización, ventas y reserva online en producción |
| **Producción — Panel Admin** | <https://admin.ileben.cl> | Panel administrativo Filament y API backend en producción |
| **Desarrollo / Staging — Web** | <https://test.ileben.cl> | Sitio web y fichas de proyecto en entorno de desarrollo/pruebas |
| **Desarrollo / Local** | `http://localhost:5173` (front) / `http://localhost:8000` (back) | Entorno local de desarrollo |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 19 + Vite 6 |
| **State** | Redux Toolkit (`@reduxjs/toolkit` + `react-redux`) |
| **Routing** | React Router DOM 7 |
| **Styling** | SCSS + Bootstrap 5.3 (custom variable overrides) |
| **Animation** | GSAP + ScrollTrigger, Motion (formerly Framer Motion) |
| **Lightbox** | Fancybox (`@fancyapps/ui`) |
| **Icons** | Animated pqoqubbw icons (Motion), Lucide React, Font Awesome 7 |

---

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Production build (lint + vite build)
npm run build:all

# Preview production build
npm run preview
```

---

## API Environments

| Entorno | Base URL | API Endpoint |
|---|---|---|
| **Producción** | `https://admin.ileben.cl/` | `https://admin.ileben.cl/api/v1` |
| **Desarrollo** | `https://dev.ileben.cl/` | `https://dev.ileben.cl/api/v1` |

---

## Cumplimiento Ley 21.719 (Chile) y Sistema de Cookies & Analítica Anónima

Este proyecto incorpora un sistema integral de consentimiento, bloqueo y privacidad adaptado a los estándares de la **Ley N° 21.719 sobre Protección de Datos Personales de Chile** (que crea la Agencia de Protección de Datos Personales - APDP) y directrices de SERNAC.

### 1. El Principio de Anonimato y Prevención de Pérdida de Datos
La Ley 21.719 estipula que la regulación de datos personales y consentimiento **no aplica a la información verdaderamente anónima o agregada**, ya que un dato que no identifica ni permite identificar a una persona natural no constituye un dato personal.

Para no perder la información estadística del tráfico y métricas del sitio web sin infringir la ley:
- **Google Consent Mode v2 (Cookieless Pings)**:
  - Cuando un usuario ingresa por primera vez o selecciona **"Aceptar solo esenciales"**, el estado de almacenamiento se inicializa en `analytics_storage: 'denied'` y la IP se anonimiza (`anonymize_ip: true`).
  - En este estado, Google Analytics **NO escribe ni lee cookies** en el navegador del usuario.
  - En su lugar, emite únicamente **pings anónimos sin identificadores persistentes**. Google procesa estos pings mediante **modelado conductual (Behavioral Modeling)** con aprendizaje automático para computar el volumen de visitas, sesiones, páginas vistas y tasas de rebote en los informes de GA4 de forma agregada.
  - **Resultado**: El negocio preserva la visibilidad analítica global del sitio web sin vulnerar la privacidad ni colocar cookies no autorizadas en el dispositivo del visitante.
- **Activación de Métricas Completas**:
  - Si el usuario pulsa **"Aceptar todas"** o activa Analítica en la configuración granular, `analytics_storage` pasa a `granted`, permitiendo la persistencia de cookies (`_ga`) y la atribución de recorridos completos.

### 2. Control de Publicidad y Meta Pixel (Opt-in Estricto)
A diferencia de la analítica que admite modelado anónimo agregado, la publicidad digital y el remarketing perfilan al usuario individual:
- **Meta Pixel (Facebook/Instagram)** y **Google Ads**:
  - Se configuran bloqueados por defecto (`fbq('consent', 'revoke')` y `ad_storage: 'denied'`).
  - El script del Meta Pixel **solo se inyecta en el DOM una vez que el usuario otorga consentimiento explícito** para la categoría de *Marketing y Publicidad*.
  - Si el usuario revoca su consentimiento posteriormente, se dispara `fbq('consent', 'revoke')` y se deniega `ad_storage` de inmediato.

### 3. Mecánica del Modal Bloqueante y Revocación
- **Bloqueo sin Cookie Wall Coactivo**: La pantalla se congela con un backdrop translúcido (`backdrop-filter: blur(8px)`) que desactiva el scroll del `body` e impide la navegación hasta que el usuario tome una acción informada.
- **Opciones Simétricas**: "Aceptar solo esenciales" (desbloquea la web de inmediato con solo cookies técnicas) y "Aceptar todas" poseen idéntica relevancia visual, respetando la prohibición de dark patterns.
- **Revocación en 1 Clic**: Un botón flotante inferior permanente (`#lb-cookie-trigger`) permite al usuario cambiar de opinión o retirar su autorización en cualquier momento con la misma facilidad con que la otorgó.
- **Página Informativa Dedicada**: Ruta `/cookies` (alias `/politica-de-cookies`) con el detalle de la empresa responsable (Inmobiliaria Cenit Ltda.), derechos ARCOP-B, transferencias internacionales y canales de contacto.

### 4. Configuración en `.env.local`
Para conectar tus cuentas oficiales de analítica y pauta publicitaria:
```env
# Tracking & Analytics (Opcional - dejar vacío en desarrollo si no se requiere)
VITE_GA_ID=G-XXXXXXXXXX
VITE_META_PIXEL_ID=123456789012345
```

### 5. Pop-up de Avisos para Ocasiones Especiales (Feriados / Cierres)
El sistema incluye un modal minimalista nativo de Bootstrap 5 ([`AnnouncementModal.jsx`](src/components/announcement/AnnouncementModal.jsx)) para comunicar horarios festivos, cierres de sucursales o comunicados importantes:
- **Secuencia de aparición**: Solo se despliega tras finalizar la carga de la web (`isLoaded: true`) y tras resolver el consentimiento de cookies (`hasInteracted: true` y modal de cookies cerrado).
- **Frecuencia por sesión**: Se muestra una sola vez por sesión del navegador mediante `sessionStorage`.
- **Configuración centralizada en [`src/data/announcementData.js`](src/data/announcementData.js)**:
  ```javascript
  export const announcementConfig = {
    enabled: true,                       // true para mostrar el aviso, false para apagarlo
    id: 'aviso-atencion-especial-2026',  // Al cambiar el ID, vuelve a mostrarse en una nueva sesión
    title: 'Horario Especial de Atención',
    message: 'Informamos a nuestros clientes e inversionistas...',
    buttonText: 'Entendido',
  }
  ```

---

## Project Structure

```
src/
├── App.jsx                     # Routes, layout shell, lazy pages
├── main.jsx                    # Entry point (React + Redux + Router)
│
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx          # Fixed nav with hamburger dropdown
│   │   └── Footer.jsx          # Footer with social links + badges
│   │
│   ├── sections/               # Home & section components
│   │   ├── Hero.jsx            # Hero banner with GSAP animations
│   │   ├── HeroShell.jsx       # Reusable base shell for all hero headers
│   │   ├── Diferenciadores.jsx # Search + value props
│   │   ├── Testimonials.jsx    # Client testimonials carousel
│   │   ├── CTASection.jsx      # Call-to-action band
│   │   ├── VideosSection.jsx   # Video showcase
│   │   ├── ProjectOfMonthSection.jsx
│   │   ├── ProjectFeatureSection.jsx # Reusable INN project/media block
│   │   ├── CarouselNav.jsx      # External carousel navigation
│   │   ├── Recorridos360.jsx    # 360 tour iframe tabs
│   │   ├── InteriorismoSection.jsx   # Designer interior cards & showcase
│   │   └── VideoTextSection.jsx      # Video + text banner
│   │
│   ├── proyecto/               # Project detail page components
│   │   ├── ProjectHero.jsx     # Project hero banner
│   │   ├── ProjectOverview.jsx # Summary + key stats
│   │   ├── ProjectTabs.jsx     # Sticky tab navigation
│   │   ├── SpacesGallery.jsx   # Gallery + interactive amenities
│   │   ├── FloorPlans.jsx      # Floor plan display
│   │   ├── Vista360.jsx        # 360° view embed
│   │   ├── LocationSection.jsx # Map + surroundings
│   │   ├── AgentCard.jsx       # Agent with WhatsApp link
│   │   ├── TeamAgents.jsx      # Agent grid
│   │   ├── InnTeamAgents.jsx   # INN specific team & appointment scheduler
│   │   ├── Cotizador.jsx       # Project-level cotizador
│   │   ├── CotizadorForm.jsx   # Cotizador form fields
│   │   ├── RelatedProjects.jsx # Related projects table + "Cotizar" button
│   │   ├── Alternatives.jsx    # Alternative units
│   │   └── BottomGallery.jsx   # Bottom gallery strip
│   │
│   ├── icons/                  # Animated pqoqubbw icons (Motion-powered SVGs)
│   │   ├── animated-icon.jsx   # Factory: createAnimatedIcon
│   │   ├── home.jsx, bell.jsx, bot.jsx, star.jsx, send.jsx, phone.jsx
│   │   ├── mail.jsx, mail-check.jsx, shield-check.jsx, user-check.jsx
│   │   ├── flame.jsx, droplet.jsx, fan.jsx, shower-head.jsx
│   │   ├── cooking-pot.jsx, soup.jsx, washing-machine.jsx, clock.jsx
│   │   ├── calendar-check.jsx, map-pin.jsx, badge-percent.jsx
│   │   ├── award.jsx, frame.jsx, party-popper.jsx, sparkles.jsx
│   │   ├── layout-grid.jsx, message-circle.jsx
│   │   ├── concierge-bell.jsx, table.jsx, chef-hat.jsx, dumbbell.jsx
│   │   ├── waves-ladder.jsx, kayak.jsx, hot-tub.jsx   # espacios comunes INN
│   │   └── facebook.jsx, instagram.jsx, linkedin.jsx, whatsapp.jsx
│   │
│   ├── announcement/           # Holiday & special announcements pop-up
│   ├── cookies/                # Cookie consent banner & settings modal
│   ├── cotizador/              # Interactive apartment finder components
│   ├── ChatWidget.jsx          # Floating chat bubble
│   ├── Loader.jsx              # Full-screen initial loader
│   ├── PageLoader.jsx          # Suspense fallback spinner
│   ├── ProjectCard.jsx         # Reusable project listing card
│   ├── ProjectCardSkeleton.jsx # Skeleton loader (shimmer) for project cards
│   ├── ScrollAnim.jsx          # GSAP scroll animation wrapper
│   ├── SplitTitle.jsx          # Word-split text for GSAP reveals
│   └── TerrainErosionCarve.jsx # Procedural topographic canvas background
│
├── pages/
│   ├── ProyectoDetalle.jsx     # Project detail page (lazy)
│   ├── CotizadorGeneral.jsx    # Universal cotizador (/cotizador, lazy)
│   ├── Inn.jsx                 # INN project landing page (/inn-test, lazy)
│   ├── Brokers.jsx             # Brokers listing page (lazy)
│   ├── Invest.jsx              # Investor section & projects (/invest, lazy)
│   ├── Login.jsx               # Auth login page (lazy)
│   ├── Nosotros.jsx            # Institutional About page (/nosotros, lazy)
│   ├── Perfil.jsx              # Profile redirect (lazy)
│   ├── PerfilBroker.jsx        # Broker profile page (lazy)
│   ├── PerfilComprador.jsx     # Buyer profile page (lazy)
│   ├── StaticPage.jsx          # Dynamic institutional page renderer (lazy)
│   ├── CookiesPage.jsx         # Cookie policy & configuration page (lazy)
│   └── NotFound.jsx            # 404 page (lazy)
│
├── lib/
│   ├── apiFetch.js             # Centralized API fetch wrapper with in-flight deduplication, X-Api-Cache-Version sync, and cache invalidation
│   └── projectUtils.js         # API response mappers and helpers
│
├── store/
│   ├── store.js                # Redux Toolkit store config
│   └── slices/
│       ├── uiSlice.js          # isLoaded
│       ├── authSlice.js        # user, error
│       └── cookieSlice.js      # Ley 21.719 consent preferences & persistence
│
├── hooks/
│   ├── useGsapAnimations.js    # GSAP + ScrollTrigger hook
│   ├── useBsTooltips.js        # Init tooltips Bootstrap (data-bs-toggle="tooltip")
│   ├── usePageAssets.js        # CMS page loader (usePageState/usePageAssets), localStorage SWR cache, and per-page custom CSS/JS injection
│   └── useTrackingConsent.js   # Google Consent Mode v2 & Meta Pixel sync
│
├── data/
│   ├── announcementData.js     # Pop-up announcement config
│   ├── content.js              # Site content / images
│   ├── cookiesPageData.js      # Cookie declaration details & purposes
│   ├── invest.js               # Investment page stats & FAQ
│   ├── projects.js             # Project data
│   ├── staticPages.js          # Institutional static pages content & aliases
│   ├── brokers.js              # Broker data
│   └── users.js                # User data
│
└── styles/
    ├── main.scss               # Entry: imports Bootstrap + all components
    ├── global.scss             # Resets, fluid root font-size
    ├── variables.scss          # Design tokens (colors, breakpoints, etc.)
    ├── components/             # 19 SCSS partials:
    │                           #   _brokers, _chat-widget, _cookies, _cotizador-general,
    │                           #   _diferenciadores, _footer, _hero, _inn,
    │                           #   _inn-team-agents, _invest, _navbar, _not-found,
    │                           #   _perfil, _project-of-month, _proyecto-detalle,
    │                           #   _proyectos, _testimonials, _utilities, _videos
    └── vendor/
        └── _fancybox.scss      # Fancybox lightbox overrides
```

```
public/images/
├── logos/                       # Brand logos: Franke, MK, Paini, Hansgrohe
└── icons/                       # Functional SVG icons for INN controls
```

---

## Design System

### Colors (`src/styles/variables.scss`)

| Token | Value | Usage |
|---|---|---|
| `$lb-cream` | `#f5f2ed` | Page background |
| `$lb-dark` | `#1a1a1a` | Headings, dark sections |
| `$lb-red` | `#d44040` | Primary CTA, brand accent |
| `$lb-green` | `#1b5e4a` | Secondary, success, agent badges |
| `$lb-green-dark` | `#38473c` | CTA buttons |
| `$lb-footer` | `#1f1f1f` | Footer background |

### Typography

- **Primary font:** Lexend Deca (headings)
- **Secondary font:** Manrope (body text)
- **Fluid root:** `html { font-size: clamp(87.5%, 82% + 0.25vw, 100%) }`

### Breakpoints

Uses Bootstrap 5.3 default breakpoints via `@include bs.media-breakpoint-down(md)` mixin.
No custom breakpoint variables.

---

## Key Features

- **Lazy-loaded pages** with `Suspense` + `PageLoader` spinner fallback
- **Responsive navbar** with hamburger menu showing all links on mobile
- **Interactive SpacesGallery** — amenity icon buttons focus individual gallery slides
- **WhatsApp integration** on agent cards (`wa.me` links)
- **GSAP animations** — parallax, scroll reveals, hero motion
- **INN reusable sections** — project/media blocks with configurable backgrounds, slides, indicators, and logo highlights
- **INN 360 tours** — tabbed YouTube, Matterport, and La Nube 360 embeds with responsive viewers
- **INN carousel navigation** — external icon buttons select and scroll to the matching carousel item
- **Animated pqoqubbw icons** — Motion-powered SVG icons with hover states (replaces static Lucide icons in UI)
- **Fancybox lightbox** for galleries and location images
- **Fluid typography** via `clamp()` and rem-based sizing throughout
- **Cotizador general** (`/cotizador`) — asistente guiado (wizard) + selección directa de proyectos
- **Cotizador reutilizable** — `Cotizador.jsx` acepta `className` (clases extra para el `<section>`) y `selectedProject` (objeto proyecto con `name`/`comuna`): al pasar un proyecto, pre-selecciona comuna + proyecto en los filtros y desactiva el empty state. Componible con `externalPlanta` (pre-selección de planta específica)
- **Pre-selección de planta** — botón "Cotizar" en RelatedProjects navega a `/cotizador` con planta pre-seleccionada vía `location.state`
- **Skeleton loaders** — `ProjectCardSkeleton` con shimmer mientras cargan proyectos o plantas desde la API
- **Scroll suave** — auto-scroll a sección cotizador al llegar desde RelatedProjects o al cambiar modo wizard/directo
- **API-driven plantas** — Cotizador y RelatedProjects consumen `/api/v1/plantas?proyecto_id={id}` con filtros (tipología, producto, piso, planta)

---

## Build Commands

| Command | Description |
|---|---|
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Vite production build |
| `npm run build:all` | ESLint + Vite build (recommended) |
| `npm run lint` | ESLint check |
| `npm run preview` | Preview production build locally |

---

## API Integration (iLeben)

La página de Proyectos consume la API de iLeben (`dev.ileben.cl`). La API requiere:

1. **Bearer token** (Sanctum) en header `Authorization`
2. **Origin/Referer válido** — el middleware `token.origin` compara contra `authorized_url` del token

### Configuración

| Ambiente | API | authorized_url | Cómo funciona |
|---|---|---|---|
| **Dev (Vite)** | `dev.ileben.cl` | `test.ileben.cl` | Vite proxy en `vite.config.js` intercepta `/api/*` e inyecta headers |
| **Producción (cPanel)** | `dev.ileben.cl` | `test.ileben.cl` | `.htaccess` rutea `/api/*` → `api-proxy.php` (cURL) |

### Archivos clave

- **`vite.config.js`** — proxy dev con headers `Authorization`, `Origin`, `Referer`
- **`public/api-proxy.php`** — proxy PHP para producción (cURL a `dev.ileben.cl`), no requiere `mod_proxy`
- **`public/.htaccess`** — `RewriteRule ^api/(.*)$ api-proxy.php [L]` + SPA fallback
- **`src/pages/Proyectos.jsx`** — `fetch('/api/v1/proyectos')` (sin trailing slash, Laravel responde 301 con `/`)

### Notas

- El token debe crearse en el panel admin de Leben-site (`admin.ileben.cl` → API Tokens) con `authorized_url` correcta
- El endpoint es `/api/v1/proyectos` **sin slash final** — Laravel redirige 301 si lleva `/`
- `api-proxy.php` habilita `CURLOPT_FOLLOWLOCATION` como red de seguridad ante redirecciones
- Respuesta API: estructura paginada de Laravel (`{ data: [...], current_page, ... }`)
- Fuente: [`API_USAGE.md`](https://github.com/scooller/Leben-site/blob/main/API_USAGE.md) en Leben-site

---

## Caché de API, Invalidación Instantánea y Optimización de Carga

`src/lib/apiFetch.js` coordina la caché del frontend con el backend Laravel (`Leben-site`) para evitar datos obsoletos y saltos visuales al cargar:

- **Invalidación automática por versión (`X-Api-Cache-Version`)**:
  - Al iniciar, realiza handshake con `GET /api/v1/cache-version` y lee `X-Api-Cache-Version` en cada respuesta (reenviado por `public/api-proxy.php` junto con `ETag` y `Cache-Control: no-cache`).
  - Agrega `_cv=<version>` a los GET de `/api/*` para evitar respuestas viejas de navegador/CDN.
  - Si cambia la versión (por edición en Filament o botón **Borrar caché** del panel admin), limpia `sessionStorage` (`lb_api:*`), `localStorage` (`lb_page_cache:*`, `lb_hero_cache:*`, `lb_nav_*`) y cachés en memoria registradas con `registerCacheCleaner()` disparando `CACHE_INVALIDATED_EVENT`.
- **Opciones manuales para borrar caché**:
  1. Parámetro `?clear_cache=1` o `?fresh=1` en cualquier ruta (limpia caché local + meta-cache de `public/share.php` y remueve el parámetro de la URL).
  2. Atajo de teclado `Ctrl+Shift+K` (`Cmd+Shift+K` en macOS) para limpiar caché API y recargar.
  3. Botón flotante **Borrar caché** visible en entornos `dev`/`test`/`localhost` (`isDev`).
  4. Helper global `window.clearApiCache()` en consola.
- **Optimizaciones de carga y render**:
  - `fetchProjectsCatalog()` unifica las consultas del catálogo en `/api/v1/proyectos?perPage=100` (compartido entre Home, Cotizador, Invest, RelatedProjects y ProyectoDetalle).
  - `usePageState(slug)` centraliza carga y revalidación de páginas CMS (`Home`, `Invest`, `Nosotros`, `StaticPage`) evitando waterfalls y re-fetches duplicados.
  - `Navbar` y `Footer` cachean menús en `localStorage` (`lb_nav_*`) y se refrescan automáticamente al invalidarse el caché.
  - `ProjectCard` hace prefetch del chunk `ProyectoDetalle` y `/api/v1/proyectos/{slug}/content` en `hover`/`focus`; `ProyectoDetalle` renderiza `poster` inmediato en el hero y los listados muestran skeletons para evitar tirones de layout.
  - `public/share.php` usa TTL corto (120s) y `Cache-Control: no-cache` para no servir HTML o metadatos OG vencidos.

---

## AI Search Worker (`ai-search-tutorial/`)

Cloudflare Worker de **búsqueda semántica** sobre el catálogo real de iLeben.
Workers AI (embeddings `@cf/baai/bge-base-en-v1.5`) + similitud coseno.

### Endpoints

| Endpoint | Descripción |
|---|---|
| `GET /search?q=<texto>` | Búsqueda semántica sobre `/api/v1/proyectos`. Top 5 `{ id, slug, score }` |
| `GET /health` | Ping |

### Cómo funciona

- En el primer `/search` hace fetch a la API de iLeben (mismos headers que `api-proxy.php`: Bearer + `Origin`/`Referer` autorizados), genera embeddings de cada proyecto y cachea todo en memoria **10 min**
- Catálogo pequeño → fuerza bruta con coseno. `ponytail:` sobre ~1k docs, migrar a Vectorize (`env.VECTOR_INDEX.query`, mismo shape de respuesta)

### Configuración

- `wrangler.jsonc` vars: `API_BASE`, `AUTHORIZED_ORIGIN`
- Token local: `.dev.vars` con `API_TOKEN=...` (gitignored)
- Token producción: `npx wrangler secret put API_TOKEN`

```bash
cd ai-search-tutorial
npm run dev      # http://localhost:8787
npm run deploy   # requiere wrangler login + secret
```

Ejemplo: `http://localhost:8787/search?q=departamento frente al lago con piscina`

---

## Referencia de la API (iLeben)

Base URL versionada: `/api/v1`. Descubrimiento: `GET /api/v1` (OpenAPI JSON con paths, tags, esquema de seguridad).

### Seguridad y autenticación

| Capa | Detalle |
|---|---|
| **Bearer token** | Sanctum. Header `Authorization: Bearer {token}` |
| **token.origin** | Middleware que valida `Origin` / `Referer` / `X-Authorized-Url` contra `authorized_url` del token |
| **Login** | `POST /api/v1/login` con `{ email, password }` → retorna `{ user, token }` |

**Errores comunes de auth:**
- `401` Token de acceso requerido
- `401` Token de acceso inválido o expirado
- `403` La URL de origen no está autorizada para este token

### Rate limiting

| Endpoint | Límite |
|---|---|
| `POST /login` | 5/min |
| `POST /register` | 5/min |
| `POST /contact-submissions` | 10/min |

### Endpoints públicos (sin auth)

| Método | Ruta | Uso |
|---|---|---|
| `GET` | `/api/v1` | Descubrimiento OpenAPI |
| `GET` | `/api/v1/cache-version` | Versión actual del caché API para sincronización del cliente React |
| `GET` | `/api/v1/site-config` | Configuración del sitio (`SiteSetting::forFrontend`, incluye `cache_version`) |
| `GET` | `/api/v1/pages/{slug}` | Contenido dinámico CMS de página (hero, secciones WYSIWYG, SEO, CSS/JS) |
| `GET` | `/api/v1/menus` | Menús unificados de cabecera y footer |
| `GET` | `/api/v1/proyectos/{slugOrId}/content` | Ficha editorial canónica de proyecto |
| `GET` | `/api/v1/asesores` | Listado de asesores activos |
| `GET` | `/api/v1/brokers/portal` | Portal de brokers (alianzas, eventos y galerías) |
| `POST` | `/api/v1/contact-submissions` | Formulario de contacto |
| `GET` | `/api/v1/payments/public-status/{id}?token={uuid}` | Estado público de pago |

**Contacto** — body recomendado:
```json
{
  "channel": "sale",
  "fields": {
    "name": "Juan Pérez", "email": "juan@example.com",
    "message": "Quiero más información", "phone": "+56911111111",
    "proyecto": "torre-central", "comuna": "Santiago",
    "utm_source": "google", "utm_medium": "cpc", "utm_campaign": "invierno"
  },
  "turnstile_token": "token-si-configurado"
}
```

### Endpoints de catálogo (token.origin, sin auth:sanctum)

Requieren Bearer token válido + origen autorizado, pero no sesión de usuario.

| Método | Ruta | Uso |
|---|---|---|
| `GET` | `/api/v1/proyectos` | Listado de proyectos (paginado) |
| `GET` | `/api/v1/proyectos/{id}` | Detalle de proyecto |
| `GET` | `/api/v1/plantas` | Listado de plantas (paginado) |
| `GET` | `/api/v1/plantas/{id}` | Detalle de planta |
| `GET` | `/api/v1/plantas/filtros-ubicacion` | Regiones y comunas disponibles |
| `GET` | `/api/v1/plantas/proyecto/{slug}/unidad/{name}` | Planta por slug + nombre unidad |

**Filtros de proyectos:** `region`, `comuna`, `etapa`, `q`, `entrega_inmediata`, `tipo`, `perPage`, `fields`/`campos`, `include_plantas`, `include_asesores`

**Filtros de plantas:** `proyecto_id`/`project_id`, `salesforce_proyecto_id`, `project_slug`/`slug`, `comuna_slug`, `catalog_slug`, `comuna`, `provincia`, `region`, `programa`, `programa2`, `piso`, `orientacion`, `tipo_producto`, `entrega`, `disponible`/`available`, `is_active`, `evento_sale`, `min_precio`, `max_precio`, `perPage`, `page`

**Campos útiles en plantas:** `is_available`, `is_paid`, `precio_final`, `cover_image_url`, `interior_image_url`, `asesores`, `proyecto` (objeto anidado con `id`, `name`, `slug`, `comuna`, etc.)

**Ejemplo:**
```bash
curl "https://dev.ileben.cl/api/v1/plantas?proyecto_id=9&disponible=1" \
  -H "Authorization: Bearer TOKEN" \
  -H "Origin: https://test.ileben.cl"
```

### Endpoints protegidos (auth:sanctum + token.origin)

Requieren usuario autenticado + Bearer token + origen autorizado.

| Método | Ruta | Uso |
|---|---|---|
| `GET` | `/api/v1/me` | Usuario autenticado |
| `POST` | `/api/v1/logout` | Cerrar sesión |
| `GET` | `/api/v1/payment-gateways?plant_id={id}` | Pasarelas disponibles para planta |
| `POST` | `/api/v1/checkout` | Iniciar checkout |
| `GET` | `/api/v1/reservations/planta/{plantId}` | Estado de reserva de planta |
| `POST` | `/api/v1/reservations` | Crear reserva (`{ plant_id }`) |
| `DELETE` | `/api/v1/reservations/{sessionToken}` | Liberar reserva |
| `POST` | `/api/v1/payments` | Crear pago |
| `GET` | `/api/v1/payments` | Listar pagos |
| `GET` | `/api/v1/payments/{id}` | Detalle de pago |
| `POST` | `/api/v1/payments/{id}/manual-proof` | Subir comprobante manual (multipart, max 5MB) |

**Checkout** — body requerido:
```json
{
  "plant_id": 10, "quantity": 1, "gateway": "transbank",
  "name": "Juan Pérez", "email": "juan@example.com",
  "phone": "+56911111111", "rut": "12345678-5"
}
```
`gateway`: `transbank`, `mercadopago`, `manual`. Para `manual`, `session_token` es obligatorio.

**Reserva** — respuesta 201:
```json
{
  "reservation": {
    "id": 90, "session_token": "abc123...", "plant_id": 10,
    "status": "active", "expires_at": "2026-06-02T19:10:00Z",
    "remaining_seconds": 900
  }
}
```

### Webhooks y retornos de pasarelas (fuera de `/api/v1`)

Definidos en `routes/web.php`:

| Pasarela | Rutas |
|---|---|
| **Transbank** | `GET /payments/transbank/redirect`, `GET\|POST /payments/transbank/return` |
| **Mercado Pago** | `POST /payments/mercadopago/webhook`, `GET /payments/mercadopago/return` |
| **Resultado** | `GET /payments/success/{payment?}`, `GET /payments/failed/{payment?}`, `GET /payments/pending/{payment?}` |

---

## Errores conocidos / comunes

### GSAP ScrollTrigger mide alturas incorrectas en ProyectoDetalle

**Síntoma:** Las animaciones de scroll se disparan en posiciones equivocadas (antes o después de lo esperado), especialmente al llegar a Cotizador o secciones tardías.

**Causa:** `ProyectoDetalle` tiene muchas imágenes con `loading="lazy"`, que no disparan `load` hasta que el usuario hace scroll. El hook `useGsapAnimations` esperaba a que **TODAS** las imágenes cargaran antes de hacer `ScrollTrigger.refresh()`. Como las lazy nunca terminan, el refresh quedaba bloqueado.

**Fix:** El hook ahora hace `refresh()` inmediatamente (con debounce de 100ms) y re-refrescea por cada imagen que carga individualmente, sin bloquearse esperando el conjunto completo. `useGsapAnimations([project])` sigue pasando `project` como dependencia para re-ejecutar cuando cambia el contenido.

### `navigate()` llamado durante render

**Síntoma:** Warning: `Cannot update a component (BrowserRouter) while rendering a different component`.

**Causa:** Llamar `navigate('/ruta')` directamente en el cuerpo del componente (ej: `if (user) { navigate('/perfil'); return null }`).

**Fix:** Mover a `useEffect`:
```jsx
useEffect(() => { if (user) navigate('/perfil') }, [user, navigate])
if (user) return null
```

### SplitTitle con `overflow: hidden` desalinea el baseline

**Síntoma:** El texto animado con `SplitTitle` se ve ~6px más bajo que texto normal adyacente.

**Causa:** Los `<span class="lb-split-word">` usan `style="display: inline-block; overflow: hidden"`. El `overflow: hidden` cambia el baseline del inline-block al borde inferior del box en lugar del baseline del texto.

**Fix:** Remover `overflow: hidden` del inline style en `SplitTitle.jsx`. No es necesario — GSAP anima el span completo, no hay nada que recortar.

---

## Changelog

Para el historial completo de versiones y cambios recientes (v0.1.0 hasta v0.27.0), consulta [**CHANGELOG.md**](CHANGELOG.md).

All notable historical changes are documented below.
Dates in `YYYY-MM-DD` format.

---

### 2026-08-27 — Cotizador Reutilizable & UI Fixes
- `Cotizador.jsx` — nuevas props `className` y `selectedProject` para reutilizar el componente en cualquier página; `selectedProject` pre-selecciona comuna + proyecto en los filtros (modo universal) y bloquea el empty state
- Caption del mapa (`mapCaption`) movido a overlay sobre la imagen (abajo-izquierda) usando utilidades Bootstrap (`position-absolute start-0 bottom-0`)
- Intercambio de botones: "Compartir" pasa al `btn-group` junto a "Descargar Brochure"; "Vistas por piso de tu Dpto" toma su lugar en la columna izquierda
- `ActionButton` refactorizado a `<button>` reutilizable con `variant`, `className`, `onClick`, `iconRef` — Compartir ahora lo usa

### 2026-08-13 — Cotizador Fixes: Fancybox, GSAP Warnings, Gallery Separation

**Fixed**
- Bug: Fancybox no abría desde imagen grande del Cotizador — `new Fancybox(images, opts)` crea instancia pero no la muestra. Cambio a `Fancybox.show(images, opts)` (método estático, [API oficial](https://fancyapps.com/fancybox/api/methods/))
- Bug: Fancybox sin estilos en Cotizador — faltaba `import '@fancyapps/ui/dist/fancybox/fancybox.css'`. Container se creaba en DOM pero invisible (sin `position: fixed`, sin `z-index`, sin overlay)
- Bug: GSAP "target not found" en `ScrollAnim.jsx` — `el.children` vacío cuando `stagger > 0` generaba warning. Guard de early return si targets es array vacío
- Bug: GSAP "target not found" en `SplitTitle.jsx` — `querySelectorAll('.lb-split-word')` sin resultados cuando `text` vacío. Guard `words.length === 0` en `useEffect`
- Bug: loop infinito de re-renders (`Maximum update depth exceeded`) — `urlPlantaId` recalculado cada render como IIFE. Cambio a `useState(() => ...)` (calculado una vez en mount)
- Bug: URL con doble slash (`/cotizador//planta/22`) — `.replace(/\/$/, '')` en base path de `updateUrl` y `shareUrl`
- Bug: click en thumbnail cambiaba URL de planta — índices mezclados. Separación de `selected` (índice de planta, controla URL/detalles) e `imgIndex` (índice de imagen de galería, controla imagen principal)
- Bug: `ScrollAnim` interceptaba `onClick` del plan card — reemplazado wrapper `ScrollAnim as="div"` por `div` plano con `onClick={openGallery}`
- Bug: Fancybox abría múltiples instancias — guard `document.querySelector('.fancybox__container')` removido, `Fancybox.show()` maneja instancia única nativamente

**Changed**
- `openGallery` — removido `Fancybox.bind`, reemplazado por `onClick` manual con `Fancybox.show(images, { startIndex: imgIndex })`
- `MOCKUP_THUMBNAILS` — constante con 6 imágenes de fallback desde `/images/inn/planta/` para CotizadorGeneral
- `fetchPages(baseUrl)` — helper que deduplica loop de paginación
- Removido `comunaByProjectId` useMemo (API ya trae `proyecto.comuna`)
- Removidos 3 guards SSR `typeof window === 'undefined'` (SPA puro, innecesarios)
- Removido bloque `displayData.actions` muerto
- Removido `shareLabel` de `plantaToDetails`
- Removido prop `planta` de `CotizadorForm`
- `CotizadorForm` ahora recibe solo `show`, `onClose`, `thumbnails`

**Net: ~50 líneas removidas (ponytail audit)**

---

### 2026-08-11 — Cotizador General, Pre-selección de Plantas & UX

**Added**
- Página `CotizadorGeneral.jsx` (`/cotizador`) — hero + toggle asistente guiado/selección directa + grilla de proyectos
- `RelatedProjects` con botón "Cotizar" por fila — `navigate('/cotizador', { state: { planta, proyecto_id } })`
- Pre-selección automática: `useEffect` detecta `navProyectoId` desde `location.state`, busca match en `apiProjects`, setea `selectedProject` + `mode='directo'`
- `initialFilters` — useMemo que mapea `navPlanta` (programa, tipo_producto, piso, name) a filtros del Cotizador
- Skeleton loading fallback (`ProjectCardSkeleton` × 6) mientras espera match de proyecto al llegar desde RelatedProjects
- Spinner de carga en Cotizador mientras fetch de plantas (`/api/v1/plantas`) responde
- `useApiProjects()` hook reutilizable — fetch `/api/v1/proyectos` con manejo de errores
- `buildCotizadorData(p)` — template INN para estructurar datos del cotizador desde proyecto API

**Fixed**
- Bug: wizard aparecía en vez del cotizador al llegar desde RelatedProjects — guard `!navProyectoId` en render conditions de wizard + directo
- Bug: `navPlanta.proyecto_id` era `undefined` — la API de plantas no tiene campo plano `proyecto_id`, el ID vive en `proyecto.id` (objeto anidado). Fix: `location.state?.proyecto_id || navPlanta?.proyecto?.id` + `RelatedProjects` pasa `proyecto_id: data.apiId` explícitamente
- Bug: auto-select no re-disparaba al hacer click en "Cotizar" estando ya en `/cotizador` — `autoSelected` cambiado de `useRef(false)` a `useRef(null)` que guarda `navPlanta.id`, permitiendo re-trigger por planta distinta
- Bug: type mismatch number vs string en comparación de IDs — `String(p.id) === String(navProyectoId)`
- Dropdowns de filtros aparecían detrás de imagen con zoom — `z-index: 10` en `.lb-proj-det-cot-filters-col` (col-lg-8), `z-index: 1050` en `.lb-proj-det-filter-menu`
- Zoom de imagen de planta desbordaba el card — `overflow: hidden` + `border-radius` en `.lb-proj-det-cot-plan-card .lb-img-trigger`
- Layout de filtros roto — col-lg-8 usado como flex container; separado wrapper interno `.lb-proj-det-cot-filters` para flex
- Scroll no funcionaba al cambiar modo o llegar desde RelatedProjects — `sectionRef` + `scrollIntoView({ behavior: 'smooth' })` con `requestAnimationFrame`

**Changed**
- `RelatedProjects.jsx` — Link → `useNavigate`, texto "Ver proyecto" → "Cotizar", icono arrow-right
- Render conditions `CotizadorGeneral`: `{mode === 'wizard' && !selectedProject && !navProyectoId}` (3 guards: wizard, directo, loading fallback)
- SCSS `_proyecto-detalle.scss` — estilos completos de filtros, plan card, cot styles, loading state

**Build:** ✓ `build:all` — 2092 modules, ~6s

---

### 2026-08-04 — Code Cleanup & Debt Reduction

**Removed**
- `src/lib/utils.js` (`cn()` identity fn) — inlined `className` in 27 icon files
- Dead Redux state: `mobileMenuOpen`, `activeVistaTab` + their reducers
- Dead `markers` prop from `ScrollAnim` (never used in production)
- Dead `end` prop from `ScrollAnim` (never passed by callers)
- Dead class props (`className`, `classBody`, `classImg`, `classText`) from `AgentCard`
- Duplicate `gsap.registerPlugin(ScrollTrigger)` calls — centralized to `main.jsx`
- Footer `hoverOn`/`hoverOff` closure factories + 5 refs — CSS `:has()` handles hover
- `ProjectTabs` JS scroll listener — CSS `position: sticky` handles shadow
- `.lb-proj-det-tabs-stuck` class — merged into base `.lb-proj-det-tabs-bar`
- Dead SCSS: `$font-weights` map, `$lb-bp-*` vars, `.section` utility, duplicate rules

**Changed**
- `useGsapAnimations`: 4 refresh strategies → 1 (image load + timeout), fixed timeout leak
- `Navbar`: 3× duplicated link ternary → `Navlink` helper component
- `SplitTitle`: `.reduce()` nbsp interleaving → CSS `margin-right`
- All `@media (max-width: 768px)` → `@include bs.media-breakpoint-down(md)` across 10 SCSS files
- `ScrollAnim`: `once` default `false` → `true` (matching original intent)
- `useGsapAnimations`: single strategy (image load + timeout), fixed timeout leak

**Fixed**
- React key warnings: moved `key` to outer `.col` in `Testimonials` and `Proyectos`

**Net: -204 lines across SCSS + JS**

---

### 2026-08-04 — Mobile Optimization Pass

**Added**
- `PageLoader` component — spinner shown during `Suspense` page transitions (replaces blank `null` fallback)
- Main navigation links (Cotizar / Brokers / Clientes) now visible inside hamburger dropdown on mobile
- Divider between main links and section links in mobile dropdown
- Mobile breakpoints (`@media max-width: 768px`) across all component SCSS files

**Changed — Mobile Responsive**
- **Navbar:** Dropdown goes full-width on mobile, all links accessible
- **Hero:** Title/padding/border-radius use fluid `clamp()` — no more fixed `65px` font or `680px` min-height on small screens
- **Diferenciadores:** Search card switches from `position: absolute` to `static` on mobile; fixed-width containers (`900px`, `949px`, `626px`) become `100%`; background image dims to `opacity: 0.4` to improve text readability
- **CTA:** Fixed `700px` height → `min-height` with mobile padding; horizontal gradient → vertical on mobile
- **Videos:** Row stacks vertically (`flex-direction: column`) on mobile; all fixed widths → `100%`
- **Testimonials:** Fluid padding and border-radius via `clamp()`
- **Footer:** Fixed column `width: 230px` → `100%` on mobile
- **ChatWidget:** All dimensions converted to rem

**Changed — px → rem**
- Converted all meaningful `px` values to `rem` across **12 SCSS files**:
  `_navbar.scss`, `_hero.scss`, `_diferenciadores.scss`, `_testimonials.scss`, `_cta.scss`, `_videos.scss`, `_footer.scss`, `_chat-widget.scss`, `_search-filter.scss`, `_proyecto-detalle.scss`, `_proyectos.scss`
- `1px`/`2px` borders and `768px` media queries left as-is (standard practice)
- Added fluid root font-size: `html { font-size: clamp(87.5%, 82% + 0.25vw, 100%) }`

**Build:** ✓ `vite build` passes — 2076 modules, ~5.4s

---

### 2026-08-03 — Components & Features

**Added**
- `ProjectCard.jsx` — reusable card component using Bootstrap card system (`card-img-top`, `card-body`, `card-footer`)
- Interactive `SpacesGallery` — amenity icon buttons below gallery that focus individual slides
- WhatsApp links on `AgentCard` — avatar and phone wrapped in `wa.me` link
- Animated Lucide icon components with `startAnimation()` / `stopAnimation()` ref handles

**Changed**
- `Proyectos.jsx` — switched to Bootstrap `row row-cols-1 row-cols-md-2 row-cols-lg-3` grid for cards and value props
- `TeamAgents.jsx` — removed `w-50 mx-auto`, uses `row row-cols-1 row-cols-md-3 g-4`
- `ProyectoDetalle.jsx` — `flex-column flex-md-row` + `w-100` on CTA form
- CTA form layout responsive with Bootstrap flex utilities

**Fixed**
- Icon visibility: root cause was `animate={controls}` with no initial state. Fix: mount `useEffect` calling `stopAnimation()` + default color changed to `$lb-green`
- Mobile card overflow: root cause was `d-flex gap-4` with `flex-fill`. Fix: Bootstrap `row row-cols-*` system

---

### 2026-08-01 — Initial Scaffolding

**Added**
- React 19 + Vite 6 project setup
- Redux Toolkit store with `uiSlice` (mobileMenuOpen, isLoaded, activeFilter) and `projectSlice`
- SCSS architecture: `variables.scss`, `global.scss`, `main.scss` + component partials
- Bootstrap 5.3 integration with custom variable overrides
- GSAP + ScrollTrigger animation system (`useGsapAnimations` hook, `ScrollAnim` component)
- Full-screen `Loader` with GSAP fade-out tied to Redux `isLoaded`
- `ChatWidget` floating bubble
- Home page sections: Hero, Diferenciadores, Testimonials, CTA, Videos
- Lazy-loaded pages: Proyectos, ProyectoDetalle
- Fancybox integration for galleries
- Font Awesome 7 via jsdelivr CDN (correct `font/woff2` MIME type)
