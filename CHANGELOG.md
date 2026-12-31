# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.44.10] - 2026-12-31

### Changed
- `src/components/proyecto/Cotizador.jsx`: actualizado badge de resultados a formato `x/n deptos encontrados` (mostrando el índice del departamento seleccionado, o `0 deptos encontrados` cuando no hay resultados).

## [0.44.9] - 2026-12-31

### Fixed
- `src/components/proyecto/Cotizador.jsx`: corregido loop infinito (React Error #185) y estado pegado en "Buscando plantas..." al elegir "Todos los proyectos" tras entrar con una planta en URL (`appliedUrlPlantaRef` para hidratar `urlPlantaId` solo una vez, `onFilterChange` fuera del updater de `setFilters`, y comparación de filtros al sincronizar `selection`).

## [0.44.8] - 2026-12-31

### Fixed
- `src/styles/global.scss`: removido override de `.text-secondary` y `.btn-outline-secondary` a blanco dentro de `.modal .modal-content:not(.bg-white)` para respetar el gris Bootstrap (`$lb-gray-500`).

## [0.44.7] - 2026-12-30

### Changed
- `src/components/common/CmsRichContent.jsx`: alineación por defecto de `[tabs]` cambiada a `center` (`justify-content-center`), soportando `align="left|center|right|fill|justified"`.

## [0.44.6] - 2026-12-30

### Fixed
- `src/components/ProjectCard.jsx`: resolver rutas relativas `/curator/` y `/storage/` con `resolveApiUrl()` para que `project_image_url` cargue correctamente desde el backend.

## [0.44.5] - 2026-12-30

### Fixed
- `src/lib/projectUtils.js`: `mapApiProject()` ahora prioriza `project_image_url` ("Imagen del Proyecto" desde el back) con fallback a `salesforce_portada_url` para `.lb-proj-img` y cards de proyectos.

## [0.44.4] - 2026-12-30

### Fixed
- `src/pages/Nosotros.jsx`: sección `quienes_somos` ahora renderiza `eyebrow`, `title`, `subtitle`, `content` (vía `CmsRichContent` con soporte de shortcodes) y botones CTA (`cta_variant`/`secondary_cta_variant`) en lugar de mostrar solo el título y la imagen de fondo.

## [0.44.3] - 2026-12-30

### Fixed
- `src/pages/Invest.jsx`, `Brokers.jsx`, `Nosotros.jsx`, `StaticPage.jsx`, `CookiesPage.jsx`: agregado `id="hero"` explícito en el `<HeroShell>` principal de todas las content-pages (sin afectar secciones internas como `quienes_somos` que usan `id={sec.key}`).

## [0.44.2] - 2026-12-30

### Fixed
- `src/components/sections/HeroShell.jsx`, `src/pages/Nosotros.jsx`: quitado `id="hero"` forzado en `HeroShell` (que pisaba secciones no-hero como `quienes_somos`) y pasado `id={sec.key}` explícito en `quienes_somos`.

## [0.44.1] - 2026-12-30

### Fixed
- `src/components/sections/HeroShell.jsx`, `ProjectOfMonthSection.jsx`, `CTASection.jsx`, `src/pages/Brokers.jsx`, `StaticPage.jsx`: asegurado atributo `id` usando la clave (`section.key` o fallback) en todas las secciones CMS que no tenían `id`.

## [0.44.0] - 2026-12-30

### Added
- `src/lib/cssClass.js`: agregado helper `btnVariantClass(variant, fallback)` con whitelist de variantes Bootstrap 5.3 (sólidas y outline).
- `src/components/sections/CmsSectionRenderer.jsx`, `src/components/common/CmsSectionModals.jsx`, `src/pages/Invest.jsx`, `src/pages/Brokers.jsx`: aplicado `data.cta_variant` y `data.secondary_cta_variant` en todos los botones CTA y submits de formulario, manteniendo los estilos actuales por defecto cuando el campo viene vacío.

## [0.43.5] - 2026-12-30

### Added
- `src/components/proyecto/Cotizador.jsx`, `src/pages/CotizadorGeneral.jsx`, `src/pages/ProyectoDetalle.jsx`, `src/components/proyecto/RelatedProjects.jsx`: agregado callback `onPlantaChange` para recalcular dinámicamente la tabla `RelatedProjects` al cambiar de planta en el cotizador (mismo `tipo` de proyecto, excluyendo la planta actual, priorizando tipología exacta -> dormitorios -> misma comuna -> precio UF más cercano).

## [0.43.4] - 2026-12-30

### Fixed
- `src/pages/CotizadorGeneral.jsx`, `src/components/proyecto/RelatedProjects.jsx`: mostrar siempre `RelatedProjects` después de buscar (`hasSelection`), incluso sin un `activeProject` seleccionado, filtrando por comuna y/o tipo (`invest` / no-invest).
- `src/components/proyecto/Alternatives.jsx`, `src/pages/ProyectoDetalle.jsx`: mostrar alternativas del mismo `tipo` que el proyecto actual (en lugar de filtrar siempre por `zona === 'sur'`), con fallback al resto del catálogo.

## [0.43.3] - 2026-12-30

### Changed
- `src/lib/projectUtils.js`: `filterProjectsByCategory()` ahora filtra `invertir` por `p.tipo` (`invest`) y `vivir` por todo proyecto que no tenga tipo `invest`, en lugar de filtrar por tipología.

## [0.43.2] - 2026-12-30

### Added
- `src/components/common/CmsRichContent.jsx`: soporte de atributo `icon="..."` (alias `icono`) en `[tabs]` (ícono por defecto), `[tab]` y `[btn]`.

## [0.43.1] - 2026-12-30

### Added
- `src/components/common/CmsRichContent.jsx`: agregado atributo booleano `filtro="true|false"` (alias `filtros`, default `false`) en `[proyectos]` para mostrar barra de filtros local (comuna, tipología, etapa + botón Limpiar).

## [0.43.0] - 2026-12-30

### Added
- `src/components/common/CmsRichContent.jsx`: agregado shortcode `[tabs estilo="tabs|pills|underline" align="left|center|right" class=""][tab titulo="..." icono="..." class=""]...[/tab][/tabs]` con Bootstrap 5.3 nativo (`data-bs-toggle="tab"`) y renderizado recursivo de shortcodes internos; agregados filtros `zona="santiago|sur"` y `comuna="..."` en `[proyectos]`.

### Changed
- `src/pages/Invest.jsx`: retirada la grilla fija `<ProjectsCatalog />` en `proyectos_invest` para que se renderice vía `CmsSectionRenderer` y permita armar la sección con shortcodes (`[tabs]`, `[proyectos]`, etc.).

## [0.42.6] - 2026-12-30

### Added
- `src/styles/components/_utilities.scss`, `src/App.jsx`: animación on-scroll para `.lb-item-divider::after` (`scaleY(0 -> 1)` desde abajo en desktop, `scaleX(0 -> 1)` desde el centro en mobile, respetando `prefers-reduced-motion`) activada vía `IntersectionObserver` + `MutationObserver`.

## [0.42.5] - 2026-12-30

### Fixed
- `src/components/common/CmsRichContent.jsx`: no descartar segmentos HTML con etiquetas sin texto (`<hr>`, `<img>`, `<iframe>`, `<video>`, `<svg>`, `<table>`) y renderizar `<hr>` directamente sin `<div>` envolvente.

## [0.42.4] - 2026-12-30

### Added
- `src/styles/global.scss`: soporte de `span.color[data-color]` (`color: var(--color)`) para colores del `RichEditor` de Filament 5 e imágenes responsivas (`max-width: 100%; height: auto`) dentro de `.lb-wysiwyg-content`.

## [0.42.3] - 2026-12-30

### Changed
- `src/components/common/CmsRichContent.jsx`: los encabezados `<h2>` y `<h3>` dentro de "Contenido de la Sección" ahora se renderizan directamente sin envolverlos en el `<div>` contenedor de párrafos (conservando `class` y `text-align` si existen).

## [0.42.2] - 2026-12-30

### Changed
- `src/styles/global.scss`, `src/styles/main.scss`: cambiado `color` de `h1..h6` y `$headings-color` de Bootstrap a `inherit`.

## [0.42.1] - 2026-12-30

### Added
- `src/lib/apiFetch.js`, `src/App.jsx`: agregado `subscribeApiLoading()` y spinner fijo pequeño arriba a la izquierda (`ApiLoadingSpinner`, `spinner-border-sm text-danger`, `pe-none`, `z-index: 1080`) visible automáticamente mientras hay peticiones API activas.

## [0.42.0] - 2026-12-30

### Added
- `src/components/common/CmsRichContent.jsx`: agregados shortcodes `[btn]`, `[whatsapp]`, `[contacto]`, `[proyectos]`, `[video]`, `[mapa]` y `[alerta]...[/alerta]`, más soporte de atributo `class="..."` sanitizado en todos los shortcodes (incluidos `[ejecutivos]` y `[btns-cta]`).

## [0.41.4] - 2026-12-30

### Added
- `src/components/common/CmsRichContent.jsx`: soporte de shortcode `[btns-cta]` (alias `[btns_cta]`, atributo opcional `align="left|center|right"`) y helper `hasCtaShortcode()` para posicionar los botones CTA dentro del contenido sin duplicarlos.
- `src/components/sections/CmsSectionRenderer.jsx`, `src/components/common/CmsSectionModals.jsx`, `src/pages/Invest.jsx`, `src/pages/Brokers.jsx`: conectado `ctaSlot` y ocultado fallback por defecto cuando `[btns-cta]` está presente en el contenido.

## [0.41.3] - 2026-12-30

### Fixed
- `src/pages/Invest.jsx`, `src/pages/Brokers.jsx`, `src/pages/Nosotros.jsx`, `src/components/sections/CmsSectionRenderer.jsx`: reemplazado `dangerouslySetInnerHTML` por `<CmsRichContent />` en todos los campos "Contenido de la Sección" para que los shortcodes (`[ejecutivos ...]`) funcionen en cualquier sección CMS.
- `src/components/common/CmsRichContent.jsx`: normalizadas comillas tipográficas (`“”`, `‘’`, `&ldquo;`, `&rdquo;`) al parsear atributos de shortcodes y soporte para prop `style`.

## [0.41.2] - 2026-12-30

### Added
- `src/components/common/CmsRichContent.jsx`: soporte de atributos `no="id1,id2"` (excluir asesores) y `si="id1,id2"` (mostrar solo esos asesores en ese orden, consultando `/api/v1/asesores` completo si se omite `tipo`) en el shortcode `[ejecutivos]`.

## [0.41.1] - 2026-12-30

### Fixed
- `src/styles/global.scss`: ampliado `--bs-modal-width` por defecto (modal mediano) de `500px` a `640px`.
- `src/components/common/CmsRichContent.jsx`: agregado `flex-shrink-0` a `<Mail />` y `<WhatsAppIcon />` (evita que el ícono se colapse a `0px` en cards angostas), `text-nowrap` en botones y avatar `72px`.

## [0.41.0] - 2026-12-30

### Added
- `src/components/common/CmsRichContent.jsx`: soporte de shortcodes CMS (`[ejecutivos tipo="invest" cols="2"]` y alias `[ejecutivos_invest]`) en modales (`CmsSectionModals.jsx`) y secciones (`CmsSectionRenderer.jsx`), cargando ejecutivos desde `/api/v1/asesores?tipo=...` con fallback desde proyectos y caché en memoria.

### Removed
- `src/pages/Invest.jsx`: retirada la grilla fija de ejecutivos debajo del botón en `#smart-banner` (ahora invocable vía shortcode en cualquier modal o sección).

## [0.40.2] - 2026-12-29

### Changed
- `src/components/sections/CmsSectionRenderer.jsx`: `FaqAccordion` migrado a `.accordion` nativo de Bootstrap 5.3 (`data-bs-toggle="collapse"` + `data-bs-parent`), con animación CSS nativa de apertura/cierre y eliminando estado React y `ChevronDown` manuales.

## [0.40.1] - 2026-12-29

### Changed
- `src/styles/global.scss`: aplicado efecto glassmorphism oscuro a `.modal-backdrop.show` (`rgba(10,14,20,0.45)` + `blur(12px) saturate(140%)`) y `.modal .modal-content` (`rgba(18,20,24,0.72)` + `blur(18px) saturate(160%)` + borde translúcido y ajuste automático de contraste de textos, `.btn-close`, `.bg-light` y botones outline).

## [0.40.0] - 2026-12-29

### Added
- `src/pages/Invest.jsx`: renderizada grilla de 2 columnas con ejecutivos Invest (derivados de proyectos tipo `invest`) debajo del botón en `#smart-banner`, con cards de fondo transparente, avatar circular a la izquierda y nombre + botones WhatsApp y Escríbeme a la derecha.

## [0.39.5] - 2026-12-29

### Fixed
- `src/styles/components/_utilities.scss`, `src/components/sections/CmsSectionRenderer.jsx`, `src/pages/Invest.jsx`: `.lb-item-divider` aplicado a todos los ítems; en `sm+` oculta `::after` en `:first-child` y en `< sm` lo muestra desde el 1er ítem ocultándolo solo en `:last-child`.

## [0.39.4] - 2026-12-29

### Fixed
- `src/styles/components/_utilities.scss`: en mobile (`< sm`), `.lb-item-divider::after` pasa a barra horizontal centrada abajo (`width: 70%; height: 2px; left: 50%; bottom: 0; transform: translateX(-50%)`).

## [0.39.3] - 2026-12-29

### Fixed
- `src/pages/Brokers.jsx`: renderizados botones CTA (`data.cta_text` / `data.secondary_cta_text` con ícono) y `data.section_class` en la sección `kam`.

## [0.39.2] - 2026-12-29

### Changed
- `src/pages/Brokers.jsx`: restaurado carrusel de galería de eventos (4 thumbnails `ratio-4x3` por slide con flechas y dots) abriendo Fancybox con el álbum completo de la pestaña activa desde el índice clickeado (`Fancybox.show`).

## [0.39.1] - 2026-12-29

### Changed
- `src/pages/Brokers.jsx`: galería de eventos actualizada a grilla de thumbnails (`ratio-4x3`, 2/3/4 columnas) con apertura en Fancybox (`@fancyapps/ui`, tira de miniaturas, caption y soporte de video/imagen como en `brokers.ileben.cl`).

## [0.39.0] - 2026-12-29

### Added
- `src/styles/components/_utilities.scss`: clase `.lb-item-divider` (`::after` vertical rojo `2px` estilo `#stats` de Quiénes Somos).
- `src/components/sections/CmsSectionRenderer.jsx`, `src/pages/Invest.jsx`, `src/pages/Nosotros.jsx`: soporte del toggle CMS `data.items_divider` para mostrar separador vertical entre ítems de sección.

## [0.38.5] - 2026-12-29

### Changed
- `src/styles/components/_utilities.scss`: agregada clase reutilizable `.lb-split-media` (en `lg+` el texto define el alto de la fila con mínimo `45dvh` y la imagen/video se adapta con `position: absolute; inset: 0; object-fit: cover`; en mobile `< lg` conserva ancho 100% y alto `auto` con `min-height: 35dvh` para evitar recortes).
- `src/components/sections/CmsSectionRenderer.jsx`, `src/pages/Nosotros.jsx`, `src/pages/Brokers.jsx`, `src/pages/Invest.jsx`: aplicadas columnas `align-items-stretch` + `.lb-split-media` en todas las secciones de 2 columnas texto + imagen/video.

## [0.38.4] - 2026-12-29

### Removed
- `src/lib/projectUtils.js`: eliminada función local `etapaLabel()` — la etapa ahora viene resuelta directamente desde el backend (`p.etapa_label || p.etapa`).

## [0.38.3] - 2026-12-29

### Added
- `src/components/proyecto/ProjectTeamAgents.jsx`, `src/pages/Login.jsx`: integrado `Turnstile` antispam (bloqueando envío hasta verificación).

## [0.38.2] - 2026-12-29

### Changed
- `src/lib/projectUtils.js`: `mapApiProject()` prioriza `p.etapa_label` (alias de etapa configurado en `SiteSettings`) con fallback al mapeo local `etapaLabel(p.etapa)`.

## [0.38.1] - 2026-12-29

### Fixed
- `src/components/sections/CmsSectionRenderer.jsx`, `src/components/sections/CTASection.jsx`: cuando una sección `banner_cta` en cualquier página tiene `data.items` con imágenes, reutiliza `<CTASection />` como carrusel Bootstrap con ID único por sección y soporte de `banner_width` (`full` 100dvh vs `container` alto automático).

## [0.38.0] - 2026-12-29

### Added
- `src/styles/components/_utilities.scss`: utilidades `.dvh-100` (`height: 100dvh`) y `.min-dvh-100` (`min-height: 100dvh`).

### Changed
- `src/components/sections/CmsSectionRenderer.jsx`, `src/components/common/CmsSectionModals.jsx`: limpieza de títulos/eyebrow/subtítulos vacíos (`cleanHtml` / `trim`) para evitar tags vacíos, y soporte de `data.banner_width` (`full` con `100dvh` por defecto vs `container` con `w-100 h-auto` limpio cuando no hay texto encima).

## [0.37.0] - 2026-12-29

### Added
- `src/components/common/SectionMedia.jsx`: soporte de `mobileImageUrl` mediante `<picture>` nativo (`max-width: 767.98px`).
- `src/components/sections/CmsSectionRenderer.jsx`, `src/components/sections/CTASection.jsx`: soporte de `data.banner_url` en `banner_cta` (clic en imagen/video redirige a la URL con `stretched-link`, desactivado si `video_controls` está activo; botones CTA elevados a `z-2`).

### Changed
- `src/components/sections/CmsSectionRenderer.jsx`, `src/components/common/CmsSectionModals.jsx`, `src/components/sections/CTASection.jsx`, `src/pages/Invest.jsx`, `src/pages/Brokers.jsx`, `src/pages/Nosotros.jsx`: conectadas imágenes mobile (`mobile_image_url`) en secciones e ítems CMS.

## [0.36.2] - 2026-12-29

### Fixed
- `src/components/sections/ProjectsCatalog.jsx`, `src/pages/Invest.jsx`: la sección de proyectos ahora prioriza `title` desde el backend (`sec.title`) con fallback `'Proyectos'`, y aplica `sec.data.section_class`.

## [0.36.1] - 2026-12-29

### Fixed
- `src/components/common/CmsSectionModals.jsx`: evitado el salto de línea entre botones con ícono en `.modal-footer` (`flex-nowrap`, `justify-content-center`, `m-0`, `text-nowrap` eliminando el margen duplicado de Bootstrap con `gap-2`).

## [0.36.0] - 2026-12-29

### Added
- `src/lib/cssClass.js`: helpers `sanitizeCssClass()` y `joinCssClasses()` para inyectar de forma segura clases CSS personalizadas desde el CMS.

### Changed
- `src/components/sections/Hero.jsx`, `src/App.jsx`, `src/components/sections/CmsSectionRenderer.jsx`, `src/components/common/CmsSectionModals.jsx`, `src/components/sections/CTASection.jsx`, `src/components/sections/ProjectOfMonthSection.jsx`, `src/components/sections/ProjectContentSection.jsx`, `src/components/sections/ProjectFeatureSection.jsx`, `src/components/sections/InteriorismoSection.jsx`, `src/pages/StaticPage.jsx`, `src/pages/CookiesPage.jsx`, `src/pages/Nosotros.jsx`, `src/pages/Invest.jsx`, `src/pages/Brokers.jsx`, `src/pages/ProyectoDetalle.jsx`: soporte de `section_class` e `image_class` en heroes, secciones, modales, ítems y proyectos.

## [0.35.0] - 2026-12-29

### Added
- `src/components/common/ButtonIcon.jsx`: componente reutilizable con catálogo curado de 33 íconos `lucide-react` para botones CMS (renderizado opcional a la izquierda del texto).

### Changed
- `src/components/sections/CmsSectionRenderer.jsx`, `src/components/common/CmsSectionModals.jsx`, `src/pages/Invest.jsx`, `src/pages/Brokers.jsx`, `src/components/sections/ProjectContentSection.jsx`, `src/components/sections/ProjectOfMonthSection.jsx`, `src/pages/ProyectoDetalle.jsx`: soporte de íconos opcionales vía API (`cta_icon`, `secondary_cta_icon`, `items[].icon`, `button_icon`, `map.btn_icon`).

## [0.34.0] - 2026-12-28

### Added
- `src/components/common/SectionMedia.jsx`: componente reutilizable para video/imagen en secciones CMS (`autoPlay`, `loop`, `muted`, `playsInline`, `object-fit-cover` y `poster` con la imagen por defecto; controles opcionales vía `data.video_controls` y respeto a `prefers-reduced-motion`).

### Changed
- `src/pages/Invest.jsx`, `src/pages/Brokers.jsx`, `src/pages/Nosotros.jsx`, `src/components/sections/CTASection.jsx`, `src/components/sections/CmsSectionRenderer.jsx`, `src/components/common/CmsSectionModals.jsx`: conectadas todas las secciones CMS con imagen a `<SectionMedia />` para reproducir video automáticamente cuando existe `data.video_url`.

## [0.33.0] - 2026-12-28

### Added
- `src/components/common/CmsSectionModals.jsx`: soporte de tamaños Bootstrap nativos (`sm`, `md`, `lg`, `xl`, `fullscreen`, `fullscreen-md-down`) vía `section.data.modal_size`.

## [0.32.0] - 2026-12-28

### Changed
- `src/pages/Brokers.jsx`: eliminado contacto KAM hardcodeado; ahora lee uno o más contactos KAM desde `data.items` de la sección `kam` en Filament (`eyebrow` = etiqueta, `title` = nombre, `footnote` = cargo, `description` = email/texto, `url` = enlace WhatsApp/contacto).

## [0.31.2] - 2026-12-28

### Fixed
- `src/components/common/CmsSectionModals.jsx`: normalizada la clave del modal eliminando `#` inicial (`normalizeModalKey`), permitiendo que funcione tanto si en Filament se escribe `modal_ejecutivo` como `#modal_ejecutivo`.

## [0.31.1] - 2026-12-28

### Changed
- `src/components/sections/CmsSectionRenderer.jsx`: rediseñado `FaqAccordion` a 2 columnas independientes sobre fondo claro (`bg-light`), tarjetas blancas redondeadas con sombra suave, numeración roja (`1.`, `2.`, ...) y chevron rojo con rotación al desplegar.

## [0.31.0] - 2026-12-28

### Added
- `src/components/sections/CmsSectionRenderer.jsx`: renderer genérico Bootstrap 5.3 para cualquier sección agregada en Filament (`faq_accordion`, `cards_grid`, `features_list`, `banner_cta`, `custom`) + helper `getOrderedSections()`.

### Changed
- `src/App.jsx` (Home), `src/pages/Invest.jsx`, `src/pages/Brokers.jsx`, `src/pages/Nosotros.jsx`, `src/pages/StaticPage.jsx`, `src/pages/CookiesPage.jsx`: todas las páginas CMS ahora respetan `sort_order` del Repeater de Filament (Hero fijo arriba) y renderizan nuevas secciones automáticamente. En `Invest`, el catálogo de proyectos se controla mediante la sección `proyectos_invest` (o `proyectos-invest`), manteniendo `id="proyectos-invest"` y ocultándose si no está activa en Filament.

## [0.30.0] - 2026-12-28

### Added
- `src/components/common/CmsSectionModals.jsx`, `src/hooks/usePageAssets.js`, `src/App.jsx`: soporte para secciones CMS de tipo `modal` con `BsModal` nativo de Bootstrap; cualquier enlace `#<section_key>` (ej. `#modal_ejecutivo`) abre el modal correspondiente sin recargar ni hacer scroll.

### Changed
- `src/pages/StaticPage.jsx`, `src/pages/CookiesPage.jsx`: excluidas secciones `type === 'modal'` del flujo inline de la página.

## [0.29.0] - 2026-12-28

### Added
- `src/pages/Invest.jsx`: renderizado de `description` (WYSIWYG) en los ítems de la sección `stats` y encabezado opcional (`eyebrow`, `title`, `subtitle`, `content`) sobre las columnas cuando existen en la API.
- `src/pages/Brokers.jsx`: renderizado de `description` (WYSIWYG) en los ítems de la sección `benefits` (`#beneficios`).

## [0.28.0] - 2026-12-28

### Changed
- Eliminados todos los textos y botones estáticos de fallback en páginas y secciones CMS: si un campo viene vacío o nulo desde `/api/v1/pages/{slug}`, el elemento no se renderiza.
  - `src/pages/Invest.jsx`: eliminada dependencia a `src/data/invest.js` para textos/botones/imágenes; corrige el Hero para leer estrictamente `hero.title`, `hero.subtitle` (línea en cursiva), `hero.content` (WYSIWYG), `data.cta_text`/`data.cta_href` y `data.secondary_cta_text`/`data.secondary_cta_href`.
  - `src/components/sections/Hero.jsx`, `Diferenciadores.jsx`, `CTASection.jsx`, `ProjectContentSection.jsx`: eliminados textos/medios de fallback; cada bloque se oculta si no tiene datos desde API.
  - `src/pages/Nosotros.jsx`, `StaticPage.jsx`, `Brokers.jsx`, `CookiesPage.jsx`: unificados con `usePageState()` y renderizado estricto desde API sin textos hardcodeados de respaldo.

## [0.27.0] - 2026-12-26

### Added
- `src/lib/apiFetch.js`: sincronización automática con `X-Api-Cache-Version` / `/api/v1/cache-version`, cache-busting `_cv`, soporte `?clear_cache=1`/`?fresh=1`, registro `registerCacheCleaner()` para limpiar caches en memoria/localStorage al invalidar, y helper compartido `fetchProjectsCatalog()`.
- `src/App.jsx`: botón rápido **Borrar caché** en modo dev (`isDev`) y atajo `Ctrl+Shift+K` para limpiar caché API y recargar.
- `README.md`: documentados caché versionado, opciones de borrado manual, optimizaciones de carga y endpoints CMS públicos.

### Changed
- `src/hooks/usePageAssets.js`: exportado `usePageState()`, espera de handshake de versión antes de retornar caché previo y re-fetch automático al dispararse `CACHE_INVALIDATED_EVENT`.
- `src/components/layout/Navbar.jsx`, `src/components/layout/Footer.jsx`, `src/components/sections/HeroShell.jsx`, `src/components/proyecto/Cotizador.jsx`, `src/pages/Brokers.jsx`, `src/pages/Invest.jsx`, `src/pages/Nosotros.jsx`, `src/pages/StaticPage.jsx`: conectados al sistema de invalidación de caché y unificados con `usePageState()`; `Footer` cachea menús en `localStorage` (`lb_nav_footer_v1`) y `HeroShell` evita quedarse pegado en video/imagen cacheado anterior.
- `public/api-proxy.php`, `public/share.php`: reenvía `X-Api-Cache-Version`, `ETag` y `Cache-Control: no-cache` desde el backend Laravel en cPanel/Apache; `share.php` corrige `$formattedName`, baja TTL de meta-cache a 120s, soporta `?clear_cache=1`/`?fresh=1` y evita cachear HTML viejo.
- `src/components/ProjectCard.jsx`, `src/pages/ProyectoDetalle.jsx`: prefetch del chunk y contenido del proyecto al hacer hover/focus en tarjetas y `poster` inmediato en el hero para evitar parpadeos al cargar video.
- `src/App.jsx`, `src/components/sections/Hero.jsx`, `CTASection.jsx`, `ProjectOfMonthSection.jsx`, `ProjectContentSection.jsx`, `Diferenciadores.jsx`, `ProjectsCatalog.jsx`, `Alternatives.jsx`, `CotizadorGeneral.jsx`, `Invest.jsx`, `ProyectoDetalle.jsx`, `RelatedProjects.jsx`, `SplitTitle.jsx`: eliminados waterfalls y llamados duplicados en Home/Invest/ProyectoDetalle, skeletons en lugar de saltos de altura y unificación en `fetchProjectsCatalog()`.

## [0.25.1] - 2026-12-23

### Perf
- `back-ileben`: unificado endpoint `GET /api/v1/menus` (todos los menús por ubicación cacheados 10m en `MenuController::index`), cacheado `/api/v1/site-config` público (`Cache::remember` 5m + `Cache-Control: public, max-age=60`) e invalidación automática en `ContentCacheObserver.php`.
- `src/components/layout/Navbar.jsx`, `src/components/layout/Footer.jsx`: consumen el endpoint unificado `/api/v1/menus` (1 sola petición compartida en lugar de 4, con fallback automático a endpoints individuales).
- `src/lib/apiFetch.js`: habilitado caché `sessionStorage` corto (30s) en `dev`/`test` y eliminado header `Cache-Control: no-cache` para respetar los headers HTTP del servidor.

## [0.25.0] - 2026-12-23

### Added
- `src/hooks/usePageAssets.js`: soporte para `custom_css_mobile` de `/api/v1/pages/{slug}`, inyectado como `<style media="(max-width: 767.98px)" data-page-css-mobile={slug}>` nativo y limpiado al salir.
- `back-ileben`: agregada migración `custom_css_mobile` en `pages`, campo `Textarea` "CSS Personalizado Mobile" en `ContentPageForm.php` (sección "Estilos y Scripts de la Página"), `$fillable` en `Page.php` y exposición en `PageResource.php`.

## [0.24.12] - 2026-12-23

### Changed
- `src/styles/components/_static-page.scss`: reemplazados media queries con píxeles hardcodeados (`575.98px`, `767.98px`, `768px`) por mixins nativos de Bootstrap (`bs.media-breakpoint-down(sm)`, `bs.media-breakpoint-down(md)`, `bs.media-breakpoint-up(md)`).

## [0.24.11] - 2026-12-23

### Changed
- `src/styles/components/_static-page.scss`: reemplazado `border-left` en `.lb-nosotros-kpi--divider` por pseudo-elemento `::after` centrado verticalmente con `height: 40%` y `width: 2px`.

## [0.24.10] - 2026-12-23

### Changed
- `src/pages/Nosotros.jsx`: en los KPIs (`stats`), si `footnote` está vacío y el ítem trae `image_url` desde Curator, se renderiza esa imagen como ícono en lugar del ícono Lucide por defecto.

## [0.24.9] - 2026-12-23

### Docs
- `AGENTS.md`: reforzada directiva #10 como **Reuse-First & Bootstrap-First** (prioridad explícita: componentes/clases existentes del repo -> Bootstrap 5.3 nativo -> extender -> crear solo si no existe, incluyendo `CountUp`, `HeroShell`, `ScrollAnim`, `SplitTitle`, `ratio`, `carousel`).

## [0.24.8] - 2026-12-23

### Changed
- `src/pages/Nosotros.jsx`: iframe de Google Maps usa `ratio ratio-16x9` nativo de Bootstrap (eliminados `style={{ height: '320px' }}` y `w-100 h-100` redundantes).

## [0.24.7] - 2026-12-23

### Fixed
- `src/pages/Nosotros.jsx`, `src/styles/components/_static-page.scss`: estilizado `.lb-nosotros-carousel-indicators` siguiendo el patrón de `_inn.scss`/`_brokers.scss` (Bootstrap no estiliza botones sin `[data-bs-target]`), con puntos circulares, pill activo `var(--bs-primary)` y `filter: none`.

## [0.24.6] - 2026-12-23

### Changed
- `src/pages/Nosotros.jsx`, `src/styles/components/_static-page.scss`: restaurado posicionamiento original de `carousel-indicators`; flechas usan `ChevronLeft`/`ChevronRight` en `var(--bs-primary)` sin `filter: brightness(...)` global en hover/active para mantener visibilidad sobre fondo blanco.

## [0.24.5] - 2026-12-23

### Changed
- `src/pages/Nosotros.jsx`: restaurado diseño limpio original de flechas Bootstrap (`carousel-control-prev/next-icon` sin círculo blanco), manteniendo loop infinito controlado por estado React sin errores de `dispose()`.

## [0.24.4] - 2026-12-23

### Fixed
- `src/pages/Nosotros.jsx`: carrusel mobile de "Nuestros proyectos" ahora se controla con estado React sobre las clases `carousel` de Bootstrap (sin `new Carousel()` ni `data-bs-slide`), eliminando el error `Cannot read properties of null (reading 'ride')` al cambiar de slide/año. Flechas ahora llevan `z-2`, `opacity-100` y fondo circular claro para que nunca se oculten sobre ninguna tarjeta.

## [0.24.3] - 2026-12-23

### Changed
- `src/pages/Nosotros.jsx`, `src/styles/components/_static-page.scss`: reemplazado scroll horizontal en mobile por `Carousel` nativo de Bootstrap (`carousel-dark`, flechas e indicadores) en "Nuestros proyectos"; KPIs ahora se muestran en fila horizontal (`col-4` con divisores rojos) también en mobile.

## [0.24.2] - 2026-12-23

### Changed
- `src/pages/Nosotros.jsx`: activado `parallax` en el `<HeroShell>` de la sección "¿Quiénes somos?".

## [0.24.1] - 2026-12-23

### Changed
- `src/pages/Nosotros.jsx`, `src/styles/components/_static-page.scss`: timeline "Nuestros proyectos" selecciona por defecto el año más reciente (`sort` descendente por año), muestra las tarjetas como carrusel horizontal scroll-snap en mobile (`< sm`) y agrega zoom al hacer hover sobre la imagen del proyecto.

## [0.24.0] - 2026-12-23

### Added
- `src/components/common/CountUp.jsx`: componente reutilizable de contador animado (0 al valor objetivo) activado al hacer scroll vía GSAP `ScrollTrigger` (`once: true`, `tabular-nums`, soporte de prefijos/sufijos como `+318` y `prefers-reduced-motion`).
- `src/pages/Nosotros.jsx`: integrado `CountUp` en los 3 KPIs (`29`, `2622`, `+318`).

## [0.23.2] - 2026-12-23

### Changed
- `src/styles/components/_hero.scss`, `src/styles/components/_inn.scss`, `src/styles/components/_invest.scss`, `src/components/sections/Hero.jsx`, `src/pages/Invest.jsx`, `src/pages/ProyectoDetalle.jsx`: eliminadas reglas CSS (`position/inset/width/height/object-fit`) y clases Bootstrap redundantes que duplicaban o pisaban el contrato `parallax` de `HeroShell`.

## [0.23.1] - 2026-12-23

### Fixed
- `src/pages/Invest.jsx`, `src/styles/components/_invest.scss`: eliminado parallax GSAP manual duplicado sobre `.lb-invest-hero__bg img` (`height: 120%` y `will-change: transform`) e imports `gsap`/`ScrollTrigger` sin uso, para respetar `parallax={false}` por defecto de `HeroShell`.

## [0.23.0] - 2026-12-23

### Added
- `src/components/sections/HeroShell.jsx`: caché `localStorage` (`lb_hero_cache:{key}`) y precarga en background antes de reemplazar `image`/`mobileImage`, de modo que **todos** los heroes (`Home`, `Brokers`, `Invest`, `Nosotros`, `StaticPage`, `CookiesPage`, `ProyectoDetalle`) muestren la imagen en caché desde el frame 0 sin parpadeo al actualizarse.

### Changed
- `src/App.jsx`, `src/components/sections/Hero.jsx`: `Home` ahora pasa `video`, `image`, `mobileImage` y `poster` desde `usePageAssets('home')` a `<Hero />`.
- `src/pages/Nosotros.jsx`: agregado `cacheKey="nosotros-quienes"` al banner "¿Quiénes somos?" para no colisionar con el hero principal.

## [0.22.0] - 2026-12-23

### Added
- `src/pages/Nosotros.jsx`: nueva página `/nosotros` conectada a `/api/v1/pages/nosotros` y `/api/v1/site-config`, reutilizando `HeroShell`, `SplitTitle`, `ScrollAnim`, `WhatsAppIcon`, `usePageAssets` y `useSeo`. Incluye hero desde backend, sección "Una empresa con respaldo" con sellos y KPIs (`29` / `2622` / `+318`), timeline interactivo de proyectos por año (`2009`–`2025`), banner "¿Quiénes somos?" (soporte futuro de video vía `HeroShell`) y bloque "Ubicación y contacto" con Google Maps embebido nativo y WhatsApp corregido.
- `back-ileben`: actualizado `InitialPagesSeeder.php` con las 5 secciones de `nosotros` (`historia`, `stats`, `proyectos_entregados` con 29 proyectos + hito 2009, `quienes_somos`, `contacto`) y agregados `data.video_url` y `data.map_embed_url` en `ContentPageForm.php` (sin migraciones).

### Changed
- `src/App.jsx`: ruta `/nosotros` ahora renderiza `<Nosotros />` (mantiene redirects `/quienes-somos` e `/informacion-de-la-empresa`).
- `src/styles/components/_static-page.scss`: estilos mínimos para KPIs con divisor, timeline vertical y aspect-ratio de tarjetas.
- `src/data/staticPages.js`: desactivado `mockup: true` en `nosotros` y alineado título/hero fallback.

## [0.21.1] - 2026-12-23

### Perf
- `src/hooks/usePageAssets.js`, `src/pages/Invest.jsx`, `src/pages/StaticPage.jsx`: agregado caché stale-while-revalidate en `localStorage` (`lb_page_cache:{slug}`) para `/api/v1/pages/{slug}` para pintar imágenes hero y metadata desde el frame 0 sin esperar la respuesta de red.

## [0.21.0] - 2026-12-23

### Added
- `src/components/sections/HeroShell.jsx`: agregado prop `mobileImage` usando `<picture>`/`<source media="(max-width: 767.98px)">` nativo (sin JS ni CSS extra).
- `src/hooks/usePageAssets.js`: retorna el objeto `page` de `/api/v1/pages/{slug}` para reutilizarlo sin llamadas duplicadas.
- `src/pages/Brokers.jsx`, `src/pages/Invest.jsx`, `src/pages/StaticPage.jsx`, `src/pages/CookiesPage.jsx`: prioridad estricta a `hero.image_url`, `hero.mobile_image_url` y `hero.video_url` desde la API `/api/v1/pages/{slug}` sobre la data estática local.

## [0.20.9] - 2026-12-23

### Changed
- `src/components/sections/HeroShell.jsx`: aplicadas siempre utilidades Bootstrap (`position-relative`, `position-absolute`, `top-0`, `start-0`, `w-100`, `h-100`, `overflow-hidden`, `object-fit-cover`) en sección, wrapper, media y overlay (sin `top-0`/`h-100` cuando `parallax` está activo para evitar conflicto `!important` con `height: 140%`).
- `src/styles/components/_brokers.scss`: eliminadas reglas duplicadas `.lb-brokers-hero__bg` y `position/inset` de `.lb-brokers-hero__overlay`.

## [0.20.8] - 2026-12-23

### Added
- `src/components/sections/HeroShell.jsx`: agregado prop `parallax` (default `false`) usando solo utilidades Bootstrap (`position-absolute`, `top-0`, `start-0`, `w-100`, `h-100`, `overflow-hidden`, `object-fit-cover`) + GSAP `yPercent: -15 -> 15` sin CSS custom.
- `src/pages/Brokers.jsx`, `src/styles/components/_brokers.scss`: migrado el hero de Brokers a `<HeroShell parallax />`, limpiando CSS custom de `.lb-brokers-hero__bg img`.

## [0.20.7] - 2026-12-23

### Changed
- `src/pages/Brokers.jsx`: removido `scale: 1.2` del parallax de hero y registration (solo desplazamiento vertical `yPercent`).

## [0.20.6] - 2026-12-23

### Changed
- `src/pages/Brokers.jsx`, `src/styles/components/_brokers.scss`: agregado efecto parallax GSAP a `.lb-brokers-hero__bg img` reutilizando la misma configuración de `.lb-brokers-registration__bg img` (`yPercent: -15 -> 15`, `scale: 1.2`, `inset: -20% 0`, `height: 140%`).

## [0.20.5] - 2026-12-22

### Changed
- `src/pages/Brokers.jsx`, `src/data/brokers.js`, `src/styles/components/_brokers.scss`: reemplazados los rangos de ventas en UF y nota al pie de la sección KAM por 3 columnas descriptivas (`Broker Silver`, `Broker Gold`, `Broker Black`) usando grid nativo de Bootstrap (`row-cols-1 row-cols-md-3`).

## [0.20.4] - 2026-12-22

### Changed
- `src/lib/projectUtils.js`: mapeada etapa `permiso_edificacion` a `Venta en Blanco` en `etapaLabel()`.

## [0.20.3] - 2026-12-22

### Fixed
- `src/components/ProjectCard.jsx`: agregada clase Bootstrap `d-block` en `<img>` (`.lb-proj-img`) para romper el flujo inline de Blink/Chrome que impedía capitalizar la primera palabra en `.text-capitalize` del badge de comuna.

## [0.20.2] - 2026-12-22

### Changed
- `src/lib/projectUtils.js`, `src/components/cotizador/BuscadorDepartamentos.jsx`, `src/components/proyecto/Cotizador.jsx`: eliminada lista estática `PROJECT_DISPLAY_ORDER` (`normalizeProjectName`, `getProjectOrderRank`); `sortProjectsByCustomOrder()` ordena estrictamente por `sort_order` de la API (con `id` y `name` como desempate).

## [0.20.1] - 2026-12-22

### Changed
- Agregada clase común `lb-utm-form` a los 7 `<form>` de la aplicación (`TrabajaForm`, `Login`, `Invest`, `Brokers`, `ProjectTeamAgents`, `ChatWidget`, `BuscadorDepartamentos`) para habilitar inyección de campos UTM hidden con selector `.lb-utm-form`.

## [0.20.0] - 2026-12-22

### Added
- `src/lib/utmSession.js`, `src/hooks/useUtmTagEngine.js`, `src/App.jsx`:
  - Implementado motor completo **UTM Tag Leben** sincronizado desde `/api/v1/site-config` (`seo.utm_tag`) con paridad respecto al plugin `utm-tag-leben` v1.7.1: limpieza de URL sin recargar (`history.replaceState`), almacenamiento configurable (`cookie` con dominio/duración o `session`), parámetros extra, reglas de estandarización (texto y `regex:`, case-sensitive opcional), inyección automática en links/botones y formularios (`MutationObserver`), y marcajes de eventos personalizados con 24 eventos por defecto (`window.utmTagLeben.track()`, `window.utmTagLeben.getUTMs()`, `[data-utm-event]`, SPA `page_view`, y despacho a `gtag`, `fbq`, `ttq`, `clarity`, `dataLayer` y `utm-tag-leben:event`).
- `src/components/sections/Recorridos360.jsx`, `src/components/proyecto/ProjectTeamAgents.jsx`, `src/components/proyecto/Cotizador.jsx`, `src/pages/Brokers.jsx`, `src/pages/Invest.jsx`:
  - Conectados `data-utm-event` (`brochure_download`, `tour_virtual_click`, `cotizar_click`) y `window.utmTagLeben?.track()` (`schedule_visit`, `form_submit`, `form_error`).

## [0.19.2] - 2026-12-22

### Fixed
- `src/components/common/Turnstile.jsx`: estabilizados `onVerify`/`onExpire`/`onError` en `useRef` para evitar que el widget de Cloudflare Turnstile se destruya y re-monte en cada render del formulario padre (eliminando errores repetidos de `postMessage` y `requestExtraParams`).

## [0.19.1] - 2026-12-22

### Fixed
- `src/pages/Invest.jsx`: consultar `/api/v1/proyectos?tipo=invest&perPage=100` directo a la API en vez de filtrar `p.tipo` en cliente (el listado por defecto de `ProyectoController` omite `tipo` en `$defaultFields`).

## [0.19.0] - 2026-12-22

### Added
- `src/pages/Invest.jsx`: reincorporada al final de la página la sección de proyectos reutilizando `ProjectsCatalog` filtrado por proyectos con `tipo = invest` desde `/api/v1/proyectos?perPage=100`.

## [0.18.5] - 2026-12-22

### Changed
- `TrabajaForm.jsx`: extraído helper local `FormField` para consolidar 9 campos repetitivos (`col` + `label` + `invalid-feedback`).
- `_proyecto-detalle.scss`, `_navbar.scss`, `_inn.scss`: eliminados 39 `!important` redundantes (usando `--bs-btn-*` / especificidad natural) y removidos bloques muertos `.lb-proj-det-bottom-nav` y `.lb-nav-cta`.

## [0.18.4] - 2026-12-22

### Changed
- `_brokers.scss`, `_perfil.scss`: reemplazadas funciones Sass deprecadas `lighten()`/`darken()` por `sass:color` (`color.adjust()`).
- `Loader.jsx`, `PageLoader.jsx`, `global.scss`: migrado `.lb-loader-spinner` y `@keyframes lb-spin` a `spinner-border text-primary` nativo de Bootstrap con texto `visually-hidden`.

## [0.18.3] - 2026-12-22

### Added
- `tools/check-css-classes.mjs` y script `npm run check:css`: valida que toda clase en `className` exista en Bootstrap 5.3.3 o en el SCSS compilado (atrapa clases fantasma/Tailwind).
- Regla ESLint `no-restricted-syntax` en `eslint.config.cjs` que bloquea modales manuales `modal d-block` (exige `BsModal`).

### Changed
- `AGENTS.md`: consolidada directiva 10 Bootstrap-first (eliminada 11 duplicada) con reglas concretas de `BsModal`, primitivos compartidos, fuente única de tokens SCSS y chequeo `check:css`.

## [0.18.2] - 2026-12-22

### Added
- `src/components/common/EmptySection.jsx`: estado vacío compartido entre `PerfilBroker.jsx` y `PerfilComprador.jsx`.
- `src/hooks/useClickOutside.js`: hook mínimo de click-outside reutilizado en `Diferenciadores.jsx`, `Cotizador.jsx` y `BuscadorDepartamentos.jsx`.

### Changed
- Migrados los 7 modales restantes a `BsModal` nativo de Bootstrap (`AnnouncementModal`, `CookieConsentModal`, `Invest`, `ProjectTeamAgents`, `Cotizador` vistas, `ProjectPanoramasModal`, `ProjectFeatureSection`); eliminada lógica manual de Escape, `d-block` y scroll-lock en `global.scss`.
- `PerfilBroker.jsx`, `PerfilComprador.jsx`, `_perfil.scss`: barras de progreso migradas a `.progress` / `.progress-bar` nativos de Bootstrap con atributos `role="progressbar"` y `aria-value*`.
- `Navbar.jsx`: cierre de offcanvas móvil usa `Offcanvas.getInstance(el)?.hide()` en lugar de `.click()` sobre el DOM.
- `RelatedProjects.jsx`: tabla envuelta en `.table-responsive`.
- Limpiados estilos inline redundantes en `ProyectoDetalle.jsx`, `ProjectPanoramasModal.jsx`, `Diferenciadores.jsx` y `ProjectFeatureSection.jsx`.

## [0.18.1] - 2026-12-22

### Changed
- `main.scss`: `@use 'variables'` ahora va antes de Bootstrap y la config `with (...)` referencia los tokens `$lb-*` (fin de la duplicación de colores/radios; CSS `:root` verificado idéntico).
- `variables.scss`: `$lb-heading-color` deriva de `$lb-dark`.

### Removed
- 113 bloques SCSS muertos (sin uso en JSX/JS) en `_proyecto-detalle`, `_proyectos`, `_inn`, `_perfil`, `_cotizador-general`, `_footer`, `_hero`, `_project-of-month`. Verificado por compilación: 0 clases vivas perdidas. `global.scss` no se tocó (posible HTML del CMS).

## [0.18.0] - 2026-12-22

### Added
- `src/components/common/BsModal.jsx`: wrapper mínimo sobre el Modal nativo de Bootstrap (focus trap, Esc, scroll-lock, aria). Piloto en el modal *Compartir* de `Cotizador.jsx`.

### Changed
- `Login.jsx`: formulario migrado a `input-group` / `form-control` / `alert` con labels accesibles; eliminados `__form/__field/__error` de `_perfil.scss`.
- `_utilities.scss`: eliminadas ~250 utilidades w/h/max-w sin uso; se conservan `max-w-80`, `w-md-75`, `w-md-80` y se añaden `cursor-pointer`, `min-w-0`, `tracking-wider`.
- `global.scss`: estilos de `.modal-backdrop` y modificador `.lb-bs-modal`.

### Fixed
- Clases inexistentes en JSX: `pointer-events-none`→`pe-none`, `left-0`→`start-0`, `text-opacity-90`→`75`, `opacity-15`→`25`, `shadow-xs`→`shadow-sm`; removidos `lh-md-lg`, `col-l`, `col-r`, `rounded-md-4`, `d-lg-table-row-group`.

## [0.17.2] - 2026-12-22

### Changed
- `src/components/sections/CTASection.jsx`:
  - Migrado carrusel `banner_cta` a instancia nativa de Bootstrap 5 (`carousel slide carousel-fade` + `bootstrap/js/dist/carousel`) con indicadores `[data-bs-target]` / flechas nativas Bootstrap y transición fade.

## [0.17.1] - 2026-12-21

### Changed
- `src/components/sections/ProjectsCatalog.jsx`, `src/components/cotizador/BuscadorDepartamentos.jsx`:
  - Renombrado selector `Ubicación` / `Comuna / Ubicación` a `Comuna` y capitalizadas todas las comunas con `formatComuna()` (incluyendo opciones del selector y chips de **Comunas frecuentes**).

## [0.17.0] - 2026-12-21

### Changed
- `src/components/sections/CTASection.jsx`:
  - Convertida sección `.lb-cta` en carrusel Bootstrap 5 alimentado desde `/api/v1/pages/home` (`banner_cta.data.items`) con soporte de imagen desktop + mobile (`<picture>`), enlace opcional (externo en nueva pestaña o interno con React Router), skeleton de carga y autoplay con pausa al hover.

## [0.16.2] - 2026-12-21

### Added
- `src/components/sections/HeroShell.jsx`, `src/pages/Invest.jsx`:
  - Agregado skeleton Bootstrap 5 (`placeholder-glow`) mientras cargan las imágenes del hero, secciones (`value_prop`, `advisory`, `smart_banner`) y tarjetas de proceso, con transición suave al completar `onLoad`.

## [0.16.1] - 2026-12-21

### Fixed
- `src/components/sections/HeroShell.jsx`, `src/pages/Invest.jsx`:
  - Eliminado flash de imagen estática antes de resolver `/api/v1/pages/invest`: el hero y las secciones no renderizan imagen hasta recibir respuesta de la API.
  - Filtrado HTML vacío de TipTap (`<p></p>`) con `cleanHtml()` para que **Tranquilidad Total** y demás secciones siempre muestren sus textos/subtítulos cuando `content` está vacío.
  - Imágenes de secciones (`value_prop`, `advisory`, `smart_banner`) e ítems de **Te ayudamos a invertir** (`process`) consumen `image_url` desde la API (`/api/v1/pages/invest`).

## [0.16.0] - 2026-12-21

### Added
- `src/hooks/usePageAssets.js`:
  - Nuevo hook para inyectar dinámicamente `custom_css` (en `<head>`) y `custom_js` (en `<body>`) provenientes de `GET /api/v1/pages/{slug}`, con limpieza automática al desmontar o cambiar de página.
- `src/pages/Invest.jsx`, `src/pages/StaticPage.jsx`, `src/pages/Brokers.jsx`, `src/pages/CookiesPage.jsx`, `src/App.jsx`:
  - Integrado `usePageAssets` en todas las páginas administradas desde `/admin/content-pages`.

## [0.15.4] - 2026-12-21

### Changed
- `AGENTS.md`:
  - Agregada directiva obligatoria #9 **API-First & CMS-First** (todo contenido/imagen/dato editable debe venir siempre desde API/CMS usando `resolveApiUrl()` y WYSIWYG, sin pisar campos live con fallbacks estáticos).

## [0.15.3] - 2026-12-21

### Fixed
- `src/pages/Invest.jsx`:
  - `mergeInvestContent()` ahora usa `apiPage.hero.image_url` (resuelto con `resolveApiUrl`) para reflejar cambios de imagen Hero cargados en Curator desde `/admin/content-pages`.

## [0.15.2] - 2026-12-21

### Changed
- `src/pages/Invest.jsx`:
  - Consume contenido WYSIWYG (`section.content` y `item.description` HTML) y `data.cta_text`/`data.cta_href` desde `/api/v1/pages/invest` en lugar de `data.texts`.

## [0.15.1] - 2026-12-21

### Fixed
- `src/pages/Invest.jsx`:
  - `mergeInvestContent()` solo sobrescribe el Hero cuando el CMS trae sección `hero`, evitando regresión a textos antiguos (`Inversión Inmobiliaria Inteligente / Sin Pie`) si el backend aún no ejecuta el seeder nuevo.
  - `openAdvisorsModal()` agrega fallback vía `/api/v1/proyectos?campos=id,name,slug,comuna,tipo` + `?include_asesores=1` para mostrar asesores de proyectos `invest` incluso antes de desplegar `GET /api/v1/asesores`.
- `public/images/invest/hero-bg.jpg`:
  - Reemplazada imagen del hero por versión limpia sin texto ni botón incrustados.

## [0.15.0] - 2026-12-21

### Changed
- `src/pages/Invest.jsx`, `src/data/invest.js`, `src/styles/components/_invest.scss`, `public/images/invest/*`:
  - Actualizado diseño completo de `/invest` según Figma `2448:4` reutilizando `HeroShell`, `Navbar`, `Footer`, `ScrollAnim`, `Turnstile`, `WhatsAppIcon` y utilidades Bootstrap 5.
  - Textos dinámicos cargados desde `GET /api/v1/pages/invest` (CMS `/content-pages`) con fallback local en `src/data/invest.js`.
  - Corregido canal del formulario a `channel: 'investor'` y agregado filtro dinámico `Comuna` -> `Proyecto` desde `/api/v1/proyectos`.
  - Botón **QUIERO ASESORARME AHORA** abre modal Bootstrap con selector de asesores Invest (`GET /api/v1/asesores?tipo=invest`) y contacto directo por WhatsApp/correo.
  - Descargadas 7 imágenes actualizadas desde Figma (`hero-bg.png`, `value-prop.gif`, `advisory.png`, `smart-banner.jpg`, `step-1.jpg`, `step-2.jpg`, `step-3.jpg`).

### Removed
- Eliminadas secciones no presentes en el nuevo diseño Figma (`#proyectos` y `#faq`), estados asociados y reglas CSS `.lb-invest-card`.

## [0.14.3] - 2026-12-21

### Fixed
- `src/lib/projectUtils.js`, `src/components/ProjectCard.jsx`, `src/components/proyecto/Cotizador.jsx`, `src/components/proyecto/RelatedProjects.jsx`, `src/pages/ProyectoDetalle.jsx`:
  - Eliminados todos los fallbacks de precio (`UF 0`, `UF -`) y cálculos cliente sobre `tipologias`; "Precio desde" consume exclusivamente `precio_desde` (`> 0`) del backend y unidades consumen `precio_final`/`precio_lista` (`> 0`). Si falta precio, se oculta y se bloquea acción de cotizar/reservar.
- `src/pages/Invest.jsx`, `src/data/invest.js`, `src/components/sections/Diferenciadores.jsx`, `src/components/proyecto/Alternatives.jsx`, `src/components/sections/ProjectOfMonthSection.jsx`:
  - Eliminados proyectos, comunas, rangos UF y contenido comercial hardcodeados; `Invest` consume `/api/v1/proyectos` y envía leads reales a `POST /api/v1/contact-submissions`.
- `src/store/slices/authSlice.js`, `src/pages/Login.jsx`, `src/pages/Perfil.jsx`, `src/pages/PerfilBroker.jsx`, `src/pages/PerfilComprador.jsx`:
  - Reemplazada autenticación mock (`mockUsers`) por `POST /api/v1/login` y `POST /api/v1/logout`; eliminados precios, gráficos, ventas, ranking y chat hardcodeados en perfiles.
- `src/pages/Brokers.jsx`, `src/data/brokers.js`, `src/components/TrabajaForm.jsx`, `src/App.jsx`, `src/data/content.js`:
  - Eliminados fallbacks estáticos de eventos/alianzas/KAM en Brokers, conectado `TrabajaForm` a `POST /api/v1/contact-submissions` (sin `setTimeout` simulado) y desmontado `ChatWidget` mock de producción.

### Removed
- Eliminados archivos mock/muertos: `src/data/users.js`, `src/data/projects.js` y `src/components/proyecto/CotizadorForm.jsx`.

## [0.14.2] - 2026-12-16

### Fixed
- `src/components/layout/Navbar.jsx`:
  - Agregada caché síncrona en memoria + `localStorage` (stale-while-revalidate) para `header_main` y `header_dropdown`, eliminando el retraso/parpadeo en blanco de `.lb-navbar__links` al recargar o navegar entre rutas.
- `src/components/sections/ProjectsCatalog.jsx`:
  - Reemplazada clase inexistente en Bootstrap 5 `w-100 w-sm-auto` por `w-auto` en los `<select>` de `.lb-filter-bar` para restaurar la fila horizontal en desktop (mobile ya fuerza `width: 100% !important` en `_proyectos.scss`).

## [0.14.1] - 2026-12-16

### Fixed
- `src/components/proyecto/ProjectTeamAgents.jsx`:
  - Corregido comentario JSX inválido en botón `AGENDA TU VISITA` que dejaba expresión `&& ()` vacía y rompía ESLint/build.

## [0.14.0] - 2026-12-16

### Added
- `src/hooks/useTrackingConsent.js`, `.env.example`:
  - Integrado Google Tag Manager Server-Side vía Stape (`stape_server_url`, Custom Loader `stape_container_id` y Cookie Keeper `_sbp` en Safari >= 16.4) leyendo `/api/v1/site-config` con fallback a variables `VITE_GTM_ID`, `VITE_STAPE_SERVER_URL`, `VITE_STAPE_CONTAINER_ID` y `VITE_STAPE_COOKIE_KEEPER`.
  - Mantenido Google Consent Mode v2 (`denied` por defecto) y gestión de cookie `_sbp` condicionada a consentimiento (`analytics` o `marketing`) en cumplimiento con Ley 21.719.

## [0.13.1] - 2026-12-14

### Fixed
- `src/styles/components/_testimonials.scss`:
  - Agregado `min-height: 550px` en `.widgetBPTL` y `.widgetBPTL iframe` (con `width: 100%; border: 0;`) para evitar scroll interno en el widget de testimonios Best Place to Live.

## [0.13.0] - 2026-12-14

### Changed
- `src/components/sections/Testimonials.jsx`, `src/styles/components/_testimonials.scss`:
  - Reemplazada la sección de testimonios por el widget oficial de Best Place to Live (`<article class="widgetBPTL">` + carga dinámica del script `https://widget.bestplacetolive.com/bptl/78cd295735a8` al final de `document.body` al montar la sección, con limpieza al desmontar para soportar navegación SPA).
  - Eliminados fetch a `/api/v1/testimonials` y estilos obsoletos del banner/tarjetas anteriores.

## [0.12.0] - 2026-12-09

### Changed
- `src/components/layout/Navbar.jsx`, `src/pages/ProyectoDetalle.jsx`:
  - Agregada prop opcional `mobileCotizarLink` en `Navbar` para que el botón **Cotizar** en mobile (`< lg`), únicamente dentro de un proyecto, abra `cotiza_url` (con UTMs vía `buildCotizaUrlWithUtms`) en nueva pestaña (`rel="noopener"`), o haga scroll suave a `#cotizador` si `cotiza_url` está vacía. Fuera de un proyecto mantiene navegación a `/cotizador`.

## [0.11.0] - 2026-12-09

### Added
- `src/lib/projectUtils.js`, `src/components/ProjectCard.jsx`:
  - Soporte para `usar_pagina_web` (`usarPaginaWeb`) y `pagina_web` (`paginaWeb`) en todas las tarjetas `ProjectCard` (Home, `/cotizador` y `Alternatives`).
  - Cuando el toggle "Activar link" está activo y existe URL en `pagina_web`, la tarjeta abre el enlace externo en nueva pestaña (`target="_blank" rel="noopener"`, preservando `Referer`) en lugar de `/proyectos/{slug}`.

## [0.10.0] - 2026-12-09

### Changed
- `src/components/sections/VideosSection.jsx`, `src/styles/components/_videos.scss`:
  - Reemplazado el layout único de `#proyecto-del-mes` por una grilla Bootstrap de 3 columnas (`row-cols-1 row-cols-md-2 row-cols-lg-3 g-4`) reutilizando `ProjectCard` y `mapApiProject` (mismas tarjetas de `/cotizador`).
  - Consulta dinámica a `/api/v1/proyectos?is_featured=1&perPage=100` y etiqueta superior desde `/api/v1/site-config` (`featured_project.month_label`).
  - Oculta la sección completa cuando no existen proyectos destacados activos y elimina estilos/tweens obsoletos del layout anterior.

## [0.9.265] - 2026-12-07

### Changed
- `src/components/proyecto/RelatedProjects.jsx`:
  - Actualizada la consulta de "Alternativas en" para obtener `tipo` y `comuna` del proyecto vía `/api/v1/proyectos/{id}?fields=id,comuna,tipo`, consultar proyectos que comparten `tipo` y `comuna` en `/api/v1/proyectos?comuna=...&tipo=...&fields=id`, y cargar sus plantas disponibles mediante `/api/v1/plantas?proyecto_id=...&disponible=1`.
  - Corregido `proyecto_id` en navegación de "Cotizar" para usar `row._planta?.proyecto?.id || data.apiId` y limpieza de filas cuando no hay resultados.

## [0.9.264] - 2026-12-02

### Changed
- `src/App.jsx`, `src/pages/CotizadorGeneral.jsx`, `src/components/sections/ProjectsCatalog.jsx`:
  - Redirigidos los links `/proyectos?region=metropolitana` y `/proyectos?region=los-lagos` a `/cotizador?zona=santiago#proyectos` y `/cotizador?zona=sur#proyectos` para aterrizar directamente en la sección `#proyectos` (`ProjectsCatalog`).
  - Agregado filtro de **Zona** (`Santiago` / `Sur de Chile`) en `ProjectsCatalog` conectado al campo `zona` de `/api/v1/proyectos` (con fallback a `region`), filtrando también las comunas disponibles por zona.

## [0.9.263] - 2026-12-02

### Fixed
- `src/components/layout/Navbar.jsx`, `src/styles/components/_navbar.scss`, `src/pages/NotFound.jsx`, `src/pages/ProyectoDetalle.jsx`:
  - Agregada prop `solid` y clase `.lb-navbar--solid` (más fallback CSS `body:has(.lb-not-found) .lb-navbar`) con fondo oscuro translúcido (`rgba(15, 15, 15, 0.88)`) desde `y = 0` para garantizar contraste WCAG en páginas con fondo claro como 404 y estados de carga.

## [0.9.262] - 2026-12-02

### Fixed
- `src/App.jsx`, `src/pages/CotizadorGeneral.jsx`:
  - Agregada ruta `/proyectos` con redirección a `/cotizador` preservando query params (`?region=metropolitana`, `?region=los-lagos`, etc.) para resolver los links "Proyectos Santiago" y "Proyectos Sur de Chile" del menú.
  - Sincronizado el parámetro `?region=` / `?zona=` en `CotizadorGeneral` derivando dinámicamente las comunas reales desde `/api/v1/proyectos` para preseleccionar Santiago o los proyectos del sur de Chile en el cotizador.

## [0.9.261] - 2026-12-02

### Fixed
- `src/styles/components/_static-page.scss`, `src/pages/StaticPage.jsx`:
  - Cambiado `padding: 0.5rem 0` por `padding-block: 0.5rem` en `.lb-anteriores-item` para no anular el gutter horizontal de Bootstrap `.col-12`, y agregadas utilidades `px-3 px-md-2 py-2 py-md-0` en `.lb-anteriores-info` para dar aire y alineación a los textos de "Proyectos Anteriores" en `/nosotros`.

## [0.9.260] - 2026-12-02

### Fixed
- `src/styles/components/_proyecto-detalle.scss`:
  - Elevado el stacking context (`z-index: 30`) de `.lb-proj-det-cot-filters-row` y `.lb-proj-det-cot-filters-col` por sobre `.lb-proj-det-cot-filter-actions-col` (`z-index: 10`) y las flechas del carrusel para que los dropdowns de filtros del cotizador siempre se muestren por encima de las etiquetas y controles.
- `src/components/proyecto/Cotizador.jsx`:
  - Corregida la condición de `showSkeleton` para mantenerse activa siempre que `isPendingFetch` esté en curso (evitando el flash de "Sin plantas encontradas" al pulsar "Buscar departamento" sin filtros).
  - Reemplazado el estado de carga de plantas por un indicador visual con spinner y mensaje `"Buscando plantas..."`.

## [0.9.259] - 2026-12-02

### Fixed
- `src/styles/components/_inn.scss`:
  - Acotado `.nav { flex-wrap: nowrap; width: max-content; }` exclusivamente dentro de `.lb-inn-hero-tabs__inner` en `< 992px` y asegurado `width: 100%` en `.lb-inn-hero-tabs--stacked .nav`, corrigiendo el margen derecho vacío en la grilla de íconos de Espacios Comunes en mobile.

## [0.9.258] - 2026-12-02

### Changed
- **Mejoras visuales exclusivas para mobile (`< 768px` / `pointer: coarse`, desktop sin cambios):**
  - `src/styles/global.scss`: Añadidos `scroll-padding-top/bottom` con `env(safe-area-inset-*)`, `text-wrap: balance` (headings) y `text-wrap: pretty` (párrafos/listas), `overflow-wrap`, `.lb-home-terrain-bg` con `100dvh`, touch targets `>= 44×44px` en controles táctiles y desactivación de hover pegajoso en `@media (hover: none)`.
  - `src/styles/components/_navbar.scss`: Safe-areas superior/lateral, mayor contraste en `.lb-navbar-scrolled` (`rgba(15,15,15,0.82)`), `overscroll-behavior: contain` y links de `>= 44px` con `white-space: normal` en el offcanvas `#lbMobileNav`.
  - `src/styles/components/_hero.scss`, `_diferenciadores.scss`, `Diferenciadores.jsx`, `_videos.scss`, `_project-of-month.scss`, `_testimonials.scss`, `Testimonials.jsx`: Altura mínima adaptable en Hero, buscador en grid limpio de 2 columnas con botón full-width, eliminación de hueco blanco excesivo entre Diferenciadores y Testimonios, `aspect-ratio: 16/10` en imágenes de Proyecto del Mes, foto editorial `4/3` en Noticia del Mes y carrusel horizontal con `scroll-snap` en Testimonios mobile.
  - `src/components/ProjectCard.jsx`, `_proyectos.scss`, `_inn.scss`, `ProjectPanoramasModal.jsx`, `_inn-team-agents.scss`: Cards más compactas con Bootstrap (`p-3 p-md-4`) y `aspect-ratio: 16/10`, botonera sticky de proyecto en 1 sola fila horizontal scrolleable (`flex-wrap: nowrap` + `mask-image`), modal Panoramas full-bleed (`rounded-0 rounded-md-4`) con safe-areas, y piso tipográfico legible (`0.75rem–0.8125rem`) para etiquetas sub-10px en mobile.
  - `ProjectFeatureSection.jsx`, `InteriorismoSection.jsx`, `StaticPage.jsx`, `CookiesPage.jsx`, `Invest.jsx`, `Brokers.jsx`, `_brokers.scss`, `_footer.scss`: Ajuste de espaciados con utilidades responsivas nativas de Bootstrap (`py-4 py-md-5`, `pb-3 pb-md-5`, `mb-3 mb-md-5`, `p-3 p-md-5`), piso legible en badges de Brokers, y `padding-bottom` con safe-area en Footer para evitar colisión con widgets flotantes de Chat y Cookies.

## [0.9.257] - 2026-11-27

### Fixed
- `src/styles/components/_proyecto-detalle.scss`:
  - Agregado `padding-bottom: 1rem` a `.lb-proj-det-cot-detail-grid` y ajustado `padding-top: 1rem` en `.lb-proj-det-cot-pricing` para separar Terraza/Superficie de la línea divisoria del precio en `< 768px`.
- `src/styles/global.scss`, `src/styles/components/_inn.scss`:
  - Ajustado `--lb-nav-h: 62px` y `top: calc(var(--lb-nav-h, 62px) + 0.5rem)` en `.lb-inn-mobile-nav` para dar margen superior limpio bajo el navbar móvil; neutralizado `padding-top`/`padding-bottom` inline de `carouselSpacing` en `.col-lg-7` y margen inferior de `&__text p:last-child` bajo `< 992px`.
- `src/styles/components/_inn-team-agents.scss`:
  - Ajustadas las fotos de asesoras en `< 768px` para ocupar todo el alto del borde derecho de la tarjeta (`width: 88px; align-self: stretch; object-fit: cover; object-position: top center`).

## [0.9.256] - 2026-11-27

### Fixed
- `src/components/proyecto/Cotizador.jsx`, `src/styles/components/_proyecto-detalle.scss`:
  - Separado visualmente el bloque de precio respecto a los datos del departamento (borde superior y `margin-top`) y alineado `Precio: UF XX` en una sola línea en `< 768px` (manteniendo desktop intacto).
- `src/styles/components/_inn.scss`, `src/styles/components/_proyecto-detalle.scss`:
  - Reducido aún más el espacio vertical entre secciones de proyecto (`.lb-inn-proyecto`, `.lb-inn-360`, `.lb-proj-det-related`, `.lb-proj-det-alternatives`) y entre las secciones y las botoneras `.lb-inn-hero-tabs--plain` en `< 768px`.

## [0.9.255] - 2026-11-27

### Fixed
- `src/styles/components/_inn.scss`:
  - Ajustados tamaños de botones dorados y tabs/subtabs de Recorridos 360 en `< 768px` (conservando texto `#1a1a1a` sobre dorado), convertida botonera apilada de Espacios a grilla de 2 columnas legible con `text-wrap: balance`, ocultas etiquetas de pines no activos del mapa en mobile para evitar superposiciones y reducido espaciado vertical entre secciones de proyecto.
- `src/styles/components/_proyecto-detalle.scss`:
  - Configurado detalle del cotizador en 2 columnas (`repeat(2, minmax(0, 1fr))`) y compactados textos, precio y botón en `< 768px`.
- `src/styles/components/_inn-team-agents.scss`:
  - Rediseñadas tarjetas de asesoras en `< 768px` con contenedor limpio, avatar circular de `52px`, tipografía compacta y botón WhatsApp circular de `40px`.

## [0.9.254] - 2026-11-27

### Fixed
- `src/styles/variables.scss`, `src/styles/components/_inn.scss`, `src/styles/components/_inn-team-agents.scss`, `src/styles/components/_brokers.scss`:
  - Mejorado contraste WCAG AA (`>= 4.5:1`) oscureciendo `$lb-text-muted`, `$lb-text-light`, `$inn-gris` y `&__na`, y conservando el degradado dorado de marca con texto oscuro `#1a1a1a` (`$lb-dark`) en botones/badges dorados y columna Gold de Brokers.
- `src/components/SplitTitle.jsx`, `src/components/ScrollAnim.jsx`, `src/styles/components/_brokers.scss`:
  - Agregado soporte para `prefers-reduced-motion: reduce` evitando animaciones GSAP/marquee bloqueantes.
- `src/components/sections/HeroShell.jsx`, `src/components/sections/Hero.jsx`, `src/components/sections/ProjectOfMonthSection.jsx`, `src/components/ProjectCard.jsx`, `src/components/layout/Footer.jsx`:
  - Agregado `poster` de respaldo en `<video>` (iOS Low Power Mode), `img-fluid`, `loading="lazy"` y `decoding="async"` en imágenes.

## [0.9.253] - 2026-11-27

### Fixed
- `index.html`, `src/styles/components/_chat-widget.scss`, `src/styles/components/_cookies.scss`:
  - Agregado `viewport-fit=cover` y márgenes `env(safe-area-inset-*)` + `100dvh` en `ChatWidget` y `CookieSettingsTrigger` para respetar la barra Home de iOS y evitar recortes con teclado virtual o landscape.
- `src/hooks/useBsTooltips.js`, `src/components/layout/Footer.jsx`, `src/styles/components/_footer.scss`:
  - Desactivados tooltips hover-only en dispositivos `(hover: none)`, centrado de links corporativos en `< md` (`ms-md-auto`) y ampliado padding táctil de `.lb-footer-link`.
- `src/components/sections/Diferenciadores.jsx`, `src/components/proyecto/Cotizador.jsx`, `src/components/cotizador/BuscadorDepartamentos.jsx`, `src/styles/components/_cotizador-general.scss`:
  - Cambiado `mousedown` a `pointerdown` para cierre de dropdowns en iOS Safari, acotado ancho máximo de menús en 320px, agregado `aria-label` y `onKeyDown` en planta, y corregido literal `$` (`elegid$as`).
- `src/styles/components/_inn-team-agents.scss`, `src/styles/components/_static-page.scss`, `src/pages/ProyectoDetalle.jsx`:
  - Encapsulados hovers destructivos en `@media (hover: hover)`, agregado `overflow-wrap: anywhere` en email de asesores, ampliado botón WhatsApp a `44x44px` en mobile y eliminado `onPointerDown` duplicado en pines del mapa.
- `src/styles/global.scss`, `src/pages/Brokers.jsx`, `src/pages/Invest.jsx`, `src/components/cookies/CookieConsentModal.jsx`, `src/components/proyecto/CotizadorForm.jsx`, `src/components/TrabajaForm.jsx`, `src/pages/Login.jsx`, `src/components/proyecto/ProjectTeamAgents.jsx`:
  - Asegurada área táctil mínima `44x44px` en `@media (pointer: coarse)`, dots/controles móviles y agregados `htmlFor`/`id`, `autoComplete` e `inputMode` en todos los formularios.

## [0.9.252] - 2026-11-27

### Changed
- `src/styles/global.scss`, `src/styles/components/_proyecto-detalle.scss`, `src/styles/components/_inn.scss`:
  - Definida escala tipográfica mobile `< 768px` (`.display-4/.display-5/.display-6`, `.lead`), prevención de auto-zoom iOS Safari (`font-size >= 16px` en inputs/selects/textareas), `overflow-wrap: break-word` en `.lb-split-word` y variable `--lb-nav-h` (`52px` mobile / `72px` desktop) para alinear barras sticky.
- `src/pages/StaticPage.jsx`, `src/pages/CookiesPage.jsx`, `src/pages/Invest.jsx`, `src/pages/PerfilComprador.jsx`, `src/styles/components/_static-page.scss`:
  - Ajustado cuerpo de texto a `fs-6`, agregado `text-break` en emails/contactos, removida clase inexistente `xs-small` y asegurado wrapper responsivo en `.lb-wysiwyg-content`.
- `src/components/sections/Diferenciadores.jsx`, `src/components/sections/Testimonials.jsx`, `src/components/sections/VideosSection.jsx`, `src/components/sections/ProjectsCatalog.jsx`, `src/pages/Brokers.jsx`:
  - Agregado `flex-wrap`, `ms-0 ms-md-4`, `w-100 w-sm-auto` y `aria-label` en selectores, botones de carrusel `44x44px` sin márgenes negativos y ajuste de espaciados en `_videos.scss`, `_project-of-month.scss`, `_not-found.scss`, `_brokers.scss`, `_cotizador-general.scss`, `_inn.scss`, `_perfil.scss` y `_proyecto-detalle.scss`.

## [0.9.251] - 2026-11-27

### Fixed
- `src/styles/components/_perfil.scss`, `src/pages/Perfil.jsx`, `src/pages/PerfilBroker.jsx`, `src/pages/PerfilComprador.jsx`:
  - Corregido bug de anidación SCSS en media query `< lg` de `.lb-perfil` que impedía colapsar el sidebar móvil (`margin-left: 260px` en `< 992px`), unificado `100dvh`, limitado ancho de dropdown de notificaciones y grid, envueltas tablas en `.table-responsive` y agregados `aria-label` faltantes.
- `src/components/common/Turnstile.jsx`:
  - Agregado `size: 'flexible'` en `turnstile.render()` para evitar desbordes horizontales en 320px (`Brokers`, `Invest`, `TrabajaForm`).
- `src/components/layout/Navbar.jsx`, `src/styles/components/_navbar.scss`:
  - Migrado menú móvil `< lg` a Bootstrap `offcanvas offcanvas-end` (vía portal) sin afectar desktop, cambiado enlace CTA móvil junto al menú hamburguesa de `"Invest"` a `"Cotizar"` (`/cotizador`), eliminada clase `g-5` en flex y asegurado target táctil `44x44px` en `.lb-hamburger`.
- `src/components/proyecto/CotizadorForm.jsx`, `src/components/proyecto/Cotizador.jsx`, `src/components/cookies/CookieConsentModal.jsx`, `src/components/announcement/AnnouncementModal.jsx`, `src/components/proyecto/ProjectTeamAgents.jsx`, `src/components/ChatWidget.jsx`:
  - Agregado `modal-fullscreen-sm-down`, `modal-dialog-scrollable`, atributos `role="dialog"` / `aria-modal="true"` y `aria-label` en botones solo-ícono y switches de cookies.
- `src/styles/components/_brokers.scss`, `src/pages/Brokers.jsx`, `src/components/proyecto/WindowPanViewer.jsx`:
  - Ajustada tabla de categorías Brokers en `< md` (`160px` + 3 columnas visibles con scroll), reemplazada clase inválida `border-start-lg`, y corregida superposición de badges y altura mínima en `WindowPanViewer` (`clamp(260px, 65dvh, 760px)`).
- `src/styles/components/_cotizador-general.scss`, `src/styles/components/_inn.scss`, `src/styles/components/_proyectos.scss`, `src/styles/components/_invest.scss`, `src/styles/components/_cookies.scss`:
  - Corregidos `clamp()` invertidos, reemplazado `vh` por `dvh`, desactivado `background-attachment: fixed` en `< lg`, encapsulada regla `.rounded-circle.bg-danger` en `.lb-invest-page` y removido `touch-action: none` de `body.lb-cookie-blocking-active`.

## [0.9.250] - 2026-11-26

### Changed
- `src/components/proyecto/ProjectPanoramasModal.jsx`:
  - Permitida la distancia (`distance`) como opcional o nula; si viene vacía o `null`, se oculta completamente el indicador de distancia en la tarjeta y en el pie de foto de Fancybox.

## [0.9.249] - 2026-11-26

### Added
- `src/components/proyecto/ProjectPanoramasModal.jsx`:
  - Renderizado del título del modal con `dangerouslySetInnerHTML` para permitir etiquetas HTML enriquecidas (ej: `'UNA EXPERIENCIA <span>COTIDIANA</span>'`).
- `src/styles/components/_inn.scss`:
  - Añadido estilo destacado para `span` dentro del título `.lb-inn-panoramas-modal__title` (peso bold `700` y color blanco).

## [0.9.248] - 2026-11-26

### Added
- `src/components/proyecto/ProjectPanoramasModal.jsx`:
  - Soporte dinámico para `eyebrow` (subtítulo al lado de "Ubicación", por defecto "Experiencias"), `title` (por defecto "EL SUR, A TU MANERA") y `description` (con reemplazo automático de variable `{projectName}` / `{proyecto}`) configurables desde el backend.
- `src/pages/ProyectoDetalle.jsx`:
  - Sincronizado el botón de experiencias en la sección de Mapa (`btnText`) y los textos del modal con `projectContent.panoramas`.

## [0.9.247] - 2026-11-26

### Security
- Actualizado `package-lock.json` vía `npm audit fix`: corregidas vulnerabilidades en `vite` (6.4.3 -> 6.4.6) y `source-map-js`. Auditoría reporta 0 vulnerabilidades.

## [0.9.246] - 2026-11-25

### Changed
- `src/components/sections/VideosSection.jsx`:
  - Separada la sección "Proyecto Destacado del Mes" (`#proyecto-del-mes`) para consumir la configuración dinámica `featured_project` de `/api/v1/site-config` (nombre, comuna/ubicación, precio desde, etiquetas, imágenes y enlace al proyecto).
  - Eliminado el hardcodeo de búsqueda de proyecto ID 9 / "inn" y enlaces estáticos.
  - Fallbacks multimedia resueltos directamente a los recursos locales del frontend (`/images/home/...`), previniendo 404 por rutas inexistentes de backend.
- `src/components/sections/ProjectOfMonthSection.jsx`:
  - Separada la sección "Noticia / Colaboración del Mes" (`.lb-project-month`) para consumir `news_of_month` de `/api/v1/site-config` (o sección home).
  - Resueltos los fallbacks de foto y video directamente en el frontend (`/images/inn/RAPC_EXT_Elevacioen-Tarde_Media16.jpg` y `/video/maria gracia.mp4`), filtrando rutas no existentes de `/storage/` en backend.

## [0.9.245] - 2026-11-25

### Added
- `src/pages/StaticPage.jsx`:
  - Consumo reactivo de `/api/v1/pages/{slug}` para renderizar secciones con contenido enriquecido WYSIWYG (`sec.content`) editado desde Filament mediante `dangerouslySetInnerHTML`.

## [0.9.244] - 2026-11-25

### Changed
- `src/components/sections/ProjectOfMonthSection.jsx`:
  - Añadida validación de visibilidad `is_active !== false` desde la API de backend para ocultar la sección de forma automática si se desactiva desde la pestaña "Proyecto Destacado" en Site Settings.

## [0.9.243] - 2026-11-25

### Removed
- `src/components/sections/ProjectOfMonthSection.jsx`:
  - Eliminado fallback estático `projectOfMonthContent` de `content.js`. Ahora la sección y sus recursos multimedia se generan exclusivamente si existen en la respuesta de la API `/api/v1/pages/home`.
- `src/components/layout/Navbar.jsx`:
  - Eliminados fallbacks estáticos `defaultMainLinks`, `menuLinks` y `menuGroups`.
  - La navegación principal (`/api/v1/menus/header_main`) y el menú desplegable con enlaces planos y agrupaciones (`/api/v1/menus/header_dropdown`) se cargan 100% de forma dinámica desde el backend.
- `src/components/layout/Footer.jsx`:
  - Eliminados fallbacks estáticos `defaultCorporateLinks` y `defaultCopyrightLinks`. Todos los enlaces corporativos y legales provienen directamente de `/api/v1/menus/footer_corporate` y `/api/v1/menus/footer_legal`.
- `src/components/sections/Testimonials.jsx`:
  - Eliminado fallback a reseñas estáticas (`reviews: staticReviews`). Si no hay testimonios en `/api/v1/testimonials`, no se renderizan datos ficticios.

## [0.9.242] - 2026-11-25

### Added
- `src/components/sections/ProjectOfMonthSection.jsx`:
  - Consumo reactivo de sección `project_of_month` desde `/api/v1/pages/home` vía `apiFetch`.
  - Soporte de título, título destacado, texto, foto, video y botón CTA con resolución de URLs vía `resolveApiUrl`.
  - Fallback a datos estáticos de `projectOfMonthContent`.
- `src/components/layout/Navbar.jsx`:
  - Consumo dinámico de `/api/v1/menus/header_main` vía `apiFetch`.
  - Mapeo automático de links principales, destacados (`btn-highlight`), badges y targets con fallback a navegación estática.
- `src/components/layout/Footer.jsx`:
  - Consumo dinámico de menús `/api/v1/menus/footer_corporate` y `/api/v1/menus/footer_legal` vía `apiFetch`.
  - Mapeo responsivo con fallback a links corporativos y legales estáticos.

## [0.9.241] - 2026-11-25

### Added
- `src/components/sections/Testimonials.jsx`:
  - Consumo asíncrono de `/api/v1/testimonials` vía `apiFetch` para cargar testimonios reales desde la base de datos backend.
  - Mapeo dinámico de nombres, cargos, reseñas, fecha relativa, puntuación y avatars resueltos vía `resolveApiUrl`.
  - Fallback transparente a datos estáticos de `src/data/content.js`.

## [0.9.240] - 2026-11-25

### Added
- `src/components/proyecto/ProjectPanoramasModal.jsx`:
  - Campo opcional `description` en tarjetas de panoramas / experiencias del modal.
  - Renderizado condicional de descripción en el cuerpo de cada tarjeta y en el caption ampliado de Fancybox.
- `src/styles/components/_inn.scss`:
  - Estilo `.lb-inn-panoramas-modal__card-desc` con limitador de 2 líneas (`-webkit-line-clamp: 2`) para mantener uniformidad visual en slides de carrusel.

## [0.9.239] - 2026-11-25

### Added
- `src/pages/Brokers.jsx`:
  - Consumo dinámico de la API `/api/v1/brokers/portal` para sincronizar alianzas activas y galerías/eventos con la base de datos backend.
  - Soporte de fallback transparente a `src/data/brokers.js` en caso de carga o modo desconectado.
  - Sincronización automática de pestañas de eventos (`eventTabs`) y resolución de URLs de imágenes mediante `resolveApiUrl`.

## [0.9.238] - 2026-11-25

### Fixed
- `src/components/sections/VideoTextSection.jsx`:
  - Cambiados videos intermedios fuera de pantalla a `preload="none"` con reproducción controlada por `IntersectionObserver` (`rootMargin: 300px`), evitando conexiones MP4 concurrentes al cargar fichas de proyecto.
- `public/api-proxy.php`:
  - Agregado `CURLOPT_CONNECTTIMEOUT => 5` y reducido `CURLOPT_TIMEOUT` de 30s a 15s para liberar workers PHP más rápido ante demoras del upstream.

## [0.9.237] - 2026-11-25

### Fixed
- `src/lib/apiFetch.js`:
  - Habilitada deduplicación `inflight` para peticiones `GET` también en entornos dev y reintento único (350ms) ante errores de red transitorios o respuestas HTTP 429/5xx.
- `src/components/proyecto/Cotizador.jsx`:
  - Consultas acotadas por `proyecto_id` / `project_slug` (o `comuna_slug`) en modo universal en vez de descargar todo el catálogo paginado en cada ficha de proyecto.
  - Corregido envenenamiento de `plantasCache` (no cachea fallos parciales de páginas) y agregada deduplicación `plantasInflight`, chunking de páginas y estado explícito de error con botón "Reintentar" en lugar de mostrar falsamente "Sin plantas encontradas".
  - Agregado `prefetchPlantasBySlug`, control `loadedUrl !== targetUrl` durante cargas pendientes, reutilización de `gallery`/`cotiza_url`/`brochure` desde `selection.project` y resguardo de `replaceState` exclusivamente en rutas `/cotizador`.
- `src/pages/ProyectoDetalle.jsx`:
  - Prefetch paralelo de plantas por slug al entrar al detalle, reseteo inmediato al cambiar de proyecto y fusión de `resolvedProject` para evitar waterfalls y llamadas duplicadas.
- `src/components/proyecto/RelatedProjects.jsx` & `src/components/proyecto/ProjectTeamAgents.jsx`:
  - Agregado `disponible=1` en `RelatedProjects` por proyecto y omitida consulta redundante de asesores cuando `ProjectTeamAgents` ya recibe `data.agents`.

## [0.9.236] - 2026-11-25

### Added
- `src/data/brokers.js` & `src/pages/Brokers.jsx`:
  - Agregada definición del rol KAM y tarjeta destacada con información de contacto del KAM a cargo (Nicolás Muñoz).
- `src/data/users.js`:
  - Enriquecido mock del broker con `assignedKam`, precio en UF en cada venta (`priceUF`), porcentaje de comisión (`commissionPct`) y asignación de `project` a cada recurso de marketing.
- `src/pages/PerfilBroker.jsx`:
  - **Mis Datos**: Agregada tarjeta del KAM a cargo con botones directos a WhatsApp y Email.
  - **Historial de ventas**: Agregada columna "Precio (UF)" en la tabla, junto con 2 gráficos SVG responsive: evolución de ventas totales en UF y gráfico de torta (Donut) con distribución 3 INN – 1 BAUM – 1 CAPITANES.
  - **Comisiones**: Agregada columna "% Comisión".
  - **Recursos**: Agregadas pestañas de filtro por proyecto (`Todos`, `Edificio INN`, `Baum`, `Capitanes`, `General`) con etiquetas identificadoras por tarjeta.
- `src/styles/components/_perfil.scss`:
  - Estilos dedicados para la tarjeta de KAM en el dashboard (`.lb-dashboard__card--kam`).

## [0.9.235] - 2026-11-25

### Changed
- `src/components/proyecto/Cotizador.jsx`:
  - Botón "Cotizar" ahora abre enlace externo en una nueva ventana/pestaña (`target="_blank" rel="noopener noreferrer"`) inyectando parámetros UTM (`buildCotizaUrlWithUtms`), eliminando el modal con iframe interno y estados asociados.

## [0.9.234] - 2026-11-17

### Added
- `src/components/icons/amenities.jsx`:
  - Nuevos componentes de íconos animados para amenidades y espacios comunes con micro-animaciones al hacer hover (`startAnimation`/`stopAnimation`) usando `motion/react` y `createAnimatedIcon`:
    - `FlameKindlingIcon` (`flame-kindling`)
    - `HeaterIcon` (`heater`)
    - `ShoppingCartIcon` (`shopping-cart`)
    - `WavesVerticalIcon` (`waves-vertical`)
    - `CinemaIcon` (`cinema`)
    - `BuildingIcon` (`building`)
    - `LeafIcon` (`leaf`)
    - `UtensilsIcon` (`utensils`)
    - `CoffeeIcon` (`coffee`)
    - `DropletsIcon` (`droplets`)
    - `BikeIcon` (`bike`)
    - `FuelIcon` (`fuel`)
    - `SofaIcon` (`sofa`)
    - `FishingHookIcon` (`fishing-hook`)
    - `MicrowaveIcon` (`microwave`)
    - `PlantPotIcon` (`plant-pot`)
    - `GroceriesIcon` (`groceries`)
    - `WarehouseWavesIcon` (`warehouse-waves`)
- `src/pages/ProyectoDetalle.jsx`:
  - Registrados todos los nuevos íconos en `ICON_MAP` para mapeo directo con los datos provistos desde el backend en `espacios_items.icon_key`.

## [0.9.233] - 2026-11-17

### Fixed
- `src/pages/ProyectoDetalle.jsx`:
  - Corregido Fancybox en carrusel de galería (`ProjectGalleryCarousel`): movido el `Fancybox.bind` al ciclo de vida del propio componente `ProjectGalleryCarousel` con `useEffect([slides, galleryRef])`. Previamente no se ejecutaba porque el `useEffect` en `ProyectoDetalle` corría en el montaje inicial mientras `contentLoading` era `true` (`galleryRef.current` era `null` debido a `PageLoader`), saliendo con `return` prematuro y nunca volviendo a ejecutarse con `[]`.
  - Actualizado el `useEffect` del carrusel Bootstrap con dependencias `[contentLoading, gallerySlides]`.
  - Eliminado `target='_blank'` del botón de zoom y añadido `data-caption` con el nombre del POI.

## [0.9.232] - 2026-11-13

### Added
- `src/pages/ProyectoDetalle.jsx`:
  - Pin del proyecto interactivo: convertido a `<button type="button">` con click/pointer listener que activa y centra el POI principal del proyecto en el carrusel (`projectPoiIndex`).
  - Animación y sincronización bidireccional: al hacer click en la primera tarjeta del carrusel (POI del proyecto) o navegar hacia ella, el pin del proyecto en el mapa activa la clase `active` / `lb-inn-map__pin-inn--active` con animación de rebote y resplandor.
  - Tarjeta de POI principal en carrusel: icono `MapPin` y dirección visible configurada en el admin (`loc.address` / `loc.time` / `mapData.address`, e.g. "Vicente Pérez Rosales 991, Puerto Varas").
  - Exclusión de pines duplicados en el mapa para POIs marcados como `is_project`.
- `src/styles/components/_inn.scss`:
  - Estilos de botón interactivo para `.lb-inn-map__pin-inn` con `cursor: pointer`, hover optimizado y focus-visible.
  - Animación `@keyframes lb-pin-inn-bounce` y filtro drop-shadow con acento dinámico de proyecto (`--lb-project-accent`) para el estado activo.

## [0.9.231] - 2026-11-11

### Added
- `src/components/sections/ProjectFeatureSection.jsx`:
  - Recibe prop `carouselSpacing` (`{ top, bottom }`).
  - Aplica dinámicamente `paddingTop` y/o `paddingBottom` (admitiendo `px`, `rem`, etc., con fallback por defecto `0`) directamente sobre la columna `.col-lg-7.d-flex` del carrusel/video.
- `src/pages/ProyectoDetalle.jsx`:
  - Traspaso de `carousel_spacing` desde la API (`project_section`, `equipment` y `espacios`) a cada instancia de `ProjectFeatureSection`.

## [0.9.230] - 2026-11-11

### Fixed
- `src/styles/components/_inn.scss`: todos los fondos `linear-gradient` de botones/filtros/badges usan `--lb-project-gradient` del back (nueva variable `$inn-gradient`). Eliminados overrides en `.lb-project-btn` que pisaban gradiente y sombra del tema.

## [0.9.229] - 2026-11-11

### Fixed
- `src/styles/global.scss`: Restaurado parche global `.ratio::before { position: absolute; }` (evita que el pseudo-elemento de Bootstrap empuje el contenido), eliminado por error en e7cd483.

## [0.9.228] - 2026-11-11

### Removed & Fixed
- **Eliminados fallbacks fijos de Edificio INN cuando la API viene vacía**:
  - `src/components/sections/InteriorismoSection.jsx`: Eliminados diseñadores hardcodeados por defecto (`designers = []`), fondo SVG por defecto (`backgroundImage = null`), y renderizado condicional de columnas evitando caídas cuando no hay diseñadores configurados.
  - `src/components/sections/ProjectFeatureSection.jsx`: Eliminado fondo por defecto `'images/inn/Volcan.svg'` (`backgroundImage = null`).
  - `src/styles/components/_inn.scss`: Eliminado fallback CSS a `url(/images/inn/bg-montain.svg)` (`background-image: var(--lb-inn-proyecto-bg, none)`).
  - `src/components/sections/Recorridos360.jsx`: Eliminado catálogo constante `TOURS` y default prop (`tours = []`), retornando `null` si no hay recorridos definidos.
  - `src/components/proyecto/ProjectPanoramasModal.jsx`: Eliminado default a `PANORAMAS_CATEGORIES` y fondo por defecto a bosque de INN.
  - `src/components/proyecto/WindowPanViewer.jsx`: Restringido el visor de fotos de vistas fijas exclusivamente a unidades pertenecientes a INN.
  - `src/pages/ProyectoDetalle.jsx`: Eliminados títulos hardcodeados de INN en equipamiento, espacios e interiorismo (`'SOFISTICACIÓN EN CADA DETALLE'`, `'ESPACIOS DE OTRO NIVEL'`, `'MAESTRÍA EN CADA DETALLE'`) y fallback a `images/inn/ubicacion/nuevo.jpg` en la galería de ubicación.

## [0.9.227] - 2026-11-11

### Added
- `src/pages/ProyectoDetalle.jsx`:
  - Sección mapa: lectura de `bgColor` desde `projectContent.map.bg_color` / `entorno.bg_color` aplicando estilo inline condicional (`backgroundColor`) con fallback natural a `$inn-gold-light` (`--lb-project-accent-light`).
  - Sección interiorismo: lectura y pase de `namePosition` (`'overlay'` | `'above'`) al componente `InteriorismoSection`.
- `src/components/sections/InteriorismoSection.jsx`:
  - Soporte para prop `namePosition`.
  - Cuando `namePosition === 'above'`, renderiza el nombre y cargo en la parte superior antes de la tarjeta de foto con clase `.lb-inn-interiorismo__designer-btn--above` y contenedor `.lb-inn-interiorismo__designer-img-card`.
- `src/styles/components/_inn.scss`:
  - Agregadas reglas para `.lb-inn-interiorismo__designer-btn--above`: flujo vertical, título con `text-transform: uppercase`, espaciado inferior, contenedor de imagen con bordes redondeados (`border-radius: 8px`), y foto con esquinas redondeadas.

## [0.9.226] - 2026-11-11

### Added
- `src/components/PageLoader.jsx`: Incorporado isotipo institucional con animación de pulso (`.lb-loader-logo`) y soporte para mensajes opcionales (`message`).
- `src/pages/ProyectoDetalle.jsx`: Implementado estado de carga (`contentLoading`) con pantalla de espera branded (`PageLoader`) antes de renderizar la ficha, eliminando saltos de diseño y estados vacíos mientras se obtiene el contenido desde el backend. Si el proyecto no existe, renderiza `NotFound` limpiamente.

## [0.9.225] - 2026-11-11

### Fixed
- `public/.htaccess`: 
  - Añadido control de caché estricto (`no-cache, no-store, must-revalidate`) y `ExpiresByType text/html "access plus 0 seconds"` para evitar que los navegadores almacenen en caché `index.html` con URLs hash o rutas directas, lo cual provocaba desincronización de hashes tras nuevos despliegues.
  - En la regla de fallback SPA de `mod_rewrite`, excluido el prefijo `/assets/` (`RewriteCond %{REQUEST_URI} !^/assets/`) para evitar que chunks obsoletos retornen `index.html` (MIME `text/html`) con error `Failed to load module script`.
- `src/main.jsx`:
  - Registrado listener `window.addEventListener('vite:preloadError')` para recargar automáticamente la página (`location.reload()`) y descargar el bundle nuevo cuando un chunk lazy de Vite falla al cargarse por actualización de despliegue.

## [0.9.224] - 2026-11-10

### Changed
- `src/lib/apiFetch.js`: Desactivada la persistencia y lectura de caché (`sessionStorage`) en entornos de desarrollo (`import.meta.env.DEV`, `localhost`, subdominios `dev.*`, `test.*`). Se eliminan claves previas en sessionStorage al inicializar y se envía cabecera `Cache-Control: no-cache` para garantizar que cambios editoriales y CSS personalizado en el backend se reflejen de inmediato sin esperas ni purgas manuales. En producción se mantiene el almacenamiento en caché de 5 minutos.

## [0.9.223] - 2026-11-10

### Added
- `src/pages/ProyectoDetalle.jsx`: Soporte para imagen de fondo personalizable en la Sección Proyecto (`--lb-inn-proyecto-bg`) obtenida desde `projectContent.project_section.bg_image_url` del backend y pasada a `ProjectFeatureSection` mediante `backgroundImage`.

## [0.9.222] - 2026-11-10

### Fixed
- `src/styles/global.scss`: Eliminada la regla global `.ratio::before { position: absolute; }` que sacaba de flujo al pseudo-elemento generador de alto en Bootstrap 5, provocando colapso a 0px de altura en los contenedores `.ratio` del modal de Experiencias (`ProjectPanoramasModal`).
- `src/styles/components/_inn.scss`: En `.lb-inn-panoramas-modal__card`, asegurado `display: block; width: 100%; aspect-ratio: 16 / 9; position: relative; overflow: hidden;` en `.ratio` y `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;` en la imagen, garantizando renderizado y proporción adecuada.
- `src/pages/ProyectoDetalle.jsx`: Ajuste de alineación con `justify-content-around` en fila de especificaciones técnicas del proyecto.

## [0.9.221] - 2026-11-10

### Added
- `src/pages/ProyectoDetalle.jsx`: Soporte de inyección exclusiva de `custom_css` y `custom_js` configurados en la pestaña 'Identidad Visual, Paleta & Hero' del backend, con encapsulado IIFE y ciclo de vida limpio por proyecto.

## [0.9.220] - 2026-11-10

### Fixed
- `src/lib/resolveUrl.js`: Utilidad centralizada de resolución y saneamiento de URLs de medios con regex para eliminar barras accidentales previas a protocolos (`/https://...`).
- Componentes y páginas (`ProjectPanoramasModal`, `ProyectoDetalle`, `ProjectFeatureSection`, `InteriorismoSection`, `VideoTextSection`, `CarouselNav`, `ProjectCard`, `Cotizador`): Estandarizados con `resolveUrl` para garantizar que las URLs absolutas devueltas por la API se muestren sin prefijo local.

## [0.9.219] - 2026-11-10

### Fixed
- `src/pages/ProyectoDetalle.jsx`: Implementado `handleEspaciosSlideChange` y pasado a `onSlideChange` en `ProjectFeatureSection` de Espacios Comunes para sincronizar `activeEspacioSlide` con las flechas prev/next.
- `src/components/sections/ProjectFeatureSection.jsx`: Escucha de evento `slide.bs.carousel` para sincronía visual inmediata y guard con `currentSlideRef` para evitar re-triggers cíclicos de `.to()`.

## [0.9.218] - 2026-11-10

### Added
- `README.md` & `AGENTS.md`: Definición formal de entornos de API del backend Laravel: producción (`https://admin.ileben.cl/api/v1`) y desarrollo (`https://dev.ileben.cl/api/v1`).

## [0.9.217] - 2026-11-10

### Fixed
- `src/lib/apiFetch.js` & `src/lib/webmcp.js`: `resolveApiUrl()` convierte endpoints parciales (`/api/v1/...`) en la URL completa de la API (`https://dev.ileben.cl/api/v1/...`) con cabecera `Authorization: Bearer`.
- `vite.config.js`, `public/api-proxy.php` & `public/share.php`: URL completa por defecto (`https://dev.ileben.cl`) y plugin de compilación (`inject-dist-php-defaults`) para inyectar variables de entorno en `dist/api-proxy.php` y `dist/share.php` durante el build, eliminando el error `500 Internal Server Error` al desplegar `dist/`.

## [0.9.216] - 2026-11-10

### Changed
- `src/components/proyecto/Cotizador.jsx`: Botón "Cotizar" deshabilitado (`disabled={!activePlanta || !rawCotizaUrl}`) cuando el proyecto no posee `cotiza_url` configurado en el backend, eliminando el fallback de `CotizadorForm`.

## [0.9.215] - 2026-11-10

### Added
- `src/lib/utmSession.js` & `src/App.jsx`: Captura de parámetros UTM desde la URL en `sessionStorage` (`ileben-utms-session`) y sincronización con `/api/v1/site-config` del backend (`seo.utm_*_default`, `evento_sale`, `seo.sale_utm_campaign` y `seo.sale_campaign_override`) como fuente de verdad para UTMs por defecto y eventos especiales (Sale).
- `src/components/proyecto/Cotizador.jsx`: Al hacer clic en "Cotizar", si el proyecto tiene configurado `cotiza_url` ("URL Cotizar por defecto" en Información General de Filament), abre un modal Bootstrap con `<iframe>` inyectando las UTMs resueltas al link.
- `C:\laragon\app\back-ileben`: Campo `cotiza_url` ("URL Cotizar por defecto") agregado al final de la sección **Información General** en `ProyectoForm`, migración de base de datos y exposición en `ProyectoController`, `PlantController` y `ProjectDetailResource`.

## [0.9.214] - 2026-11-09

### Added
- `AGENTS.md` (frontend y backend): Directiva obligatoria estricta prohibiendo terminantemente inventar, asumir o alucinar ubicaciones de proyectos inmobiliarios. Alcance geográfico oficial fijado como política inmutable a "el sur de Chile y Santiago", requiriendo que comunas o proyectos específicos provengan 100% de consultas vivas a la base de datos o API.

## [0.9.213] - 2026-11-09

### Changed
- Eliminada toda mención a Temuco en metadatos, descripciones SEO, Open Graph, Twitter Cards, catálogo de agentes (`auth.md`, `ai-catalog.json`, `markdown.php`), cotizador y formulario de inversión. Áreas de venta estandarizadas estrictamente a "el sur de Chile y Santiago".

## [0.9.212] - 2026-11-09

### Added
- `public/poppy.php` y `public/.well-known/poppy.json`: Manifiesto de descubrimiento de **Personal Agent Protocol (Poppy)** (`protocol_version: 0.1`) con resolución dinámica de dominio y emisor para cumplir con la validación de `https://personalagentprotocol.org`.
- `public/oauth-server.php`: Descriptor dinámico RFC 8414 con binding de `poppy_domains`, `revocation_endpoint`, `token_endpoint` y `authorization_endpoint`.
- `c:\laragon\app\back-ileben\routes\web.php`: Rutas homólogas en backend Laravel para `/.well-known/poppy.json` y metadatos de Poppy en `/.well-known/oauth-authorization-server`.

## [0.9.211] - 2026-11-09

### Added
- `public/share.php`: Inyección server-side de Open Graph tags (`og:url`, `og:type`, `og:title`, `og:description`, `og:image`, `og:image:secure_url`, `og:logo`) para todas las solicitudes a `/proyectos/:slug` sin depender del User-Agent.
- `index.html` & `src/hooks/useSeo.js`: Añadida etiqueta `<meta property="og:logo" content="..." />` con isotipo oficial de marca.

### Changed
- `public/.htaccess`: Regla de reescritura de proyectos generalizada para que cualquier crawler, auditor SEO o navegador obtenga el HTML con metadatos Open Graph inyectados antes de la ejecución de React.

## [0.9.210] - 2026-11-09

### Added
- `public/robots.txt`: Reglas explícitas RFC 9309 para crawlers de IA (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot` en Allow; `GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot` en Disallow) y directiva Content Signals (`Content-Signal: ai-train=no, search=yes, ai-input=no`).
- `public/sitemap.xml`: Sitemap canónico nativo en el root público con URLs oficiales, changefreq y prioridades.
- `public/.well-known/api-catalog` y `api-catalog.json`: Catálogo de APIs RFC 9727 / RFC 9264 con MIME `application/linkset+json`.
- `public/.well-known/openid-configuration` y `oauth-authorization-server`: Metadatos RFC 8414 para descubrimiento OAuth/OIDC de agentes.
- `public/.well-known/oauth-protected-resource`: Descriptor RFC 9728 de recursos protegidos, scopes y métodos soportados.
- `public/auth.md`: Documento Markdown en raíz con instrucciones de autenticación y consumo de APIs para agentes.
- `public/.well-known/mcp/server-card.json`: MCP Server Card SEP-1649 para descubrimiento automático del servidor MCP de Leben.
- `public/.well-known/agent-skills/index.json`: Índice de descubrimiento de skills (Agent Skills Discovery RFC v0.2.0).
- `public/.well-known/ai-catalog.json`: Manifiesto ARD (Agentic Resource Discovery) con identificadores URN y representativeQueries.
- `public/markdown.php`: Negociación de contenido `Accept: text/markdown` para entregar Markdown nativo con cabeceras `Content-Type: text/markdown` y `x-markdown-tokens`.
- `public/.htaccess`: Cabeceras Link RFC 8288 para descubrimiento de agentes (`api-catalog`, `service-desc`, `related`, `help`), reglas CORS para `.well-known` y bypass de SPA fallback para archivos de agentes.
- `src/lib/webmcp.js`: Implementación de la API WebMCP (`document.modelContext.registerTool`) y anotaciones declarativas en formularios de búsqueda y cotización.

## [0.9.209] - 2026-11-09

### Added
- `src/hooks/useSeo.js`: Metadatos Open Graph y Twitter Cards enriquecidos (`og:site_name`, `og:locale`, `og:image:secure_url`, `og:image:alt`, `twitter:site`, `twitter:image:alt`), resolución dinámica del origen según el entorno (`window.location.origin` / `VITE_SITE_URL`), normalización a URLs absolutas y prevención de duplicación del sufijo de marca en títulos.
- `public/share.php`: Script nativo ultraliviano (solución Ponytail) para interceptar crawlers de redes sociales (WhatsApp, Facebook, Twitter/X, LinkedIn, Telegram, Slack) e inyectar dinámicamente Open Graph y Twitter Cards en `index.html` para proyectos con caché de 1 hora. Configuración 100% dinámica desde variables de entorno (`API_TARGET`, `DEV_API_TARGET`, `API_TOKEN`, etc.), sin URLs hardcodeadas.
- `public/api-proxy.php`: Eliminadas credenciales y URLs fijas. Configuración dinámica leída desde variables de entorno del servidor o `.env` / `.env.local`.
- `public/.htaccess`: Regla RewriteCond para enrutar scrapers sociales hacia `share.php` en rutas `/proyectos/*` antes del fallback SPA de React.
- `index.html`: Etiquetas base Open Graph y Twitter Cards completas (`og:site_name`, `og:locale`, `og:image:secure_url`, `og:image:alt`, `twitter:site`, `twitter:image:alt`).

### Changed
- `src/pages/ProyectoDetalle.jsx`: Prioridad mejorada para selección de imagen Open Graph y Twitter Card del proyecto (renders de portada, overview collage, carrusel de proyecto, plano de planta seleccionada en vez del logotipo hero).

## [0.9.208] - 2026-11-09

### Changed
- `src/lib/projectUtils.js`: Función `formatPriceUF` modificada para redondear valores (`Math.round`) y eliminar decimales (`formatNumber(rounded, 0)`), mostrando precios en UF limpios y redondeados (ej: `UF 3.129`), manteniendo los decimales en superficies (`formatMeters`).

## [0.9.207] - 2026-11-09

### Added
- `src/components/proyecto/Cotizador.jsx`: Banner de alerta informativo (`.lb-proj-det-cot-empty-alert`) con icono de advertencia, explicación contextual de por qué no hay resultados y botones de 1 clic ("Quitar filtro dormitorios", "Ver todo {proyecto}", "Limpiar filtros").
- `src/components/proyecto/Cotizador.jsx`: Estado vacío amigable `.lb-proj-det-cot-no-results` en la tarjeta de plano para evitar mostrar esquicio roto o precio "UF -" cuando no hay plantas coincidentes.

### Changed
- `src/components/cotizador/BuscadorDepartamentos.jsx`: Filtros en cascada dinámicos. Las opciones de dormitorios (`availableDormitoriosOptions`) ahora se filtran automáticamente por el proyecto o comuna seleccionados, auto-limpiando la tipología si no existe en la nueva selección.
- `src/components/proyecto/Cotizador.jsx`: Validación automática reactiva de filtros en cascada para auto-limpiar tipología u orientación incompatible al cambiar de proyecto o comuna. Botón "Cotizar" deshabilitado (`disabled={!activePlanta}`) cuando no hay planta activa seleccionada.

## [0.9.206] - 2026-11-09

### Added
- `src/hooks/useSeo.js`: Hook nativo ultraliviano (0 dependencias) para gestión reactiva de metadatos (`document.title`, description, canonical, robots, Open Graph, Twitter Cards y Schema JSON-LD).
- `public/robots.txt`: Archivo estático con directivas de rastreo de producción y referencia al sitemap canónico.
- Schemas JSON-LD: `RealEstateAgent` y `WebSite` en portada; `ApartmentComplex` y `AggregateOffer` en detalle de proyectos.
- Open Graph y Twitter Cards base en `index.html` para scrapers y previsualización en WhatsApp y redes sociales.

### Changed
- `index.html`: Carga asíncrona no bloqueante de Google Fonts (`preload` + `media="print" onload="this.media='all'"`).
- `public/.htaccess`: Reglas de compresión `mod_deflate`, cabeceras de caché `mod_expires`, redirección 301 de normalización trailing slash y bypass de rewrite para `robots.txt` y `sitemap.xml`.
- `src/App.jsx`: Eliminado retardo artificial de 800ms de carga del loader inicial (unblock FCP/LCP); reemplazadas rutas duplicadas con redirección reactiva canónica (`/inversionistas` a `/invest`, `/quienes-somos` a `/nosotros`, `/trabaja-con-nosotros` a `/trabaja-en-leben`, `/politica-de-cookies` a `/cookies`).
- `src/components/SplitTitle.jsx`: Añadido atributo `aria-label` en el encabezado contenedor para evitar fragmentación de lectura en lectores de pantalla (VoiceOver/NVDA).
- `src/components/layout/Footer.jsx`: Añadido atributo `alt="Leben Grupo Inmobiliario"` en el logo corporativo.
- `src/components/TrabajaForm.jsx` y `src/components/proyecto/CotizadorForm.jsx`: Vinculados atributos `htmlFor` de labels con `id` de inputs/selects, y añadidos `aria-label` descriptivos.
- `src/components/proyecto/Cotizador.jsx`: Generación dinámica y contextual del atributo `alt` en la imagen del plano arquitectónico.
- `back-ileben/routes/web.php`: Actualizado generador de `sitemap.xml` para reflejar rutas reales del frontend React y depurar rutas muertas 404.

## [0.9.205] - 2026-11-05

### Fixed
- `src/lib/projectUtils.js`: Corregido `ORIENTACION_LABELS` donde los códigos inmobiliarios chilenos de la API `'P'` y `'SP'` estaban asignados erróneamente a `'Patio'` y `'Sin Patio'`, mapeándolos a `'Poniente'` y `'Sur-Poniente'`. Mapeado también `O` a `'Oriente'`, `NP` a `'Nor-Poniente'`, `NO` a `'Nor-Oriente'`, `SO` a `'Sur-Oriente'`, `PSO` y `NS`.
- `src/components/cotizador/BuscadorDepartamentos.jsx`: Deduplicadas las opciones de orientación para eliminar redundancias y remover "Patio".

### Changed
- `src/lib/projectUtils.js`: Nuevos helpers `formatPriceUF`, `formatMeters`, `formatNumber` y `formatPrograma` para garantizar que precios y superficies no se redondeen a enteros sino que se presenten como flotantes de hasta 2 decimales en formato chileno (`es-CL`).
- `src/components/proyecto/Cotizador.jsx`: Reemplazado `Math.round()` por `formatMeters` y `formatPriceUF` en superficie útil, terraza, superficie total y precio (`precio_final || precio_lista`). Formateada la tipología a "X dormitorio(s) + Y baño(s)" con distinción singular/plural y label a "Dormitorios y Baños".
- `src/components/proyecto/RelatedProjects.jsx`: Reemplazado redondeo entero por `formatMeters` y `formatPriceUF`, y aplicada nomenclatura de dormitorios completa.
- `src/pages/ProyectoDetalle.jsx`, `src/data/projects.js`, `src/data/content.js`: Actualizada nomenclatura de "dorm/dorms" a "dormitorio/dormitorios" singular y plural, y precio en barra técnica con hasta 2 decimales.

## [0.9.204] - 2026-11-04

### Added
- `ProjectFeatureSection.jsx`: botones prev y next de navegación (`.lb-proj-det-gallery-arrow`) replicando el diseño circular con blur y hover rojo del cotizador en todos los carruseles de proyectos (fachadas, equipamiento y espacios).
- `ProyectoDetalle.jsx`: aplicado diseño `.lb-proj-det-gallery-arrow` a los controles prev y next de `ProjectGalleryCarousel`.

## [0.9.203] - 2026-11-04

### Changed
- `Cotizador.jsx`: ajustada prioridad de imagen de planta en el cotizador para mostrar exclusivamente la imagen interior (`interior_image_url`), utilizando la portada (`cover_image_url` / `imageUrl`) únicamente como fallback si no existe imagen interior.

## [0.9.202] - 2026-11-04

### Added
- `Cotizador.jsx`: función `toAbsoluteUrl` para asegurar que las URLs de miniaturas y multimedia provenientes de la API se resuelvan como URLs absolutas completas sin importar el dominio o puerto del frontend.
- `ProjectTeamAgents.jsx`: soporte completo para `resolved_avatar_url` de los asesores con fallback seguro ante imágenes rotas (`onError`).

### Fixed
- `back-ileben`: `Proyecto.php`, `ProjectGallery.php`, `ProjectDetailResource.php` y `EnrichesPlantPayload.php` actualizados para emitir `thumbnail_url` absolutos (`url(...)`) y asegurar que los avatares manuales de Curator en `Asesor` (`resolved_avatar_url`) se entreguen en los endpoints de proyectos y contenido web.

## [0.9.201] - 2026-11-04

### Added
- `Cotizador.jsx`: integración de la galería real del proyecto vía `/api/v1/proyectos/{id}/gallery` unificada junto a la planta arquitectónica (índice 0 = planta/render, índices 1..N = fotos de galería).
- `Cotizador.jsx`: resolución dinámica del Brochure PDF por proyecto desde la API (`/api/v1/proyectos/{slug}/content` o `activeProject.brochure_pdf_url`), con nombre de archivo de descarga dinámico según el proyecto.
- `Cotizador.jsx`: módulo de caché en memoria (`projectGalleryCache` y `projectBrochureCache`) para transiciones instantáneas entre proyectos.

### Changed
- `apiFetch.js`: soporte automático para respuestas JSON donde el payload no está envuelto en una clave `data` (ej. `/gallery`), retornando el payload completo sin fallar a `undefined`.
- `Cotizador.jsx`: eliminados todos los mockups y excepciones hardcodeadas para Edificio INN (`isInn`, `Brochure_Digital_2026.pdf`, corte `slice(1)` de miniaturas, índice inicial forzado a 1).
- `ProyectoDetalle.jsx`: paso directo de `brochureUrl` al componente `Cotizador`.

## [0.9.200] - 2026-11-04

### Added
- `CotizadorForm.jsx`: sincronización de la imagen exacta de la planta seleccionada (`mainImage`), con fallback automático al placeholder `/images/placeholder-floorplan.svg` y selector rápido adaptativo.
- `CotizadorForm.jsx`: campo RUT con formateo dinámico y validador chileno (módulo 11) mediante `validateRut` y `formatRut` de `chileUtils.js`.
- `Cotizador.jsx`: en cotizador universal, se despliega el nombre del proyecto activo en una fila completa superior dentro de `.lb-proj-det-cot-detail-grid` (`grid-column: 1 / -1`), ubicando planta, superficie y demás detalles ordenadamente debajo.

### Changed
- `_proyecto-detalle.scss`: soporte de diseño para `.lb-proj-det-cot-detail-item--project` ocupando el ancho completo de la grilla de detalles.

## [0.9.199] - 2026-11-04

### Added
- Función `getDynamicPriceRanges(projects)` en `src/lib/projectUtils.js` que deriva rangos de precios UF dinámicamente según los proyectos reales en base de datos.
- Soporte en `matchPrecio` para rangos de renta líquida (CLP) y UF con equivalencia de dividendo/capacidad hipotecaria.

### Changed
- `Diferenciadores.jsx`: opciones de `Precio UF` cargadas dinámicamente desde `/api/v1/proyectos` usando `getDynamicPriceRanges`.
- `ProjectsCatalog.jsx`: estandarizado cálculo de rangos de precios usando `getDynamicPriceRanges(rawProjects)`.

## [0.9.198] - 2026-11-04

### Added
- Animación interactiva de filtrado con `motion/react` (`AnimatePresence` y `motion.div` con transición `scale` y `fade out`) al filtrar proyectos en `ProjectsCatalog.jsx`.

### Changed
- `ProjectsCatalog.jsx`: botón "Resetear filtros" reubicado al interior de la barra de filtros (`.lb-filter-bar`), alineado a la derecha mediante `ms-auto`.
- `CotizadorGeneral.jsx`: conectado callback `onReset` en `ProjectsCatalog` para restablecer filtros globales y categoría.

## [0.9.197] - 2026-11-04

### Added
- Sincronización del filtro de categoría/intención ("Para vivir", "Para inversión", "Entrega inmediata", "En construcción") entre `BuscadorDepartamentos` y el catálogo inferior `ProjectsCatalog` en la página del cotizador (`CotizadorGeneral.jsx`).
- Función utilitaria `filterProjectsByCategory` en `projectUtils.js` para filtrar proyectos según intención (etapas de entrega inmediata/construcción o tipologías orientadas a inversión/vivienda).
- Parámetro `category` soportado en `ProjectsCatalog.jsx` para filtrar el listado visual de proyectos por pestaña seleccionada.

## [0.9.196] - 2026-11-04

### Added
- `Cotizador.jsx`: Soporte multiselect interactivo con checkboxes en `FilterDropdown` para los dropdowns de Comuna y Tipología, permitiendo marcar/desmarcar opciones sin cerrar el menú.
- Botón "Limpiar" y contador de opciones elegidas dentro de cada menú desplegable multiselect en el cotizador.
- `formatComuna` exportada desde `projectUtils.js` para estandarizar comunas en Title Case tanto en Home como en Cotizador.
- Opciones de tipología en `Cotizador.jsx` agrupadas consistentemente con el Home (`Studio`, `1 Dorm`, `2 Dorm`, `3 Dorm`, `4+ Dorm`).

## [0.9.195] - 2026-11-04

### Fixed
- `Cotizador.jsx`: Corrección de `TypeError: (b || "").trim is not a function` cuando `filters.comuna` o `filters.tipologia` son arrays (multiselect).
- Normalización en `norm()` y uso de `matchComuna()` en el cálculo de `filterOptions` y `afterComunaProjects` en lugar de llamadas directas a `.trim()` sobre arrays.
- Adaptación de `FilterDropdown` para renderizar correctamente etiquetas cuando `selected` es un array.

## [0.9.194] - 2026-11-04

### Added
- Filtros multiselect de Ubicación y Tipo en el Home (`Diferenciadores.jsx`) con componente flotante `MultiselectPill`, checkboxes individuales, conteo dinámico y botón de limpieza.
- Opciones dinámicas de tipos sincronizadas con el backend (`Studio`, `1 Dorm`, `2 Dorm`, `3 Dorm`, `4+ Dorm`) y comunas dinámicas en Title Case derivadas de `/api/v1/proyectos`.
- Soporte para arrays y múltiples valores en `matchComuna`, `matchTipologia` y `toArray` en `projectUtils.js`.
- Acciones `toggleFilterItem` y `clearFilterField` en `filterSlice.js` para manejo multiselección.

### Changed
- `CotizadorGeneral.jsx`, `Cotizador.jsx` y `ProjectsCatalog.jsx`: adaptados para evaluar filtros múltiples (arrays o listas separadas por coma en URL) en tipologías y comunas.
- `BuscadorDepartamentos.jsx`: extracción del primer valor cuando recibe filtros en formato array.

## [0.9.193] - 2026-11-04

### Added
- Sincronización global del filtro de búsqueda entre la página de inicio (`Diferenciadores.jsx`) y el cotizador (`CotizadorGeneral.jsx`, `BuscadorDepartamentos.jsx`, `Cotizador.jsx`) mediante nuevo slice de Redux Toolkit (`filterSlice.js`).
- Funciones utilitarias `matchTipologia` y `matchPrecio` en `projectUtils.js` para matching flexible de tipologías (rangos, distribución "1D", "2D") y rangos de precio UF ("Hasta 3.000 UF", "3.000-6.000 UF", "6.000+ UF").

### Changed
- `Diferenciadores.jsx`: Opciones de ubicación cargadas dinámicamente desde API (`/api/v1/proyectos`), valores vinculados a Redux y navegación directa al cotizador (`/cotizador?...`) sin saltar al catálogo inferior.
- `CotizadorGeneral.jsx`: Detección automática de filtros desde Redux y query params de URL, activación directa del Cotizador con departamentos filtrados sin requerir filtrar nuevamente, y preservación de criterios en `BuscadorDepartamentos` al modificar búsqueda.
- `Cotizador.jsx`: Integración de filtros por tipología y precio con `matchTipologia` y `matchPrecio`, y notificación de cambios de filtro (`onFilterChange`) para mantener sincronía bidireccional.

## [0.9.192] - 2026-11-03

### Fixed
- Corrección de prefijo erróneo de URL base (`/https://...`) en videos de `VideoTextSection` y `ProjectFeatureSection`: ahora se detectan URLs absolutas (`http://`, `https://`, `data:`, `blob:`) y rutas ya prefijadas evitando anteponer `BASE_URL`.
- Soporte para URLs absolutas y remotas de Curator en imágenes de fondo de `ProjectFeatureSection` e `InteriorismoSection`.

## [0.9.191] - 2026-11-03

### Added
- Badge de zoom visual (`.lb-img-zoom-badge` con `ZoomIn`) y cursor interactivo `zoom-in` en todas las instancias de Fancybox restantes:
  - Sección de Espacios Comunes y Equipamiento (`ProjectFeatureSection.jsx`): tanto en las diapositivas del carrusel como en la vista principal del modal de espacios (`inn-espacios`).
  - Modal de panoramas del entorno (`ProjectPanoramasModal.jsx`): en las tarjetas de panoramas por categoría (`panoramas-*`).
  - Visor de recorridos virtuales (`Recorridos360.jsx`): en las vistas de planos y vistas maestras cuando son imágenes (`recorridos-360`).

## [0.9.190] - 2026-11-03

### Added
- Badge indicador de zoom visual estilo Apple HIG (`.lb-img-zoom-badge`) fijo en la esquina superior derecha de imágenes ampliables (planta en cotizador y tarjetas de galería).
- Indicador con icono `ZoomIn` y material translúcido con desenfoque (`backdrop-filter`) visible estáticamente para comunicar affordance de clic/zoom antes de interactuar.
- Cursor interactivo `zoom-in` nativo en los contenedores de imagen ampliables (`.lb-img-trigger`).

## [0.9.189] - 2026-11-02

### Fixed
- Deshabilitado el caché de `sessionStorage` en `apiFetch` durante desarrollo (`!import.meta.env.DEV`), permitiendo ver actualizaciones del backend en tiempo real sin esperar 5 minutos de TTL.
- Expuesta función global `window.clearApiCache()` en consola para purga instantánea manual del caché de sesión si existieran entradas previas.

## [0.9.188] - 2026-11-02

### Changed
- `ProyectoDetalle.jsx`: Los proyectos (incluyendo INN) se consumen 100% desde los endpoints de backend (`/api/v1/proyectos` y `/api/v1/proyectos/:slug/content`) como única fuente de verdad.
- `ProyectoDetalle.jsx`: Eliminados todos los fallbacks estáticos de INN (`INN_TABS`, `INN_THEME`, `INN_SLIDES`, etc.). Barra de navegación desktop/mobile (`projectTabs`) y renderizado de secciones generados dinámicamente según contenido retornado por la API.
- `src/data/projects.js`: Marcado como deprecated, eliminados datos mock comentados y dependencias huérfanas.
- `src/components/proyecto/ProjectPanoramasModal.jsx`: Eliminada variable redundante `base` a nivel de módulo para cumplir con ESLint.

## [0.9.187] - 2026-10-28

### Changed
- `ProyectoDetalle.jsx`: ocultada condicionalmente la sección de Mapa (`lb-inn-map`) y la galería sincronizada si el proyecto no tiene imagen de mapa configurada (`mapData.hasMap`).

## [0.9.186] - 2026-10-28

### Added
- `src/components/proyecto/ProjectPanoramasModal.jsx`: Soporte para prop `backgroundImage` dinámica configurada desde el backend, reemplazando la imagen de fondo estática del modal de panoramas.
- `src/pages/ProyectoDetalle.jsx`: Pasado `projectContent?.panoramas?.bg_image_url` al modal de panoramas.

## [0.9.185] - 2026-10-28

### Added
- `src/pages/ProyectoDetalle.jsx`: Soporte prioritario para `projectContent?.espacios?.video` en el tercer banner intersticial posterior a Espacios Comunes, con fallback a `videoInterstitials[2]`.

## [0.9.184] - 2026-10-28

### Added

- `src/pages/ProyectoDetalle.jsx`: Pasadas propiedades `eyebrow` y `title` a cada `<VideoTextSection />` (intersticiales entre secciones 1, 2 y 3) para permitir textos jerárquicos y editables sobre los videos de fondo.

## [0.9.183] - 2026-10-28

### Added

- `src/components/sections/Recorridos360.jsx`: Soporte completo para títulos y eyebrows dinámicos (`title`, `eyebrow`), enlace de descarga de folleto (`brochureUrl`) y resolución flexible de subvistas/interiores (`interiores` o `images`).
- Navegación interactiva por subtabs para alternar entre diferentes interiores de un tour (fotos de plantas/masterplan o iframes 360 Matterport/La Nube).
- `src/pages/ProyectoDetalle.jsx`: Mapeo de `virtualToursTitle`, `virtualToursEyebrow` y `virtualToursBrochure` desde la respuesta de la API hacia `<Recorridos360 />`.

## [0.9.182] - 2026-10-28

### Added

- `src/pages/ProyectoDetalle.jsx`: Integración 100% dinámica con el endpoint `GET /api/v1/proyectos/{slug}/content` de Laravel.
- Soporte para renderizado dinámico de todas las secciones: Hero (video, logo, SplitTitle), Barra Técnica, Sección Proyecto (slides, oferta destacada), 3 banners de video intermedios, Equipamiento (marcas aliadas, slides y modal de ambientes), Recorridos 360 / Masterplan, Espacios comunes (con íconos mapeados y carrusel sincronizado), Mapa interactivo (coordenadas de pin y puntos de interés POIs), Interiorismo (diseñadores de autor), Modal Panoramas por categorías y Asesores de contacto / Waze.
- Fallback seguro a los datos canónicos predeterminados para evitar pantallas en blanco en proyectos nuevos o con campos editoriales vacíos.

### Changed

- `src/pages/ProyectoDetalle.jsx`: Removida la restricción `!isInnProject` permitiendo que cualquier proyecto de la base de datos despliegue su ficha enriquecida de forma inmediata.

## [0.9.181] - 2026-10-26

### Added

- `src/pages/ProyectoDetalle.jsx`: Agregada la marca de agua de vista temporal (`watermark-mockup.svg` - "TEMPORAL — EN CONSTRUCCIÓN") y fondo hero institucional para proyectos que aún no cuentan con contenido editorial en backend. Inyectada la clase `bg-dark` al `Navbar` exclusivamente en proyectos sin data para garantizar alto contraste con los logos y enlaces.
- `src/components/layout/Navbar.jsx`: Soporte para prop `className` opcional en la etiqueta `<nav>` raíz y ajuste de enlaces dinámicos de anclas limitado a rutas de proyectos con contenido canónico activo (`/proyectos/inn`).
- `src/styles/components/_static-page.scss`: Habilitada la clase `.lb-is-mockup` como selector independiente para su uso transversal en vistas en integración.

## [0.9.180] - 2026-10-26

### Changed

- `PROJECT-BACKEND-INTEGRATION.md`: Actualizada la especificación arquitectónica a la versión 1.1.0 documentando la culminación del estándar canónico de proyectos en frontend (`ProyectoDetalle.jsx`), eliminación de archivos obsoletos, modularización de componentes genéricos, adición del campo `theme_colors` en la entidad `project_details` / Endpoint 2 para tokens CSS y estado de progreso de la Fase 5.

## [0.9.179] - 2026-10-26

### Added

- `src/components/proyecto/ProjectTeamAgents.jsx`: Componente genérico estandarizado de asesores de contacto y agendamiento adaptado desde `InnTeamAgents.jsx`, integrando asesores vía API (`include_asesores=1`).
- `src/components/proyecto/ProjectPanoramasModal.jsx`: Modal genérico de experiencias y panoramas parametrizable por proyecto adaptado desde `InnPanoramasModal.jsx`.

### Changed

- `src/pages/ProyectoDetalle.jsx`: Adoptada la arquitectura completa de Edificio INN como estándar canónico para `/proyectos/:slug` y `/proyectos/:slug/planta/:plantaId`, con soporte de tematización dinámica por CSS Custom Properties (`--lb-project-accent`, `--lb-project-gradient`, `--lb-project-btn-shadow`), y tarjeta informativa de integración backend para proyectos sin contenido editorial disponible.
- `src/styles/components/_inn.scss` y `_inn-team-agents.scss`: Agregado soporte de variables CSS personalizables por proyecto, manteniendo el estándar Gold de INN como valor predeterminado y clases `.lb-project-detail`, `.lb-project-btn`.
- `src/App.jsx`: Redirigida la ruta de prueba `/inn-test` a `/proyectos/inn` mediante `<Navigate replace />` y removido el import redundante de `Inn.jsx`.
- `src/components/layout/Navbar.jsx`: Actualizadas las anclas de subnavegación para rutas `/proyectos/:slug` con los tabs del nuevo estándar canónico (`#proyecto`, `#departamentos`, `#cotizador`, `#espacios`, `#ubicacion`, `#interiorismo`, `#contacto`).
- `src/data/content.js` y `src/components/sections/VideosSection.jsx`: Actualizados botones de llamada a la acción hacia `/proyectos/inn`.

### Fixed

- `src/pages/ProyectoDetalle.jsx`: Restaurado enlace `data` al Cotizador (`getProjectBySlug('inn')?.cotizador`) y binding dinámico de Fancybox para la galería interactiva (`#innGalleryCarousel`).
- `src/styles/components/_proyecto-detalle.scss`: Preservada la hoja de estilos compartida requerida por `Cotizador.jsx`, `RelatedProjects.jsx` y `Alternatives.jsx`.

### Removed

- Eliminados 9 subcomponentes estáticos obsoletos de la versión anterior: `ProjectHero.jsx`, `ProjectTabs.jsx`, `ProjectOverview.jsx`, `FloorPlans.jsx`, `Vista360.jsx`, `SpacesGallery.jsx`, `LocationSection.jsx`, `BottomGallery.jsx`, `TeamAgents.jsx`.
- Eliminado `src/pages/Inn.jsx`, consolidado en `src/pages/ProyectoDetalle.jsx`.

## [0.9.178] - 2026-10-26

### Added

- `PROJECT-BACKEND-INTEGRATION.md`:
  - Generado documento técnico maestro de arquitectura e integración entre el backend Laravel + Filament y el frontend React, con inventario completo de contenidos hardcodeados, mapa de endpoints existentes y propuestos, modelo de datos relacional ERD y plan de implementación en 6 fases.
  - Ajustada delimitación geográfica oficial de proyectos en el sur de Chile exclusivamente a Puerto Varas, Valdivia y Puerto Montt.
  - Documentada la adopción de `src/pages/Inn.jsx` como estándar canónico obligatorio para todas las fichas de proyectos del catálogo, desechando la arquitectura previa de `ProyectoDetalle.jsx`.
  - Añadida sección de roadmap futuro (Fase 7 Post-MVP) para la gestión integral de cuentas de usuario/cliente (compradores) y brokers en Laravel + Filament.

## [0.9.177] - 2026-10-21

### Added

- `public/.htaccess`:
  - Agregada regla con `mod_headers` para permitir la política `goog#html` de Google Analytics / GTM en la cabecera `Content-Security-Policy: trusted-types`.

## [0.9.176] - 2026-10-21

### Changed

- `src/components/common/Turnstile.jsx`:
  - Implementada tolerancia a fallos y fallback automático cuando Cloudflare rechaza el dominio (ej. subdominios de staging/test como `test.ileben.cl` o `dev.ileben.cl`), generando token de pruebas para no bloquear envíos en ambientes no registrados en Cloudflare.
  - Agregado mecanismo de contingencia para producción con reintento y confirmación manual en caso de bloqueos por adblockers o fallas de red.

## [0.9.175] - 2026-10-21

### Added

- `src/components/layout/Footer.jsx`:
  - Agregado estado activo (`active`) dinámico a los enlaces del pie de página (`corporateLinks` y `copyrightLinks`), resolviendo la ruta actual (`location.pathname`) y soportando alias de páginas estáticas (`slugAliases`).
- `src/styles/components/_footer.scss`:
  - Agregada regla de estilo para `.lb-footer-link.active` con color rojo corporativo (`$lb-red`) y tipografía destacada (`font-weight: 600`).
- `src/pages/StaticPage.jsx`:
  - Habilitado renderizado de HTML en párrafos (`dangerouslySetInnerHTML`) para permitir enlaces e hipervínculos internos/externos en el cuerpo de las páginas estáticas.
- `src/data/staticPages.js`:
  - Agregado hipervínculo mailto al correo `seleccion@ileben.cl` en la sección "Trabaja con nosotros".

## [0.9.174] - 2026-10-21

### Fixed

- `src/components/layout/Footer.jsx`:
  - Corregido renderizado condicional de enlaces en el pie de página: se utiliza `<Link to={...}>` cuando el enlace contiene una ruta interna `to`, y `<a href={...}>` con `target="_blank"` y `rel="noopener noreferrer"` cuando contiene una URL externa `href`.

## [0.9.173] - 2026-10-21

### Changed

- `src/data/staticPages.js`:
  - Asignada nueva imagen hero corporativa personalizada (`/images/home/hero-informacion-empresa.jpg`) para la página `informacion-de-la-empresa`, reemplazando la imagen duplicada de reclutamiento.

## [0.9.172] - 2026-10-21

### Added

- `src/lib/chileUtils.js`:
  - Creadas utilidades nativas y reutilizables para formularios chilenos: formateo y validación de RUT con algoritmo Módulo 11 (`formatRut`, `validateRut`), normalización de teléfonos a 9 dígitos (`formatPhone`, `validatePhone`), lista oficial de 16 regiones de Chile (`CHILE_REGIONS`), validación de email y formateo/validación de URLs de LinkedIn.
- `src/components/common/Turnstile.jsx`:
  - Creado componente Cloudflare Turnstile nativo y reutilizable, con carga asíncrona de API, verificación de tokens, reseteo automático y modo de contingencia tolerante a fallos en entorno local.

### Changed

- `src/components/TrabajaForm.jsx`:
  - Integrado Turnstile antispam.
  - Reemplazado input de región por selector desplegable con las 16 regiones de Chile.
  - Agregado prefijo fijo `+56` para teléfono con normalización a 9 dígitos.
  - Agregada máscara interactiva de RUT con cálculo de dígito verificador y feedback de error en tiempo real.
  - Agregada validación y normalización de enlace de LinkedIn.
- `src/pages/Invest.jsx`:
  - Incorporado Turnstile antispam en el formulario de leads.
  - Agregado prefijo fijo `+56` en el campo telefónico y máscara/validación de RUT chileno.
- `src/pages/Brokers.jsx`:
  - Incorporado Turnstile antispam en el formulario de registro.
  - Agregado prefijo fijo `+56` en el campo de WhatsApp/teléfono y validación de 9 dígitos.

## [0.9.171] - 2026-10-21

### Added

- `src/components/TrabajaForm.jsx`:
  - Creado formulario completo de postulación laboral con todos los campos del sitio de producción (`nombre`, `apellido`, `rut`, `telefono`, `email`, `regiondedomicilio`, `tituloprofesionaltecnico`, `ultimocargodesempenado`, `ultimaempresa`, `experiencia`, `cargarcv`, `brevesintesisdetuexperiencialaboral`) y el nuevo campo solicitado `linkedin` (opcional). Incluye validaciones, carga de archivos y feedback visual de éxito.
- `src/styles/components/_static-page.scss`:
  - Agregados estilos para `.lb-trabaja-card` y estados de foco de inputs acorde al diseño de Leben.

### Changed

- `src/data/staticPages.js`:
  - Añadido flag `hasJobForm: true` en la página `'trabaja-en-leben'`.
- `src/pages/StaticPage.jsx`:
  - Importado y renderizado `TrabajaForm` en la página estática de Trabaja con Nosotros.

## [0.9.170] - 2026-10-21

### Changed

- `public/images/watermark-mockup.svg`:
  - Aumentada la separación y el relleno entre marcas de agua: expandido el lienzo a 680x420, agregada caja contenedora con borde punteado suave, mayor espaciado entre repeticiones y disposición escalonada tipo ladrillo para mayor aire y legibilidad.
- `src/styles/components/_static-page.scss`:
  - Ajustado `background-size` a `680px 420px` para corresponder con el nuevo patrón espaciado.

## [0.9.169] - 2026-10-21

### Added

- `public/images/watermark-mockup.svg`:
  - Creado asset vectorial ligero con patrón repetible y rotación diagonal (-24°) de marca de agua con la leyenda `"TEMPORAL — EN CONSTRUCCIÓN"`.
- `src/styles/components/_static-page.scss`:
  - Agregado modificador `.lb-is-mockup` con pseudo-elemento overlay en `position: fixed`, `pointer-events: none` y repetición en mosaico para cubrir toda la pantalla sin obstaculizar la navegación ni los clicks.

### Changed

- `src/data/staticPages.js`:
  - Agregado soporte de atributo booleano `mockup` (`false` por defecto) a todas las definiciones de páginas estáticas.
- `src/pages/StaticPage.jsx`:
  - Condicionada la clase `.lb-is-mockup` sobre el contenedor `<main>` cuando `page.mockup` o `page.isMockup` es `true`.

## [0.9.168] - 2026-10-21

### Added

- `src/data/staticPages.js`:
  - Incorporadas imágenes de logotipo (`logo`) e imágenes de perspectiva arquitectónica (`fondo`), junto a los nombres de los 18 edificios en la sección `PROYECTOS ANTERIORES` de la página de historia (`/nosotros`), extraídas fielmente desde el sitio original `https://ileben.cl/nosotros/`.
- `src/styles/components/_static-page.scss`:
  - Creados estilos SCSS para la sección de proyectos anteriores (`.lb-anteriores-section`), incluyendo el logotipo flotante, la perspectiva de fondo con efecto hover interactivo de expansión y comportamiento responsive para dispositivos móviles y de escritorio.

### Changed

- `src/pages/StaticPage.jsx`:
  - Actualizado el renderizado de la sección de proyectos anteriores para estructurar cada proyecto con su información (nombre de edificio, dirección y comuna) y su columna multimedia compuesta por el logotipo y la perspectiva de fondo.
- `src/styles/main.scss`:
  - Importado `components/static-page`.

## [0.9.167] - 2026-10-21

### Removed

- `src/components/TerrainErosionCarve.jsx`:
  - Eliminado el efecto interactivo de tallado topográfico al hacer click y arrastrar con el mouse en el fondo de la página de inicio, preservando únicamente la animación ambiental sutil de curvas de nivel e inclinación.

## [0.9.166] - 2026-10-21

### Fixed

- `src/App.jsx`:
  - **Reinicio forzado del scroll en navegación:** Desactivada la restauración automática de scroll del navegador (`history.scrollRestoration = 'manual'`), purgada la memoria de scroll de GSAP (`ScrollTrigger.clearScrollMemory()`) y aplicado reseteo instantáneo a `(0, 0)` tanto síncrono como en el siguiente frame de renderizado.
  - **Soporte robusto de anclas:** Si la URL incluye ancla hash (`#id`), preserva el scroll hacia el elemento destino reintentando hasta que el componente lazy/asíncrono termine de montar en el DOM.

## [0.9.165] - 2026-10-21

### Fixed

- `src/components/icons/animated-icon.jsx`:
  - Corregido wrapper de iconos animados aplicando `display: inline-flex`, `width: size`, `height: size` y `lineHeight: 0`, eliminando el espacio inferior del baseline de texto que desplazaba los iconos hacia arriba ~2.6px dentro de insignias circulares y botones.
- `src/pages/Brokers.jsx`:
  - Agregada clase `lh-1` en las insignias circulares de la lista de beneficios para asegurar un centrado geométrico perfecto.

## [0.9.164] - 2026-10-21

### Added

- `src/lib/apiFetch.js`:
  - **Caché en `sessionStorage`:** Las respuestas GET de la API se guardan en `sessionStorage` (`lb_api:<url>`) con TTL de 5 minutos, eliminando peticiones redundantes al navegar entre vistas o recargar en la misma sesión.
  - **Deduplicación en vuelo (`inflight` Map):** Si múltiples componentes solicitan la misma URL simultáneamente (como `/api/v1/proyectos`), comparten la misma promesa y disparan una sola llamada de red.
  - **Función de purga `clearApiCache()`:** Permite invalidar selectiva o totalmente el caché de sesión ante cambios explícitos.

## [0.9.163] - 2026-10-21

### Fixed

- `src/pages/CotizadorGeneral.jsx`:
  - Memoizada propiedad `selectionProp` para prevenir re-instanciación de objetos literales `{ filters }` en cada render.
  - Salvaguardado `handleProjectChange` para evitar actualizaciones de estado cíclicas cuando el proyecto activo no cambia (`prev?.id === p?.id`).
- `src/components/proyecto/Cotizador.jsx`:
  - Eliminado reseteo destructivo de filtros en el efecto de sincronización de `data`.
  - Salvaguardada sincronización de selección externa con `lastAppliedSelectionRef`, evitando que al seleccionar comuna o proyecto en los dropdowns locales se sobreescriban los filtros con la búsqueda previa.

## [0.9.162] - 2026-10-21

### Performance

- `src/lib/apiFetch.js`:
  - Retorno de metadatos de paginación (`last_page`, `total`) para permitir optimizaciones de carga.
- `src/components/proyecto/Cotizador.jsx`:
  - **Paginación paralela:** Páginas 2 a N se descargan en paralelo vía `Promise.all` en lugar de peticiones en serie secuenciales, reduciendo la espera de ~7s a ~1.8s.
  - **Caché en memoria (`plantasCache`):** Reutilización de listas de plantas ya descargadas para que cualquier cambio subsiguiente de filtros responda en 0ms sin parpadeos de carga.
  - **Consulta directa por `proyecto_id`:** En modo universal, cuando se selecciona un proyecto específico, se solicita únicamente dicho proyecto (`?proyecto_id=X`), acelerando la primera búsqueda a ~400ms.

## [0.9.161] - 2026-10-21

### Removed

- `src/styles/variables.scss`:
  - Eliminadas variables de escala custom `$lb-heading-1`, `$lb-heading-2`, `$lb-heading-3` y `$lb-heading-4`.
- `src/styles/components/` (`_brokers.scss`, `_cotizador-general.scss`, `_diferenciadores.scss`, `_hero.scss`, `_inn.scss`, `_inn-team-agents.scss`, `_perfil.scss`, `_proyecto-detalle.scss`, `_proyectos.scss`, `_testimonials.scss`, `_videos.scss`):
  - Eliminadas todas las sobrescrituras explícitas de `font-size` con `$lb-heading-*` en títulos y subtítulos, delegando el tamaño fluido a la escala y RFS nativos de Bootstrap.

## [0.9.160] - 2026-10-21

### Removed

- `src/styles/components/_invest.scss`:
  - Eliminadas clases y reglas `clamp()` redundantes (`.lb-invest-hero__title`, `.lb-invest-value__title`, `.lb-invest-advisory__title`, `.lb-invest-process__title`, `.lb-invest-smart__title`).

### Changed

- `src/pages/Invest.jsx`:
  - Reemplazadas clases custom de títulos por utilidades fluidas nativas de Bootstrap (`display-4`, `h2`, `display-6`).

## [0.9.159] - 2026-10-21

### Added

- `src/styles/global.scss`:
  - Nueva utilidad `.xs-small` (`0.6em`) para micro-textos, notas y aclaraciones legales (con soporte contextual en encabezados `h1`-`h6`).

### Changed

- `src/pages/Invest.jsx` & `src/data/invest.js`:
  - Renderizado HTML en títulos de `valueProp` y `smartBanner` (`dangerouslySetInnerHTML`).
  - Uso de `.xs-small` en disclaimer de banner inteligente y ajustes de layout en selector de proyectos.
- `src/styles/components/_invest.scss`:
  - Borde blanco en `.rounded-circle.bg-danger`.

## [0.9.158] - 2026-10-21

### Changed

- `src/pages/Invest.jsx`:
  - Renderizado de `data.hero.title` mediante `dangerouslySetInnerHTML` para permitir etiquetas HTML (`<b>`, `<span class="red">`, etc.).
- `src/styles/components/_invest.scss`:
  - Soporte de estilos para clases `.red` y `.text-danger` dentro de `.lb-invest-hero__title`.
- `src/pages/Brokers.jsx` & `src/styles/components/_brokers.scss`:
  - Soporte análogo de HTML y estilos de resalte para `data.hero.title` en la página de Brokers.

## [0.9.157] - 2026-10-20

### Added

- `src/pages/Inn.jsx`:
  - Añadido bloque de comentarios sobre la definición de `LOCATION_POINTS` detallando la orientación predeterminada (`right`) y opciones válidas (`direction: 'right' | 'left' | 'top' | 'bottom'`).

## [0.9.156] - 2026-10-20

### Changed

- `src/pages/Inn.jsx`:
  - Pin **MALL** (`Mall Paseo`) configurado con `direction: 'down'` y comentario explicativo para orientar su línea y etiqueta hacia abajo, evitando solapamientos visuales.
- `src/styles/components/_inn.scss`:
  - Agregados alias de clase `&--down` (equivalente a `--bottom`) y `&--up` (equivalente a `--top`) para soporte idiomático fluido.

## [0.9.155] - 2026-10-20

### Added

- `src/styles/components/_inn.scss`:
  - **Soporte multiorientación para pines del mapa:** Soporte para direcciones `right` (por defecto / derecha), `left` (izquierda), `top` (arriba) y `bottom` (abajo).
  - Variables dinámicas de traslación (`--pin-tx`, `--pin-ty`), escala (`--pin-scale`) y punto de anclaje (`--pin-origin`) para que el punto central quede perfectamente fijado en las coordenadas exactas `(x%, y%)` sin desplazarse al hacer hover o selección activa.
- `src/pages/Inn.jsx`:
  - Enlace de clase `lb-inn-map__pin--${dir}` en cada pin según la propiedad `direction` o `dir` de cada elemento en `LOCATION_POINTS`, con valor por defecto `'right'`.
- `tools/map_pin_editor/main.py`:
  - **Selector de dirección en el editor:** Campo `Combobox` interactivo en el formulario ("Dirección:") con opciones `right`, `bottom`, `left`, `top`.
  - **Previsualización visual y exportación:** Renderizado fiel en el lienzo Tkinter hacia cualquier orientación, detección de clics en el badge según la orientación activa, y exportación automática en la generación de código JS.

## [0.9.154] - 2026-10-20

### Added

- `public/images/inn/ubicacion/nuevo.jpg`: Creada imagen de alta resolución (1200x675) de Puerto Varas (Costanera, Lago Llanquihue y Volcán Osorno) para servir como imagen por defecto y placeholder visual para nuevos puntos de interés.
- `tools/map_pin_editor/main.py`:
  - **Auto-generación de imagen por defecto:** Implementada función `ensure_default_point_image()` que garantiza la existencia física de `public/images/inn/ubicacion/nuevo.jpg`.
  - **Sincronización en creación y guardado:** Al añadir nuevos puntos (`_add_point_at` y `on_add_new_pin`) o guardar directamente en JSX (`on_save_directly_to_jsx`), verifica y genera automáticamente cualquier imagen referenciada inexistente para prevenir errores 404 en la web.
- `src/pages/Inn.jsx`:
  - **Fallback visual en carrusel:** En `InnGalleryCarousel`, añadido manejo `onError` y fallback a `images/inn/ubicacion/nuevo.jpg` tanto en `<img />` como en el enlace Fancybox, asegurando que ningún punto muestre imágenes rotas.

## [0.9.153] - 2026-10-20

### Fixed

- `tools/map_pin_editor/main.py`:
  - **Eliminación del lag al arrastrar pines:** Se optimizó radicalmente el ciclo de renderizado durante eventos `<B1-Motion>`:
    - Se separó el dibujo de los pines (`redraw_pins`) del redimensionamiento de la imagen de fondo (`redraw_canvas`), evitando ejecutar costosos remuestreos Lanczos de alta resolución en cada píxel de movimiento.
    - Se incorporó caché dimensional `_cached_image_size` para la imagen base de Tkinter, redimensionándola únicamente al alterar el tamaño de la ventana o lienzo.
    - Se pospusieron las actualizaciones pesadas de UI (`_refresh_listbox_item`, `_update_ref_panel_visuals`, `_update_code_preview`) para el evento `<ButtonRelease-1>`, logrando arrastre de pines fluido a 60+ FPS sin demora.

## [0.9.152] - 2026-10-20

### Added

- `tools/map_pin_editor/main.py`:
  - **Selector de color de fondo del lienzo:** Combobox con preajustes rápidos (Oscuro, Grafito, Gris, Claro, Blanco) y swatch de color interactivo que abre diálogo nativo `colorchooser.askcolor`.
  - **Menú contextual dinámico:** Submenú en clic derecho sobre el mapa ("🎨 Cambiar Color de Fondo") para cambiar el fondo directamente sobre el lienzo.
  - Sincronización visual inmediata del área de trabajo para facilitar contraste con planos transparentes, mapas oscuros o claros.
- `tools/map_pin_editor/README.md`: Documentado el nuevo selector de color de fondo del lienzo.

## [0.9.151] - 2026-10-20

### Added

- `tools/map_pin_editor/main.py`:
  - **Pin Principal Interactivo:** Soporte completo para agregar, seleccionar, posicionar y reubicar interactivamente el pin principal del proyecto sobre el mapa.
  - **Panel dedicado en Sidebar:** Bloque con estado ("⭐ Pin Principal del Proyecto"), botón de activación/selección, eliminación, edición de nombre, ajuste fino de coordenadas X% e Y% con spinboxes, y botón para copiar snippet JSX (`<div className="lb-inn-map__pin-inn ...">`).
  - **Interacción en Canvas:** Selección visual diferenciada (anillo dorado resplandeciente con estrella central y badge de coordenadas), arrastre interactivo en tiempo real con recálculo continuo de coordenadas porcentuales.
  - **Menú contextual (clic derecho):** Opciones para "⭐ Colocar Pin Principal aquí", "🎯 Seleccionar y Mover Pin Principal", "📋 Copiar JSX Pin Principal" y "🗑️ Quitar Pin Principal".
  - **Sincronización bidireccional:** Al guardar directamente en `Inn.jsx`, sincroniza tanto el array `LOCATION_POINTS` como los estilos de posición `left/top` del pin principal.
- `tools/map_pin_editor/README.md`: Documentadas las nuevas capacidades interactivas y atajos para gestionar el pin principal del proyecto.

## [0.9.150] - 2026-10-19

### Removed

- `public/images/`: Limpieza exhaustiva de 82 imágenes no utilizadas (47.48 MB recuperados):
  - `proyectos/`: Eliminados 8 mockups locales gigantes (`proj-argomedo.jpg`, `proj-piloto.jpg`, etc.) obsoletos tras integración con API de Salesforce.
  - `inn/`: Eliminados SVGs sobredimensionados (`espacio.svg`, `edificio.svg`), renders y mapas huérfanos (`360.png`, `Mapa_PV.png`, `mapa-big.jpg`, etc.).
  - `inn/galerias/` y `inn/3d/`: Eliminadas carpetas completas y sus archivos huérfanos/duplicados.
  - `inn/panoramas/`: Eliminados duplicados y descartes de IA (`Fundo Playa Venado.png`, `Reserva_Nacional_Llanquihue_AI.jpg`, etc.).
  - `brokers/`: Eliminadas fotos de eventos y logos SVG locales obsoletos (reemplazados por endpoint remoto en producción).
  - `icons/`: Eliminados 14 archivos SVG obsoletos sustituidos por componentes React en `src/components/icons/`.
  - `team/`, `home/`, `brand/`: Eliminadas versiones duplicadas o temporales (`catalina.jpg`, `Prueba fondo.png`, `sello9.png`).

### Fixed

- `src/data/projects.js`: Corregidas referencias de imágenes de terminaciones en Edificio INN para apuntar a los archivos existentes en `images/inn/terminaciones/terminacion-*.jpg`.
- `src/components/proyecto/InnPanoramasModal.jsx`: Sincronizada extensión a `.jpg` para `Fundo Playa Venado_2.jpg`.

## [0.9.149] - 2026-10-19

### Changed

- `tools/map_pin_editor/main.py`: Ahora extrae dinámicamente tanto la imagen del mapa desde `const MAP = { ... image: '...' }` como los puntos desde `const LOCATION_POINTS` leyendo directamente `src/pages/Inn.jsx` (u otro archivo JSX seleccionado), con botón de sincronización y guardado directo.

## [0.9.148] - 2026-10-19

### Added

- `tools/map_pin_editor/`: Editor visual e interactivo de escritorio en Python (`main.py`, `run.bat`, `requirements.txt`, `README.md`) para cargar planos y mapas, ubicar y arrastrar pines interactivamente, y exportar/importar el array `LOCATION_POINTS` listo para pegar en React.
- `package.json`: Script `"map-editor"` para ejecutar la herramienta con `npm run map-editor`.

## [0.9.147] - 2026-10-19

### Documentation

- `README.md`:
  - Removida referencia a Three.js en la tabla de Tech Stack.
  - Sincronizada la estructura completa del proyecto (`src/`): incorporados subdirectorios `announcement/`, `cookies/`, `cotizador/`, fondo procedural `TerrainErosionCarve.jsx`, páginas (`Invest.jsx`, `StaticPage.jsx`, `CookiesPage.jsx`), hooks (`useTrackingConsent.js`), fuentes de datos y parciales SCSS (`_cookies`, _`invest`), y eliminadas referencias a archivos borrados (`Proyectos.jsx`, `_cta.scss`).

## [0.9.146] - 2026-10-19

### Changed

- `src/App.jsx` (`ponytail`):
  - Simplificado temporizador de carga: reemplazado detector de `document.readyState` y listener `load` por un único `setTimeout` con cleanup en montaje.
  - Simplificado desplazamiento por ancla (hash): reemplazada cascada de 3 timeouts (100, 300, 700ms) por un único temporizador con cleanup.
  - Rutas consolidadas: mapeo conciso con `.map()` para aliases (`/invest`, `/inversionistas`, `/cookies`, `/politica-de-cookies`) y páginas estáticas integrando resolución automática de slugs en `StaticPage`.

## [0.9.145] - 2026-10-19

### Removed

- `src/components/proyecto/Room3DMockup.jsx`: eliminado componente 3D huérfano sustituido previamente por `WindowPanViewer`.
- Dependencia `three`: removida de `package.json` reduciendo bundle y eliminando chunk no utilizado.
- `src/components/sections/ValueProps.jsx`: eliminado componente obsoleto sin referencias en el proyecto.
- `src/components/icons/car.jsx`, `src/components/icons/footprints.jsx`: eliminados iconos animados en desuso tras refactor de ubicación en INN.
- `src/styles/components/_cta.scss`: eliminado archivo CSS redundante; reemplazado por utilidades Bootstrap `.img-fluid .d-block` en `CTASection.jsx`.

### Changed

- `src/App.jsx`: simplificado enrutador envolviendo `<Routes>` en un único `<Suspense fallback={<PageLoader />}>`, eliminando 21 wrappers repetitivos por ruta.
- `src/components/layout/Navbar.jsx`: simplificada concatenación de clases CSS en `Navlink`, eliminando lógica redundante con `Set` y `Array.from`.
- `vite.config.js`: removido comentario sobre chunk de `Room3DMockup`.
- `README.md`: actualizadas referencias en la estructura del proyecto.

## [0.9.144] - 2026-10-19

### Changed

- Auditoría global de border-radius en todas las páginas y componentes (`ponytail`):
  - `Inn.jsx` & `_inn.scss`: tabs de héroe de INN adaptados a utilidad nativa `rounded-pill` de Bootstrap; eliminada declaración manual redundante en `_inn.scss`.
  - `_inn.scss`: mapa interactivo pin y hit areas actualizados de `999px` hardcoded al token `$lb-radius-pill`.
  - `_navbar.scss`: barra de navegación y badges de navegación actualizados de `50rem` al token estándar `$lb-radius-pill`.
  - `_hero.scss` & `_proyectos.scss`: eliminadas declaraciones inertes `border-radius: 0` en breakpoints mobile.

## [0.9.143] - 2026-10-19

### Changed

- `Brokers.jsx` & `_brokers.scss`: estandarización de border-radius con utilidades globales (`ponytail`):
  - Uso de clases atómicas `.lb-radius-bl .lb-radius-br` (de `global.scss`) en `HeroShell` de Brokers en lugar de clases ad-hoc.
  - Eliminados estilos manuales de `border-bottom-left-radius` / `border-bottom-right-radius` en `_brokers.scss`.
  - Reemplazado `borderRadius: '50rem'` inline por utilidad nativa `rounded-pill` de Bootstrap en paginación de eventos.

## [0.9.142] - 2026-10-19

### Added

- `Cotizador.jsx`, `projects.js`: soporte para descarga de brochure en cotizador con mockup digital de Edificio INN:
  - Enlace al PDF mockup `images/inn/Brochure_Digital_2026.pdf` para Edificio INN (`isInn`).
  - `ActionButton` adaptado para admitir props de enlaces (`href`, `download`, `target`, `rel`, `disabled`).

## [0.9.141] - 2026-10-16

### Changed

- `Brokers.jsx` & `_brokers.scss`: carrusel de eventos adaptado para paginación de 3 en 3 elementos:
  - Visualización en cuadrícula de 3 fotos por diapositiva con controles de navegación prev/next circulares y puntos de paginación interactivos.
  - Sincronización automática de diapositivas al alternar pestañas (`2025`, `2024`, `2023`, `Nuevas Alianzas`).

## [0.9.140] - 2026-10-16

### Changed

- `Brokers.jsx`, `brokers.js`, `_brokers.scss`: transformada la sección de eventos en un carrusel dinámico interactivo:
  - Extracción directa de las 40 fotos reales de eventos desde `https://brokers.ileben.cl/` categorizadas por pestaña (`2025`, `2024`, `2023`, `Nuevas Alianzas`).
  - Implementación de carrusel continuo infinito (`marquee`) que se actualiza reactivamente al cambiar de pestaña.
  - Pausa de movimiento al pasar el cursor (`:hover`), elevación sutil de las diapositivas y bordes degradados.

## [0.9.139] - 2026-10-16

### Changed

- `Brokers.jsx`, `brokers.js`, `_brokers.scss`: reemplazada la cuadrícula fija de alianzas por un carrusel continuo e infinito de logos:
  - Extracción e incorporación de los 20 logos oficiales activos desde `https://brokers.ileben.cl/`.
  - Animación suave infinita (`marquee`) con pausa al pasar el cursor (`:hover`), desvanecimiento lateral en gradiente y logos con hover interactivo.

## [0.9.138] - 2026-10-16

### Changed

- `Brokers.jsx` & `_brokers.scss`: refactorización ponytail para reemplazar estilos propios por utilidades nativas de Bootstrap 5.3:
  - Hero, beneficios y manager photo adaptados a utilidades de Bootstrap (`rounded-4`, `img-fluid`, `d-flex align-items-center gap-3`, badges circulares `rounded-circle bg-danger`).
  - Formulario de postulación optimizado con `card bg-black text-white border-light border-opacity-10`, `form-control` y `btn btn-danger rounded-pill`.
  - Pestañas de eventos migradas a botones pill nativos (`btn rounded-pill px-4 py-2`).
  - Tarjetas de eventos y logos de alianzas adaptados a `card`, `card-body` y sistema de rejilla `row row-cols-2 row-cols-md-4 g-4`.
  - Reducción de más de 450 líneas en `_brokers.scss`, manteniendo únicamente la tabla de tiers (carrusel específico de Figma) y los chevrons geométricos.

## [0.9.137] - 2026-10-16

### Added

- `Navbar.jsx` & `_navbar.scss`: estado `.active` automático y dinámico para enlaces de navegación:
  - Detección precisa de la página activa mediante `useLocation()` (`pathname` y prefijo de ruta).
  - Estilo visual de enlace activo con color blanco de alto contraste, tipografía destacada e indicador inferior rojo `#d1193e`.
  - Enlaces destacados (como "Cotizar") conservan su estilo botón pill sin interferir con la navegación activa.

## [0.9.136] - 2026-10-16

### Changed

- `Invest.jsx` & `_invest.scss`: refactorización ponytail para reemplazar estilos propietarios por utilidades nativas de Bootstrap 5.3:
  - Reemplazo de `.lb-invest-form-card*` por `card bg-dark text-white rounded-4`, `form-control`, `form-select` y `btn btn-danger`.
  - Reemplazo de estilos de tarjetas y badges por `card`, `card-body`, `card-footer`, `badge`, `bg-body-tertiary` y utilidades flex/spacing (`d-flex`, `gap-3`, `align-items-start`).
  - Reducción de más del 80% del archivo `_invest.scss`, conservando únicamente tokens de layout parallax, títulos clamp y microinteracciones de hover.

## [0.9.135] - 2026-10-16

### Changed

- `Invest.jsx` & `_invest.scss`: centrado completo de todos los elementos del banner principal (hero):
  - Eyebrow, título de 65px, bajada descriptiva y botón CTA "QUIERO INVERTIR" perfectamente centrados horizontal y verticalmente según Figma `2260:1072`.

## [0.9.134] - 2026-10-16

### Changed

- `Invest.jsx`, `_invest.scss`, `index.html`: igualado diseño pixel-perfect con Figma Desktop (`2260:1044`):
  - **Tipografía**: añadida fuente `Lexend Deca` (pesos 400, 500, 600, 700) aplicada globalmente a la página.
  - **Hero**: altura 720px con borde recto, tipografía exacta (título 65px/600 `#f5f2ed`), botón rectangular `218x51` radio 8px `#d1193e`.
  - **Oportunidad Única**: bullets con insignias circulares verde esmeralda `#1b5e4a` y check blanco, imagen `592x480` con radio 16px.
  - **Formulario**: contenedor oscuro `#1a1a1a` radio 24px con rejilla exacta de 3x3 (inputs blancos altura 42px radio 8px y botón Enviar `#d1193e` integrado en la tercera columna).
  - **Asesoría Experta**: estructura de 2 columnas (imagen izquierda + lista vertical de 4 beneficios con check-circle `#1b5e4a`).
  - **Proyectos**: pestañas `SANTIAGO | REGIONES` con separador rojo, tarjetas `#f0f3f7` con barra de estado (`Entrega Inmediata` `#d1193e` / `Venta en Blanco` `#5a6e7f`) y enlace `Conocer proyecto →`.
  - **Proceso**: tarjetas `#f5f8fc` radio 16px con insignia circular roja `44x44` superpuesta.
  - **Smart Banner**: contenedor `#141414` altura 515px con imagen lateral y botón redondeado `#d1193e`.
  - **FAQ**: acordeón de 2 columnas de 5 tarjetas blancas radio 12px y banner inferior de contacto con botón `Quiero invertir`.

## [0.9.133] - 2026-10-16

### Added

- `Invest.jsx`, `invest.js`, `_invest.scss`: implementada la página completa de Leben Invest desde Figma (nodos `2260:1044` y `2260:1489`):
  - **Hero Section**: curvatura inferior `120px`, título con split typography, fondo parallax, CTA principal y badges rápidos.
  - **Oportunidad Única**: split layout con imagen destacada y 3 beneficios con iconografía diferenciadora (10% pie, 60 cuotas sin interés, arriendo garantizado 36 meses).
  - **Formulario de Inversión**: captura de leads con campos de contacto, RUT, renta líquida, comuna y proyecto.
  - **Asesoría Experta**: 4 tarjetas de valor (análisis financiero, servicio llave en mano, proyectos exclusivos y simplicidad operativa).
  - **Oportunidades de Inversión**: listado interactivo con pestañas de filtro (Todos, Santiago, Regiones) y tarjetas con tags de entrega y valores UF.
  - **Proceso de Inversión**: 4 pasos estructurados con fotografía, insignia numérica y descripción paso a paso.
  - **Banner Smart**: callout en tarjeta oscura `#141414` destacando opción 0 pie y arriendo garantizado con CTA directo.
  - **Preguntas Frecuentes**: acordeón interactivo en 2 columnas con 10 respuestas clave del mercado inmobiliario chileno y banner de contacto.
- `Navbar.jsx` & `App.jsx`: enlazada ruta `/invest` (y alias `/inversionistas`) en el menú principal y navbar dinámico.

## [0.9.132] - 2026-10-16

### Added

- `Brokers.jsx`, `brokers.js`, `_brokers.scss`: implementado carrusel interactivo por categorías para la tabla de Tiers según Figma:
  - Estructuradas las 6 categorías completas: `COMUNICACIÓN`, `CAPACITACIÓN`, `NEGOCIO`, `VISITAS`, `PAGOS` y `BENEFICIOS ADICIONALES`.
  - Orden de columnas invertido según especificación: `PARTNER BLACK` (negro `#111111`), `PARTNER GOLD` (dorado `#c5a059`) y `PARTNER SILVER` (plata `#8e959e`).
  - Navegación por carrusel: botones laterales con chevron (`<` y `>`), selector de pestañas superiores (`tabs`) por categoría y paginación inferior interactiva con indicador numérico.
  - Columna de categoría vertical roja `#d1193e` con texto rotado 90° que abarca la altura completa de las filas de la categoría activa.
  - Indicador de flecha/chevron en la celda de cabecera roja apuntando hacia `PARTNER BLACK`.

## [0.9.131] - 2026-10-16

### Changed

- `Brokers.jsx` & `_brokers.scss`: ajustada tabla de categorías y barra KAM para coincidir fielmente con el diseño Figma:
  - Cabecera: fondo rojo `#d1193e` en columna de categorías/título, plata `#8e959e` en Silver, dorado `#c5a059` en Gold y negro `#111111` en Black.
  - Celdas: fondo rojo `#d1193e` con texto blanco en todas las etiquetas de categoría ("COMUNICACIÓN") y bordes redondeados en las esquinas inferiores.
  - Checks: coloreados según tier (Silver `#8e959e`, Gold `#c5a059`, Black `#111111`).
  - Navegación: añadidos botones flotantes circulares rojos con chevron (`<` y `>`) flanqueando la tabla.
  - KAM Info Bar: icono de correo rojo `#d1193e` y barra chevron en cápsula continua entrelazada (`border-radius: 9999px`) con gradientes metálicos y etiquetas inferiores con flechas.

## [0.9.130] - 2026-10-16

### Changed

- `Brokers.jsx` & `_brokers.scss`: alineada maquetación completa con el diseño Figma Desktop (nodo `2260:2`):
  - Hero: curvatura inferior `120px` (`border-radius: 0 0 120px 120px`), botón CTA único "Postula ahora" (eliminado botón secundario no presente en Figma).
  - Tabla de Tiers: añadida columna de categoría ("COMUNICACIÓN") a cada fila con grid proporcional de 5 columnas (`130px 450px repeat(3, 1fr)`).
  - KAM Info Bar: chevrons entrelazados con clip-path e indicadores de gradiente metálico (Silver, Gold, Black) y etiquetas de venta.
  - Formulario de Registro: ajustado card a contenedor oscuro `#111111` con borde sutil, campos de experiencia/contacto y disclaimer legal inferior sin checkboxes redundantes.
  - Eventos: corregido título y descripción del evento 3 a "Lanzamiento Exclusivo Vitacura" con preventa VIP según Figma.
  - Alianzas: tarjetas de logotipos individuales con fondo blanco, bordes redondeados y micro-interacción hover.
- `src/data/brokers.js`: añadida propiedad `category: 'COMUNICACIÓN'` a filas de tiers y actualizada tarjeta de evento 3.

## [0.9.129] - 2026-10-15

### Changed

- `BuscadorDepartamentos.jsx`: renombrado desde `FlightSearchForm.jsx` para reflejar con precisión el dominio inmobiliario del proyecto.
- `CotizadorGeneral.jsx`: actualizado import y uso a `BuscadorDepartamentos`.
- `_cotizador-general.scss`: migradas clases `.lb-flight-*` a `.lb-buscador-*`.

## [0.9.128] - 2026-10-15

### Removed

- `public/images/inn/`: eliminados 47 archivos de imágenes y SVGs no referenciados (~14.3 MB liberados) tras auditoría exhaustiva:
  - Carpeta en desuso `public/images/inn/galerias/` completa (16 imágenes).
  - SVGs de prueba y assets obsoletos en raíz: `edificio.svg`, `espacio.svg`, `EECC_Atrio.jpg`, `EECC_Bodega_Nautica.jpg`, `EECC_Quincho_Gourmet.jpg`, `Foto_Iturralde_400x680.jpg`, `Foto_Rivera_400x680.jpg`, `Logo_INN_Mapa.png`, `mapa-big.jpg`, `mapa.png`, `masterplan-1.jpg`, `masterplan-2.jpg`, `RAPC_EXT_Elevacioen-Tarde_Media16.jpg`, `V.png`.
  - Duplicados en `equipamiento/`: `Equipamiento_Detalle_Cocina_Franke.jpg`, 6 detalles de cocina duplicados fuera del subdirectorio activo `cocina/`, y mockup de instrucciones `Fotos_Cocina_Orden y Textos.png`.
  - Alternativas en `panoramas/`: `Fundo Playa Venado_2.jpg`, `Playa Venado_06_IA.jpg`, `Reserva_Nacional_Llanquihue_AI.jpg`.
  - Terminaciones obsoletas en `terminaciones/`: 6 archivos no referenciados (conservando las 2 utilizadas por `src/data/projects.js`).

## [0.9.127] - 2026-10-15

### Removed

- `public/images/inn/Ubicacion_01_Color.jpg`, `public/images/inn/Ubicacion_02_Color.jpg`: eliminadas imágenes placeholder en desuso.

### Changed

- `Inn.jsx`: reemplazados puntos de ubicación por exclusivamente los 6 puntos nuevos con imágenes en `public/images/inn/ubicacion` (`Mesa Tropera`, `Jumbo`, `Casino Dreams`, `Cassis`, `Mall Paseo`, `La Olla`), sincronizando carrusel e índice activo a 0.

## [0.9.126] - 2026-10-15

### Removed

- `Inn.jsx`: eliminada estructura duplicada y en desuso `LOCATION_DATA`, estado `mapTab`, `showMapModal`, refs de iconos e interfaz modal `#innMapModal`.
- `public/images/inn/Ubicacion_03_Color.jpg`: eliminado archivo de imagen placeholder en desuso.
- `public/images/inn/panoramas/Nueva carpeta`: eliminada carpeta duplicada con copias redundantes de imágenes de ubicación.

### Changed

- `Inn.jsx`: consolidada la base de datos de ubicación en un único array `LOCATION_POINTS`, eliminando punto duplicado de "Mesa Tropera" y enlazando imágenes individuales generadas (`Casino_Dreams_01_IA`, `Cassis_IA`, `La Olla_IA`, `Mesa_Tropera_AI`, `Paseo_Puerto_Varas_AI`, `Supermercado_Jumbo_AI`).

## [0.9.125] - 2026-10-15

### Changed

- `_cotizador-general.scss`: reemplazados radios manuales/inconsistentes en `.lb-flight-category-bar`, pestañas, tarjeta, caja de ruta y dropdowns por variables nativas de Bootstrap (`bs.$border-radius-xl`, `bs.$border-radius-lg`, `bs.$border-radius`, `bs.$border-radius-pill`), corrigiendo el radio de la barra superior.

## [0.9.124] - 2026-10-15

### Changed

- `CotizadorGeneral.jsx`: ampliado tamaño y respiro del banner hero (`lb-cot-gen-banner--expanded`) y ocultada la flecha triangular cuando no hay planta seleccionada para una integración limpia con el formulario flotante.
- `FlightSearchForm.jsx`: rediseñado con fidelidad a la estructura del formulario de LATAM Airlines: barra de navegación superior oscura con indicador activo rojo, caja de ruta enmarcada (Comuna + Proyecto) con badge de intercambio, fila secundaria con selectores y botón CTA.
- `_cotizador-general.scss`: perfeccionados estilos para el banner expandido, tarjeta flotante unificada, selectores de ruta y estados responsivos.

## [0.9.123] - 2026-10-15

### Added

- `FlightSearchForm.jsx`: nuevo componente de selección y búsqueda de departamentos inspirado en el formulario `#flight-search-form` de LATAM Airlines, con tabs de categoría/intención, segmentos de búsqueda con iconos (`Ubicación`, `Proyecto`, `Dormitorios`, `Orientación`), botón CTA prominente y chips de comunas frecuentes.
- `_cotizador-general.scss`: estilos responsive `.lb-flight-search-*` con diseño de tarjeta flotante unificada, divisores verticales, menús desplegables con conteo de proyectos y micro-animaciones.

### Changed

- `CotizadorGeneral.jsx`: integrado `FlightSearchForm` en el estado inicial sin planta seleccionada, enlazando la búsqueda al `Cotizador` con filtros preseleccionados y soporte para volver a buscar o limpiar.
- `Cotizador.jsx`: soporte para `selection.filters`, disparador `onReset` y botón `onModifySearch` para retornar al formulario de búsqueda.

## [0.9.122] - 2026-10-14

### Fixed

- `CotizadorGeneral.jsx`: corregido `useEffect` de scroll para soportar cualquier ancla (incluyendo `#cotizador-gral` y `#cotizador`) haciendo scroll suave a la parte superior (`top: 0`) o al elemento correspondiente.
- `Navbar.jsx`: añadido soporte en `handleClick` para que los enlaces a `#cotizador-gral` realicen scroll suave al inicio de la página.

## [0.9.121] - 2026-10-14

### Changed

- `_proyecto-detalle.scss` & `_proyectos.scss`: eliminadas declaraciones manuales de `padding-block` en favor de las utilidades nativas de Bootstrap (`py-4 py-md-5` y `py-3 py-md-4`).
- `Cotizador.jsx`, `ProjectsCatalog.jsx`, `ProjectOverview.jsx`, `FloorPlans.jsx`, `Vista360.jsx`, `SpacesGallery.jsx`, `LocationSection.jsx`, `BottomGallery.jsx`, `TeamAgents.jsx`, `RelatedProjects.jsx`: adoptadas clases utilitarias estándar de Bootstrap para espaciado vertical homologado y responsive.

## [0.9.120] - 2026-10-14

### Added

- `ProjectCard.jsx`: añadido badge `bg-secondary` en la esquina superior derecha (`top-0 end-0 m-2`) con la comuna del proyecto formateada en `text-capitalize`.

## [0.9.119] - 2026-10-14

### Changed

- `projectUtils.js`: incorporada lista de ordenamiento de proyectos preferida (`PROJECT_DISPLAY_ORDER`) y utilidades `getProjectOrderRank` y `sortProjectsByCustomOrder` con normalización robusta y búsqueda por palabra clave.
- `ProjectsCatalog.jsx`: aplicado ordenamiento personalizado a proyectos planos y por zona (Baum, Mood, Living Town, Argomedo, Santo, Indi, Capitanes, Suecia, Bold, INN, Índigo, Nórdico, Parque Germania y resto).
- `Cotizador.jsx`: ordenado el desplegable de proyectos en modo universal según el orden personalizado.

## [0.9.118] - 2026-10-14

### Removed

- `Proyectos.jsx`: eliminada la página legacy tras su fusión definitiva en `/cotizador`.
- `App.jsx`: eliminada la ruta `/proyectos` del router principal.

## [0.9.117] - 2026-10-14

### Added

- `ProjectsCatalog.jsx`: componente reutilizable para catálogo de proyectos con filtros dinámicos (ubicación, tipología, precio UF), barra de filtrado responsiva, soporte para datos externos o internos vía API, estado de carga skeleton, y vista agrupada por zona o lista plana.

### Changed

- `Proyectos.jsx`: refactorizado para reutilizar `ProjectsCatalog` con agrupación por comunas (`groupByZone`), eliminando ~160 líneas de código redundante.
- `CotizadorGeneral.jsx`: refactorizado para reutilizar `ProjectsCatalog` pasando proyectos precargados (`projects={rawProjects}`), eliminando hooks duplicados y manteniendo la navegación directa al ancla `#proyectos`.

## [0.9.116] - 2026-10-14

### Added

- `global.scss`: implementada animación cinemática para modales (`scale(0.92) + translateY(20px)` a `scale(1) translateY(0)` con curva `cubic-bezier(0.16, 1, 0.3, 1)`) y desenfoque progresivo de fondo (`backdrop-filter: blur(8px)`).

## [0.9.115] - 2026-10-14

### Changed

- `global.scss`: refactorizada la clase `.highlight` (`.btn-highlight`) aislando el pulso a ondas exteriores transparentes (`box-shadow` en pseudo-elementos `::before`/`::after` con `isolation: isolate`), eliminando filtros difusos y fondos bajo el texto para mantener la tipografía 100% nítida y legible.

## [0.9.114] - 2026-10-14

### Changed

- `_inn.scss`: ajustado estilo de botón destacado (`nav-link--featured`, `btn-outline-primary`) en la botonera de navegación de INN para que tenga fondo transparente con borde rojo Leben en reposo, y pase a rojo sólido primario con sombra en `:hover` y `:focus`.
- `Inn.jsx`: asignada clase `btn-outline-primary` al botón destacado de Cotizador en la botonera desktop.

## [0.9.113] - 2026-10-14

### Added

- `global.scss`: creada clase utilitaria `.dot-highlight` (y `.lb-dot-highlight`) con animación de pulso y halo radar en rojo-leben (`$lb-red`) para pines y puntos circulares.
- `_inn.scss`: integrada la clase `.dot-highlight` sobre `.lb-inn-map__pin-dot-wrap` para resaltar pines seleccionados en el mapa de Puerto Varas.

### Changed

- `Inn.jsx`: asignada clase `.dot-highlight` al pin de ubicación activo en el mapa interactivo.

## [0.9.112] - 2026-10-14

### Added

- `global.scss`: creada clase `.highlight` (junto con `.lb-highlight` y `.btn-highlight`) con animación de pulso y resplandor radial en color rojo-leben (`$lb-red`) detrás del elemento para captar atención.

## [0.9.111] - 2026-10-14

### Changed

- `Cotizador.jsx`: definido `DEFAULT_COTIZADOR_DATA` internamente con `title` y `subtitle` (`data = DEFAULT_COTIZADOR_DATA`) y fallback seguro de estado.
- `CotizadorGeneral.jsx`: eliminada la constante y prop redundante `COTIZADOR_DATA` y actualizado título de cabecera.
- `ProjectFeatureSection.jsx`: renombrada prop a `descriptionHtml` para contenido HTML enriquecido.
- `Inn.jsx`: adoptada prop `descriptionHtml` en secciones de proyecto y mapa de ubicación; actualizado texto de video y botones.
- `RelatedProjects.jsx`: título dinámico con nombre del proyecto (`Alternativas en ${data.projectName}`).
- `Navbar.jsx`: actualizado enlace de navegación a "Invest".
- `projects.js`: configurado `subtitle` para cotizador de Edificio INN.

## [0.9.110] - 2026-10-13

### Changed

- `InnPanoramasModal.jsx`: carrusel de panoramas implementado con componente nativo Carousel de Bootstrap (`.carousel.slide`, `.carousel-inner`, `.carousel-item`).
- `InnPanoramasModal.jsx`: tarjetas agrupadas automáticamente en pares de 2 por slide (`chunkIntoPairs`) para que nunca desborden en una segunda fila.
- `InnPanoramasModal.jsx`: integración con Fancybox en las imágenes del carrusel agrupadas por categoría (`panoramas-{categoryId}`).
- `Recorridos360.jsx`, `_inn.scss`: botones de subvistas de Masterplan estilizados en dorado (`.lb-inn-360__subtabs`) con degradado INN, borde sutil y estado activo homologado.

### Fixed

- `_fancybox.scss`: fijado `z-index: 2000 !important` en `.fancybox__container` para que Fancybox se posicione por encima de modales de Bootstrap (`z-index: 1055`).

## [0.9.109] - 2026-10-13

### Fixed

- `_proyecto-detalle.scss`: imagen de planta usa `aspect-ratio: 133/60` en el wrapper `.lb-img-trigger` con `width: 100%` y altura variable (no fija). La `<img>` interna pasa a `height: 100%` sin ratio propio.
- `_proyecto-detalle.scss`: columna de detalles `.lb-proj-det-cot-details` declarada como `display: flex; flex-direction: column` para que sus hijos sean flex items.
- `_proyecto-detalle.scss`: precio y botón Cotizar (`.lb-proj-det-cot-pricing`) siempre al fondo de la columna derecha con `margin-top: auto !important` para sobreescribir Bootstrap `.mt-4 { margin-top: 1.5rem !important }`.

## [0.9.108] - 2026-10-09

### Changed

- `_navbar.scss`: invertido el comportamiento del botón `featured` (`.lb-nav-link--featured`, `.btn-primary`): fondo sólido primario (`$lb-red`) y texto blanco en estado normal, y borde con fondo transparente (`outline`) en estado `:hover` y `:focus`.
- `_inn.scss`: ajustado `.nav-link--featured` y `.btn-primary` en el navbar del proyecto INN para que mantenga fondo rojo primario por defecto y pase a `outline` rojo transparente en `:hover`.
- `Inn.jsx`: asignada la clase `nav-link--featured btn btn-primary` por defecto a los items destacados en pestañas de escritorio y menú móvil, respondiendo al nuevo comportamiento invertido.

## [0.9.107] - 2026-10-09

### Changed

- `Cotizador.jsx`: unificada la cabecera del cotizador en una sola fila (`row g-4 align-items-end mb-4`) con tres columnas: `col-lg-3` para el título, `col-lg-6` para los selectores de filtro (ambas suman 9 columnas alineadas con la planta) y `col-lg-3` para las acciones de filtro (badge contador y botón Limpiar, alineada con los detalles).
- `_proyecto-detalle.scss`: añadida clase `.lb-proj-det-cot-title-col` al grupo de posicionamiento relativo de la cabecera.

## [0.9.106] - 2026-10-09

### Changed

- `Cotizador.jsx`: trasladado el título a fila superior (`col-12 mb-3`), reestructurados los filtros en `col-lg-9` (`lb-proj-det-cot-filters-col`) y los botones de acción del filtro (contador/badge y botón Limpiar) en `col-lg-3` (`lb-proj-det-cot-filter-actions-col`) para alinear perfectamente con las columnas principales de la planta (`col-lg-9`) y detalles (`col-lg-3`).
- `_proyecto-detalle.scss`: removido `max-width` fijo en `.lb-proj-det-cot-title` y añadida clase `.lb-proj-det-cot-filter-actions-col` con posicionamiento relativo e índice de capa.

## [0.9.105] - 2026-10-09

### Changed

- `_inn.scss`: creado estilo `.lb-inn-btn` (y `.lb-inn .btn-gold`) que homologa los botones CTA al diseño de `.nav-link.nav-link__border.active` pero invertido: por defecto con fondo degradado dorado, borde dorado y texto blanco, y en `:hover` fondo transparente con borde dorado y texto oscuro. Actualizado el contenedor `.card.lb-inn-hero-tabs__inner` en `.lb-inn-360` con diseño glassmorphism y pestañas activas con hover transparente y solo borde.
- `Inn.jsx`: sustituido `btn btn-gold` por `btn lb-inn-btn` en el botón de Mapa, texto en mayúsculas y removido `MapPinIcon`.
- `ProjectFeatureSection.jsx`: sustituido `btn btn-gold` por `btn lb-inn-btn` en el botón "Conoce los espacios" con texto en mayúsculas.
- `InnTeamAgents.jsx`: sustituido `btn btn-gold` por `btn lb-inn-btn` en el botón "Agenda tu visita" con texto en mayúsculas y removido `CalendarCheckIcon`.
- `Recorridos360.jsx`: homologado el padding del card-body y etiquetas en mayúsculas (`tour.label.toUpperCase()`) para igualar el navbar del proyecto.

## [0.9.104] - 2026-10-07

### Fixed

- `Cotizador.jsx` & `_proyecto-detalle.scss`: removida la clase `h-100` y sustituido `height: 100%` por `height: auto` en `.lb-img-trigger` y `.lb-proj-det-cot-plan-img`. Ahora el navegador no fuerza ambas dimensiones fijas y respeta correctamente el cálculo dinámico del `aspect-ratio: 133 / 60` a partir del ancho disponible.

## [0.9.103] - 2026-10-07

### Changed

- `Cotizador.jsx`: unificado el esquicio del edificio y la planta del departamento en una sola tarjeta interactiva panorámica (`col-lg-9`), reduciendo el layout principal de 3 columnas a 2 columnas (`col-lg-9` imagen unificada, `col-lg-3` ficha técnica y cotización). Se eliminó la columna separada de esquicio (`.lb-proj-det-cot-map`) y la constante `PLACEHOLDER_ESQUICIO`.
- `_proyecto-detalle.scss`: implementado aspect ratio nativo `133 / 60` (proporción exacta de 665×300) en el disparador de imagen y en la planta (`.lb-img-trigger`, `.lb-proj-det-cot-plan-img`, `.lb-proj-det-cot-skeleton`), con `object-fit: contain` para escalar nítidamente cualquier resolución HD/Retina sin recortes ni distorsión. Ajustado el contenedor de botones y thumbnails inferior para alinearse armónicamente con la nueva grilla.

## [0.9.102] - 2026-10-07

### Changed

- `Navbar.jsx`: removida la condición `forceScrolled` para la ruta `/cotizador`. Ahora la barra de navegación se inicia transparente sobre el nuevo banner hero (`.lb-cot-gen-banner`) y transiciona con fondo translúcido y desenfoque (`.lb-navbar-scrolled`) al hacer scroll, igual que en las demás páginas con hero.
- `_cotizador-general.scss`: añadido `padding-top: $lb-navbar-height` a `.lb-cot-gen-banner` para compensar la altura del navbar fijo y centrar adecuadamente su contenido.

## [0.9.101] - 2026-10-07

### Fixed

- Navegación a `#proyectos`:
  - `Navbar.jsx`: añadido handler `handleClick` en `Navlink` para enlaces con hash (`to: '/cotizador#proyectos'`), asegurando scroll suave automático cuando el usuario ya se encuentra en la misma página.
  - `App.jsx`: implementado scroll hacia el elemento `location.hash` con reintentos para soportar rutas con lazy-loading (`CotizadorGeneral`).
  - `CotizadorGeneral.jsx`: añadido `useEffect` al montar y al cambiar hash para hacer `scrollIntoView` suave a `#proyectos`.
  - `_cotizador-general.scss`: configurado `scroll-margin-top: 5rem` en `#proyectos` para compensar la altura del navbar fijo.

## [0.9.100] - 2026-10-07

### Fixed

- `CotizadorGeneral.jsx`: corregido el mapeo de proyectos en `useFilteredProjects` aplicando `mapApiProject(p)`. Los datos de la API ahora se transforman correctamente a las propiedades esperadas por `ProjectCard` (`image`, `location`, `entrega`, `tipologia`, `precioDesde`), restaurando la visualización completa de información e imágenes en las tarjetas.

## [0.9.99] - 2026-10-07

### Changed

- `CotizadorGeneral.jsx`: en la sección "Main Projects" (`#proyectos`), se eliminó la separación y títulos por comuna (`groupByComuna`). Ahora todos los proyectos se muestran unificados en una sola grilla continua (`row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4`), ordenados alfabéticamente por comuna y nombre de proyecto (`useFilteredProjects`).

## [0.9.98] - 2026-10-07

### Changed

- `CotizadorGeneral.jsx`: rediseñado el layout para incorporar la imagen de fondo (`/images/Fondo_cotizar.jpg`) como banner superior (`.lb-cot-gen-banner`) con título, subtítulo y flecha estilizada en la base apuntando hacia el interior del banner (`.lb-cot-gen-banner__arrow`). El componente `Cotizador` ahora se renderiza directamente debajo en un contenedor estándar (`container g-4`), replicando la estructura de diseño de `Inn.jsx`.
- `Cotizador.jsx`: simplificado eliminando la lógica y ramas específicas de `showHeroPanel`, `hasHero`, observador de resize y efectos GSAP de parallax lateral, estandarizando el Cotizador en su contenedor responsivo nativo en todas las vistas.
- `_cotizador-general.scss`: agregados estilos de `.lb-cot-gen-banner` con fondo panorámico, gradiente oscuro de contraste, tipografía con `$font-title` y flecha notch en la base con fondo `$lb-cream` apuntando hacia el interior del banner.
- `_proyecto-detalle.scss`: removidas reglas obsoletas `.lb-cot-hero-panel`, `.lb-cot-hero-bg`, `.lb-cot-content-col` y `&--has-hero`.

## [0.9.97] - 2026-10-07

### Changed

- `Inn.jsx`: soporte dual para pestañas destacadas (`featured: true`) según presencia de `active: true`. Si `active` no está definido o es falso, renderiza como botón contorno (`btn-outline-primary nav-link--featured-outline`) con borde primario y relleno primario al `:hover`; si `active` es verdadero (o la sección está seleccionada/activa), permanece siempre relleno en color primario (`btn-primary nav-link--featured active`).
- `_inn.scss`: añadidas clases `.nav-link--featured-outline` y `.btn-outline-primary` con fondo transparente, borde `$lb-red` y transición de relleno `$lb-red` en hover/focus/active, extendiendo también el soporte para ítems en menú móvil (`dropdown-item--featured-outline`).

## [0.9.96] - 2026-10-07

### Changed

- `Inn.jsx`: integrado soporte para ítems destacados (`featured: true`) en el menú de navegación del proyecto (`TABS`). En la botonera desktop aplica clases `nav-link--featured btn btn-primary` preservando el estado activo/hover, y en el menú móvil aplica `dropdown-item--featured` con punto indicador primario `lb-inn-dot--primary`.
- `_inn.scss`: añadidas reglas para `.nav-link--featured` y `.btn-primary` dentro de `.lb-inn-hero-tabs__inner` para utilizar el color primario de marca (`$lb-red` y hover/active `$lb-red-dark`) en lugar del degradado activo dorado (`$lb-gradient-gold`), junto con adaptaciones correspondientes en el selector móvil.

## [0.9.95] - 2026-10-07

### Changed

- `Navbar.jsx`: ampliado componente interno `Navlink` para admitir `active`, `variant`, clases personalizadas (`className`), y clases Bootstrap (`btn btn-primary active`). Configurado el enlace `Cotizar` en `mainLinks` como destacado (`featured: true, active: true`) y actualizados `menuLinks` directos para Locales comerciales y Proyectos.
- `_navbar.scss`: extendidas reglas `.lb-nav-link` y `.lb-dropdown-link` para que `.active` y `.btn-primary` adopten el estilo destacado de botón principal (`$lb-red`, pill redondeado, sombra y transiciones).

## [0.9.94] - 2026-10-07

### Changed

- `global.scss`: removido `background-image: url(/images/home/fondo.jpeg)` estático en `#root main#main-home`, configurado `position: relative` con elevación de secciones hijas a `z-index: 1`, y añadida clase `.lb-home-terrain-bg` para renderizar el fondo de terreno procedural interactivo como lienzo fijo en `z-index: 0`.
- `App.jsx`: montado `TerrainErosionCarve` como fondo dinámico dentro de `<main id="main-home">` en la ruta principal.
- `TerrainErosionCarve.jsx`: adaptada la paleta de colores por defecto a la identidad Leben (`lineColor` en tono pizarra bosque `rgba(56, 71, 60, 0.20)` y `accentColor` en bronce patagónico `rgba(158, 110, 67, 0.70)`), y configurada captura no invasiva de tallado en `window` con filtro para elementos interactivos y soporte táctil sin bloqueo de scroll.

## [0.9.93] - 2026-10-07

### Changed

- `InnPanoramasModal.jsx`: simplificado adoptando utilidades y componentes nativos de Bootstrap 5 (`btn-close btn-close-white`, `card border-0`, `ratio ratio-16x9`, `object-fit-cover`, `modal-open`), removiendo icono `X` superfluo y reduciendo lógica de bloqueo de scroll a una línea.
- `_inn.scss`: eliminados selectores CSS redundantes de close-button, card-img-wrap, card-info, card-dist, footer y controls en favor de utilidades estándar de Bootstrap 5.

## [0.9.92] - 2026-10-07

### Added

- `InnPanoramasModal.jsx`: modal de panoramas y experiencias ("EL SUR, A TU MANERA") basado en estructura modal de Bootstrap 5 (`modal fade`, `modal-dialog-centered modal-xl`, `modal-content`), con fondo de bosque nativo, tabs por categoría (`RUTA DEL LAGO`, `NATURALEZA EN GRANDE`, `CULTURA JUNTO AL LAGO`, `ESCAPADAS MEMORABLES`), navegación por slides con contador (`[1/3]`), tarjetas de panoramas con fotos y distancia en vehículo, soporte para teclado (Escape y flechas de navegación) y bloqueo de scroll.
- `_inn.scss`: estilos integrados para `.lb-inn-panoramas-modal`, simplificados eliminando wrappers redundantes al aprovechar las clases de Bootstrap, fondo natural con gradiente oscuro, tipografía de título en `$font-title` y acento dorado `$inn-gold`, pestañas con línea activa, tarjetas en tono arena `#f6f1eb` y botones de navegación circulares.
- Imágenes en `public/images/inn/panoramas/` para destinos y fondo del modal (`bg-forest.jpg`, `ensenada.jpg`, `playa-venado.jpg`, `saltos-petrohue.jpg`, `teatro-lago.jpg`, `peulla.jpg`).

### Changed

- `Inn.jsx`: re-habilitado el botón "Descubrir panoramas" para abrir el nuevo modal interactivo de experiencias y panoramas.

## [0.9.91] - 2026-10-06

### Added

- `TerrainErosionCarve.jsx`: recreación interactiva del fondo animado de mapa topográfico con erosión dinámica (`terrain-erosion-carve`), implementado con Canvas 2D nativo, ruido procedural 2D (fBm), isolíneas calculadas con marching squares, tallado de cauces por arrastre/pointer, partículas de sedimento y auto-regeneración exponencial del terreno.

## [0.9.90] - 2026-10-06

### Changed

- `_inn.scss`: modificado el comportamiento de animación en hover y activo de las tarjetas del carrusel de ubicación (`.lb-inn-gallery__card`) a `scale` (`scale(1.02)` / `scale(1.035)`) en lugar de desplazamiento vertical (`translateY`), con padding compensatorio en `.carousel-inner` para prevenir cortes por overflow.

## [0.9.89] - 2026-10-06

### Changed

- `Inn.jsx`: rediseñadas las tarjetas del carrusel de ubicación `InnGalleryCarousel` a tarjetas full-bleed sin caja inferior blanca, con tarjeta central activa en color y borde dorado (`offset: [-1, 0, 1]`), tarjetas inactivas en escala de grises, degradado oscuro inferior con título en mayúsculas, icono `WalkIcon` y tiempo a pie (`a X minutos de INN`), preservando intacto el botón para ampliar imagen con Fancybox en la esquina superior derecha.
- `_inn.scss`: actualizados estilos de `.lb-inn-gallery__card`, imagen con ratio `16/10`, `border-radius: 10px`, filtro grayscale condicional para inactivos y hover, overlay inferior con gradiente oscuro, tipografía de título y tiempo, y botón zoom Fancybox posicionado arriba a la derecha.

## [0.9.88] - 2026-10-06

### Changed

- `_inn.scss`: color de fondo de las secciones de ubicación y galería (`.lb-inn-map` y `.lb-inn-gallery`) actualizado a `#f9f2e7` idéntico al fondo del diseño.
- `_inn.scss`: añadida línea conectora horizontal (`.lb-inn-map__pin-line`) entre el punto del pin y la pastilla de texto con separación de 1.15rem, con iluminación dorada en hover y activo.
- `Inn.jsx`: extraído `InnGalleryCarousel` como componente memoizado (`memo`) con `handleSelectLocation` estabilizado (`useCallback`), evitando que re-renders de React fuercen o reseteen las clases del carrusel de Bootstrap al hacer clic en los pines.

## [0.9.87] - 2026-10-06

### Changed

- `Inn.jsx`: actualizadas coordenadas de pines para calzar exactamente con el nuevo mapa base `Mapa_PV.png`, agregados los 9 puntos de interés (`Mesa Tropera`, `Costanera`, `Mall`, `Cassis`, `Casino Dreams`, `Playa Puerto Chico`, `Jumbo`, `La Olla`), renderizado el pin oficial de INN (`pin_logo.png`) en Vicente Pérez Rosales 991 e integrada la dirección con icono dorado bajo el mapa interactivo.
- `_inn.scss`: rediseñados pines con marcador circular (punto gris con centro blanco / dorado activo) y pastilla blanca con borde y texto en mayúsculas, ajustado pin de INN y estilo de dirección `.lb-inn-map__address`.

## [0.9.86] - 2026-10-04

### Changed

- `_inn.scss`: incrementado `z-index` de pines en hover y focus a `50 !important` y tooltip a `60` para superponerse claramente sobre pines vecinos cercanos y pin activo.

## [0.9.85] - 2026-10-04

### Fixed

- `Inn.jsx`: optimizado registro de clics en pines del mapa agregando `onPointerDown`, desactivado auto-avance conflictivo (`interval: false`) y encolado de transiciones de carrusel en caso de estar en deslizamiento (`_isSliding`).
- `_inn.scss`: añadida zona de clic expandida (`::before` de 55px), `touch-action: manipulation` y `pointer-events: none` en elementos hijos del pin para evitar clics perdidos.

## [0.9.84] - 2026-10-04

### Changed

- `Inn.jsx`: eliminada ampliación con modal en el mapa de ubicación; convertida la sección en mapa interactivo con pines de interés sincronizados bidireccionalmente con `innGalleryCarousel` (al hacer clic en un pin se selecciona la tarjeta del carrusel y viceversa).
- `_inn.scss`: añadidos estilos para pines interactivos de mapa (`.lb-inn-map__pin`), pulsos, tooltips y tarjetas interactivas de galería con estado seleccionado (`.lb-inn-gallery__card--active`).

## [0.9.83] - 2026-09-22

### Changed

- `InteriorismoSection.jsx`: habilitado renderizado de HTML en descripción mediante `dangerouslySetInnerHTML`.
- `Inn.jsx`: actualizados textos comerciales, dirección con salto de línea, tipologías, descripción y botón de mapa ("Descubrir panoramas"), detalles de sala de ventas/piloto, descripción de proyecto y reseña extendida de interiorismo.

## [0.9.82] - 2026-09-17

### Added

- `Footer.jsx`: añadida sección "Información Corporativa" sobre la franja de copyright/routeMap con enlaces a Trabaja en Leben (`/trabaja-en-leben`), Bases legales (`/bases-legales`) y Proceso de Reserva en línea (`/proceso-reserva-en-linea`).

### Removed

- `Navbar.jsx`: removido bloque comentado de Información Corporativa en el menú de navegación superior.

## [0.9.81] - 2026-09-17

### Fixed

- `CarouselNav.jsx` & `Inn.jsx`: eliminado el desplazamiento automático de scroll (`scrollIntoView`) al hacer clic en las pestañas/botones de navegación de la sección "Espacios", permitiendo cambiar de diapositiva sin desplazar la pantalla.

## [0.9.80] - 2026-09-17

### Added

- `public/images/placeholder-floorplan.svg` y `public/images/placeholder-esquicio.svg`: placeholders visuales arquitectónicos para planta y esquicio.

### Changed

- `Cotizador.jsx`: preservada la estructura visual completa de `lb-proj` en estado inicial / sin filtros, mostrando valores en guion (`UF -`, `- m²`, `-`) e imágenes placeholder que se actualizan automáticamente al filtrar datos reales.
- `Cotizador.jsx`: añadido mockup de prueba para Edificio Inn, ocultando el primer thumbnail en `lb-proj-det-cot-thumb` y seleccionando el segundo por defecto.
- `CotizadorGeneral.jsx`: inicializado `COTIZADOR_DATA` con estructura base sin datos pre-cargados.

## [0.9.79] - 2026-09-17

### Changed

- `projectUtils.js`: actualizada función `tipologiaSummary` para omitir la cuenta de baños y mostrar exclusivamente el rango/listado de dormitorios (`2D - 3D - 4D`) en las tarjetas de la sección de proyectos.

## [0.9.78] - 2026-09-17

### Changed

- `App.jsx`: redirigida la ruta `/proyectos` permanentemente hacia `/cotizador#proyectos` mediante `<Navigate replace />`.
- `VideosSection.jsx`: enlace actualizado a `/cotizador#proyectos`.
- `Diferenciadores.jsx`: redirección de buscador actualizada a `/cotizador?${params}#proyectos`.
- `ProyectoDetalle.jsx`: botón de retorno actualizado a `/cotizador#proyectos`.
- `Navbar.jsx`: actualizado `pageLinksMap` para registrar `/cotizador` con anclas a `#cotizador` y `#proyectos`.

## [0.9.77] - 2026-09-17

### Fixed

- `_navbar.scss`: configurado ancho dinámico intrínseco (`width: max-content`, `min-width: max-content`, `max-width: calc(100vw - 2rem)`) y `white-space: nowrap` en `.lb-dropdown` y `.lb-dropdown-link`, evitando que textos extensos como "Canal de denuncias y consultas" queden truncados.

## [0.9.76] - 2026-09-17

### Changed

- `Navbar.jsx`: activado `featured: true` en el enlace `'Locales comerciales'` del menú desplegable y soporte de `target="_blank"` / `rel="noopener noreferrer"` para enlaces externos automáticos.

## [0.9.75] - 2026-09-17

### Added

- `Navbar.jsx`: soporte en `Navlink` para destacar links mediante propiedades `featured: true` (o `highlight: true`) y `badge: 'Texto'` tanto en barra superior como en menú dropdown móvil.
- `_navbar.scss`: clases `.lb-nav-link--featured` (estilo pill/botón CTA), `.lb-nav-badge`, `.lb-dropdown-link--featured` y `.lb-dropdown-badge` con estilos responsivos.

## [0.9.74] - 2026-09-16

### Added

- `ProjectFeatureSection.jsx`: el objeto `slide` ahora soporta la propiedad opcional `link`. Si `link` existe y no es nulo o vacío, Fancybox abre dicho link (soporta URLs externas, relativas e internas), manteniendo la imagen `img` como render del slide en el carrusel; de lo contrario, se abre `img` por defecto.
- `Inn.jsx`: configurada la propiedad `link` en los slides de espacios comunes (`ESPACIOS_COMUNES_SLIDES`) para abrir las imágenes en alta resolución en Fancybox.

## [0.9.73] - 2026-09-16

### Refactor

- Unificación de botones con degradado dorado: creados `$lb-gradient-gold` y el mixin `@mixin btn-gold-base` en `variables.scss`, y expuestas las clases globales unificadas `.btn-gold` / `.btn-inn-gold` en `global.scss`.
- Removidas por completo las clases CSS redundantes `&__spaces-btn` de `_inn.scss` y `&__cta` de `_inn-team-agents.scss`.
- Limpiadas clases duplicadas en JSX (`ProjectFeatureSection.jsx` y `InnTeamAgents.jsx`), eliminando `lb-inn-proyecto__spaces-btn`, `lb-inn-team-agents__cta`, `rounded-pill` y `fw-bold` en favor de la clase unificada `btn-gold`.
- Reemplazados los gradientes lineales repetidos en tabs/filtros activos por la variable compartida `$lb-gradient-gold`.

## [0.9.72] - 2026-09-16

### Security

- Dependencias parchadas con `rtk npm audit fix`: resueltas 3 vulnerabilidades de severidad alta en subdependencias (`brace-expansion`, `js-yaml`, `nanoid`). 0 vulnerabilidades detectadas.

### Changed

- `App.jsx` & `global.scss`: asignado id fijo `#main-home` al contenedor principal del home y trasladado el fondo fijo (`/images/home/fondo.jpeg`) a `main#main-home` en lugar de la sección individual de proyecto del mes.
- `CTASection.jsx`: ancho de imagen ajustado con clase responsiva `w-md-75 mx-auto`.
- `_project-of-month.scss`: removido fondo duplicado para heredar el fondo unificado del home.

## [0.9.71] - 2026-09-16

### Fixed

- `CotizadorGeneral.jsx`: habilitada y conectada la sección de proyectos principales ("Main Projects") con los hooks `useSearchParams`, `useDynamicFilters` y `useFilteredGroups`, soportando filtrado por comuna, tipología y rango de precios UF, reseteo de filtros (`setSearchParams({})`), animaciones con `ScrollAnim`, y componentes de renderizado de tarjetas (`ProjectCard` y `ProjectCardSkeleton`).
- `CotizadorGeneral.jsx`: adaptado `useApiProjects` para exponer el estado completo `{ data, loading, error }`, permitiendo tanto la carga del cotizador general como los estados de carga y error en la grilla de proyectos.
- `Alternatives.jsx`: removida importación no utilizada de `Link` para cumplir con las reglas estrictas de linter (`max-warnings 0`).

## [0.9.70] - 2026-09-16

### Fixed

- `Cotizador.jsx`: incorporado `ResizeObserver` en `.container` (`containerRef`) para sincronizar dinámicamente y al píxel la altura de la columna hero `.lb-cot-hero-panel` (`heroPanelRef.current.style.height = container.offsetHeight`) ante cualquier cambio de estado, filtro o planta.
- `_proyecto-detalle.scss`: eliminado el `padding-top` y `padding-bottom` (ambos en `0`) en `.lb-cot-content-col` dentro de `.lb-proj-det-cotizador--has-hero` para evitar que la columna agregue desfase vertical respecto al `.container` interno, logrando igualdad exacta de altura entre la imagen y el cotizador.

## [0.9.69] - 2026-09-16

### Fixed

- `CotizadorGeneral.jsx`: habilitada la carga de miniaturas/mockups en `COTIZADOR_DATA.floorPlan` utilizando los datos de `getProjectBySlug('inn')?.cotizador?.floorPlan` al igual que en `/inn-test`, permitiendo visualizar los renders y fotografías del departamento en las miniaturas y galería del cotizador general.
- `Cotizador.jsx`: preservado `object-fit-contain` hardcodeado en la imagen principal y eliminadas expresiones dangling no utilizadas.

## [0.9.68] - 2026-09-16

### Fixed

- `_proyecto-detalle.scss`: sincronizada dinámicamente la altura de la columna `.lb-cot-hero-panel` con el contenido derecho (`.lb-cot-content-col`) mediante flexbox stretch (`height: auto`, `align-self: stretch`), eliminando la altura rígida fija (`73dvh`) y el margen desincronizado.
- `_proyecto-detalle.scss`: reubicado el espaciado de la navbar fija a `padding-top: 60px` en `.lb-proj-det-cotizador--has-hero` para que ambas columnas comiencen exactamente en la misma cota vertical, y ajustado el padding inferior de `.lb-cot-content-col` (`1rem`) para que la imagen termine alineada con los botones de acción (`.btn-outline-dark`).
- `Cotizador.jsx`: eliminado el margen inferior sobrante `mb-4` en la fila principal `#detalle-cot` (`mb-0`) cuando `hasHero` está activo.

## [0.9.67] - 2026-09-16

### Added

- `Cotizador.jsx`: agregado label semántico visible encima de cada dropdown de filtro (`.lb-proj-det-filter-label` dentro de `.lb-proj-det-filter-group`), tanto en modo universal (Comuna, Proyecto, Tipología, Orientación) como en modo detalle de proyecto (Tipología, Tipo de producto, Piso, Planta), preservando el texto por defecto / placeholder dentro del botón.
- `_proyecto-detalle.scss`: estilos para `.lb-proj-det-filter-group` y `.lb-proj-det-filter-label`, alineando los botones de filtros y badges al pie (`align-items-end`) y manteniendo distribución responsiva en móviles (grilla de 2 columnas).
- `_inn.scss`: color contextualizado `$inn-gold-dark` para `.lb-proj-det-filter-label` dentro de `.lb-inn-cot`.

## [0.9.66] - 2026-09-15

### Fixed

- `_utilities.scss`: añadido escalado automático global para paddings y márgenes estáticos grandes (`py-4`, `py-5`, `p-4`, `p-5`, `px-4`, `px-5`, `my-4`, `my-5`) en viewports móviles (<768px) cuando no tienen prefijos responsivos explícitos (`:not([class*='py-sm-'])`), evitando espacios verticales y horizontales muertos en teléfonos.
- `global.scss`: utilidades `.pt-6`, `.pt-7` y `.pt-8` adaptadas para escalar progresivamente (40% en mobile, 70% en tablet, 100% en desktop) y añadidas variantes por breakpoint (`.pt-md-*`, `.pt-lg-*`).
- `_inn.scss`: ajustado padding vertical de `.lb-inn-info` (1.5rem en mobile vs 5.5rem en desktop), `.lb-inn-360` (2rem en mobile vs 5.5rem en desktop) y `.lb-proj-det-alternatives` (2.25rem en mobile).
- `_proyecto-detalle.scss`: columna de cotizador `.lb-cot-content-col` optimizada con `padding-block: 2rem` y `padding-inline: 1rem` en pantallas móviles/tablets (`< lg`).
- `Inn.jsx`: padding de la galería de fotos adaptado responsivamente con `py-2 py-md-3`.

## [0.9.65] - 2026-09-15

### Fixed

- `ProjectFeatureSection.jsx`, `InteriorismoSection.jsx` & `Inn.jsx`: reemplazados paddings estáticos excesivos en móviles (`px-5`, `py-4`, `p-5`) por escalas responsivas (`px-3 px-md-5`, `py-3 py-md-4`, `p-3 p-md-4 p-lg-5`), aliviando el espacio vertical y horizontal en smartphones.
- `_inn.scss`: reducidos paddings y márgenes desproporcionados en móviles en `.lb-inn-info` (`padding: 2.25rem 0 1.5rem` vs 5.5rem en desktop; bordes divisores adaptados a separación horizontal), `.lb-inn-proyecto` (`padding-top: 2rem` vs 4.5rem; margen inferior de tarjeta reducido a 2.5rem en móvil vs 7rem en desktop).
- `Footer.jsx`: espaciado vertical y horizontal adaptado con `py-2 py-md-3 px-3 px-md-5`.

## [0.9.64] - 2026-09-15

### Fixed

- `src/components/sections/ProjectFeatureSection.jsx` & `_inn.scss`: optimizado el modal "Ver Detalles" (Espacios del proyecto) con scroll horizontal suave sin cortes en categorías y miniaturas (`.lb-inn-spaces-modal__tabs-scroll`, `.lb-inn-spaces-modal__thumbs-scroll`), scroll vertical garantizado para pantallas pequeñas, bloqueo de scroll en el body al abrir, cierre accesible con tecla Escape y flechas de navegación redimensionadas.

## [0.9.63] - 2026-09-15

### Fixed

- `src/pages/Inn.jsx` & `_inn.scss`: implementado nuevo selector compacto flotante para móvil (`.lb-inn-mobile-nav`) con dropdown elegante de 7 secciones sincronizado en tiempo real con scrollspy, reemplazando la barra recortada en móvil y preservando la botonera horizontal completa en desktop.
- `src/components/layout/Navbar.jsx`: ocultado logo secundario y separador en móviles (`d-none d-md-flex`) para despejar el header, e incorporadas las anclas de sección de `/inn-test` en el menú hamburguesa ("Navegación").
- `src/components/sections/ProjectFeatureSection.jsx` & `_inn.scss`: corregido margen negativo del carrusel en móvil (`margin-bottom: 0`, `-10rem` solo en desktop `lg`), botón "Ver Detalles" reposicionado en flujo natural (`position: relative`) con `z-index: 25` para evitar bloqueo por Fancybox o imágenes, y parallax del carrusel restringido a desktop (`min-width: 992px`).

## [0.9.62] - 2026-09-15

### Fixed

- `src/components/layout/Footer.jsx` & `_footer.scss`: adaptadas columnas a `col-12 col-md-*` en móvil, ocultada línea divisoria vertical en pantallas pequeñas (`d-none d-md-block`) y franja de copyright responsiva con apilamiento vertical.
- `src/pages/Inn.jsx` & `_inn.scss`: tabs del hero (`.lb-inn-hero-tabs`) optimizados para móvil con scroll horizontal suave sin scrollbar visible, paddings reducidos y `gap` responsivo.
- `src/components/sections/Recorridos360.jsx` & `_inn.scss`: ancho de tarjeta ajustado al 100% en móvil (eliminada compresión de `53dvw`) y gap de pills reducido a `gap-2 gap-md-4`.
- `src/components/proyecto/Cotizador.jsx` & `_proyecto-detalle.scss`: padding lateral `ps-0 ps-lg-5` en filtros, apilamiento de contenedor en `flex-column flex-lg-row` y ajuste en grilla de 2 columnas para dropdowns en móviles.
- `src/components/sections/InteriorismoSection.jsx` & `_inn.scss`: padding responsive `pt-4 pt-lg-8` y `px-3 px-md-5`, margen inferior de diseñadores en `2rem` en móvil (`-10rem` solo en desktop `lg`), altura responsive de tarjeta de diseñadores (`22rem` en móvil) y parallax GSAP restringido a desktop (`min-width: 992px`).
- `_navbar.scss`: ajustes de tamaño de logo y espaciados de navegación para pantallas móviles angostas.

## [0.9.61] - 2026-09-14

### Added

- `AGENTS.md`: incorporada la directiva mandatoria y regla operativa para utilizar la herramienta CLI `tgrep` en búsquedas rápidas e indexadas en el código (compatible con ripgrep).

### Changed

- `src/components/sections/ProjectFeatureSection.jsx`: ajuste de espaciado inferior (`mb-2`) en el contenedor de logos destacados (`lb-inn-proyecto__highlight`).

## [0.9.60] - 2026-09-14

### Added

- `src/components/proyecto/WindowPanViewer.jsx`: estado de alerta elegante cuando un departamento o piso no cuenta con registro visual disponible; agregada distinción visual con badge de advertencia cuando la vista es referencial del piso (ref. depto alternativo).

## [0.9.59] - 2026-09-14

### Added

- `src/components/proyecto/WindowPanViewer.jsx`: visor de vistas por piso tipo ventana con movimiento de paneo fluido mediante cursor del mouse en desktop y arrastre táctil (drag) fluido en mobile, mapeo inteligente de fotos por departamento (`public/images/inn/vistas`) y selector de ángulos cuando hay tomas múltiples.

### Changed

- `src/components/proyecto/Cotizador.jsx`: reemplazado el visor 3D Three.js en el modal "Vistas por piso" por `WindowPanViewer`, optimizando rendimiento, eliminando la carga de Three.js en el modal y mostrando la foto real del ventanal del departamento actual.

## [0.9.58] - 2026-09-14

### Added

- `src/pages/Inn.jsx`: agregado icono interactivo `MapPinIcon` con micro-animación hover (`hover(mapIconRef)`) y layout flexible al botón "Ver mapa ampliado"; eliminada referencia huérfana duplicada en el botón de imagen.

## [0.9.57] - 2026-09-11

### Fixed

- `_inn.scss`: corregido el estado hover en los items del modal de ubicación (`.lb-inn-map-modal__item`), unificándolo con el estilo active (fondo dorado translúcido con borde dorado) para eliminar el conflicto de texto blanco sobre fondo blanco proveniente de Bootstrap.

## [0.9.56] - 2026-09-11

### Added

- `src/pages/Inn.jsx`: modal de ubicación interactivo con 2 pestañas ("A pie" y "En vehículo") usando `nav-pills` de Bootstrap e iconos animados (`FootprintsIcon`, `CarIcon`), lista interactiva con distancias en km y galería a la derecha con máscara circular vinculada al punto activo.
- `src/components/icons/footprints.jsx`: icono animado de huellas/caminata con `motion/react`.
- `src/components/icons/car.jsx`: icono animado de vehículo con `motion/react`.
- `src/styles/components/_inn.scss`: estilos boutique dorados para tabs, lista interactiva y máscara circular del modal de ubicación.

## [0.9.55] - 2026-09-11

### Changed

- `CookieConsentModal`: añadido encabezado oscuro (`modal-header bg-dark`) con el logotipo de Leben (`images.logoIcon` + `images.logoText`), alineado con el diseño del modal de aviso (`AnnouncementModal`).

## [0.9.54] - 2026-09-09

### Added

- `src/pages/Inn.jsx`: agregadas las secciones `RelatedProjects` ("Plantas relacionadas") y `Alternatives` ("¿Buscas otras opciones?") inmediatamente después del Cotizador.
- `src/styles/components/_inn.scss`: incorporados estilos personalizados para `RelatedProjects` y `Alternatives` bajo el scope `.lb-inn`, adaptando tabla, tipografías y botones a la estética dorada y boutique de INN.

### Changed

- `src/pages/Inn.jsx`: conectada la acción "Cotizar" de la tabla de plantas relacionadas para seleccionar la planta en el Cotizador superior y realizar scroll suave hacia él.
- `src/components/proyecto/Cotizador.jsx`: habilitada la resolución de la planta activa a partir de `selection?.planta?.id` al actualizarse externamente la selección.

## [0.9.53] - 2026-09-09

### Changed

- `src/pages/Inn.jsx`: la barra de datos del proyecto (`INFO`) ahora consume dinámicamente el precio desde la API (`innProject`) usando `mapApiProject` en lugar del valor hardcodeado `UF 9.816`.
- `src/components/sections/VideosSection.jsx`: el proyecto destacado del mes ahora consulta la API de proyectos para resolver el precio base dinámico en lugar de tomar el valor estático de `content.js`.
- `src/pages/ProyectoDetalle.jsx`: la pestaña "Precio desde" de la barra de navegación se actualiza dinámicamente con el valor provisto por la API del proyecto.
- `src/data/projects.js` & `src/data/content.js`: eliminados valores de precio estáticos (`UF 9.816` y alternativas de maqueta) sustituyéndolos por marcadores neutrales de fallback.

## [0.9.52] - 2026-09-09

### Removed

- `src/data/projects.js`: eliminados `columns`, `rows` y `title` obsoletos dentro de `relatedProjects`, eliminando datos estáticos residuales de maqueta que eran redundantes frente al consumo real de la API en `RelatedProjects.jsx`.

## [0.9.51] - 2026-09-09

### Changed

- `src/components/proyecto/RelatedProjects.jsx` & `src/data/projects.js`: removido el asterisco (`*`) en la presentación de precios de la tabla de plantas/proyectos relacionados para evitar confusiones al no haber un disclaimer asociado.

## [0.9.50] - 2026-09-09

### Changed

- `src/components/proyecto/RelatedProjects.jsx` & `src/components/proyecto/Cotizador.jsx`: limitada la sección "Plantas relacionadas" para mostrar únicamente las primeras 3 plantas disponibles en lugar del listado completo con paginación, simplificando la visualización y optimizando la carga.

## [0.9.49] - 2026-09-09

### Changed

- `src/data/projects.js` & `src/components/proyecto/Alternatives.jsx`: generalizado el título de la sección de proyectos alternativos de "¿Buscas otras opciones en el sur de Chile?" a "¿Buscas otras opciones?", permitiendo reutilización para proyectos en cualquier zona geográfica.

## [0.9.48] - 2026-09-09

### Documentation

- `README.md`: incorporada subsección detallada sobre el **Pop-up de Avisos para Ocasiones Especiales (Feriados / Cierres)**, documentando su secuencia de aparición condicional, frecuencia por sesión y configuración centralizada en `src/data/announcementData.js`.

## [0.9.47] - 2026-09-09

### Changed

- `src/components/announcement/AnnouncementModal.jsx`: configurado `modal-header` con `data-bs-theme="dark"` y botón `.btn-close.btn-close-white` para renderizar la cruz de cierre en color blanco nítido sobre el fondo oscuro corporativo.

## [0.9.46] - 2026-09-09

### Refactor

- `src/components/announcement/AnnouncementModal.jsx`: adoptada la estructura canónica del modal de Bootstrap 5 dividida formalmente en `.modal-header` (con logo Leben oficial y botón `.btn-close`), `.modal-body` (título y mensaje) y `.modal-footer` (botón de acción), eliminando contenedores flex manuales.

## [0.9.45] - 2026-09-09

### Refactor

- `src/components/cookies/CookieConsentModal.jsx`: refactorizado para usar la estructura nativa del componente Modal de Bootstrap 5 (`modal`, `modal-dialog-centered`, `modal-content`, `modal-header`, `modal-body`, `modal-footer`, `btn-close`), eliminando clases CSS propietarias.
- `src/styles/components/_cookies.scss`: eliminado CSS repetitivo de modales y backdrops, conservando únicamente la clase de bloqueo de scroll y el estilo del botón flotante de revocación. Reducción del tamaño final del bundle CSS.

## [0.9.44] - 2026-09-09

### Refactor

- `src/components/announcement/AnnouncementModal.jsx`: refactorizado para utilizar exclusivamente las clases nativas del componente Modal de Bootstrap 5 (`modal`, `modal-dialog-centered`, `modal-content`, `btn-close`, `modal-body`), eliminando CSS custom innecesario.
- `src/styles/components/_announcement.scss`: eliminado en favor de las utilidades y estilos globales de Bootstrap 5.

## [0.9.43] - 2026-09-09

### Changed

- `src/components/announcement/AnnouncementModal.jsx`: diseño simplificado al extremo para máxima elegancia minimalista, conservando únicamente el logo Leben oficial, título, mensaje y botón "Entendido" (removidos badge y sección de llamado secundario).
- `src/data/announcementData.js`: estructura de datos compactada con solo título y mensaje informativo.
- `src/styles/components/_announcement.scss`: refinados espacios, padding y tipografía del pop-up.

## [0.9.42] - 2026-09-09

### Added

- `src/components/announcement/AnnouncementModal.jsx`: pop-up de avisos minimalista para ocasiones especiales (feriados, horarios especiales, cierres de sucursales) con logo Leben oficial, backdrop blur suave, cierre en tecla ESC y persistencia por sesión en `sessionStorage`.
- `src/data/announcementData.js`: archivo de configuración modular para activar/desactivar el pop-up (`enabled: true/false`), personalizar ID único, badge, título, mensaje y texto destacado.
- `src/styles/components/_announcement.scss`: estilos SCSS específicos para el modal de anuncio con animaciones suaves de entrada.

### Changed

- `src/App.jsx`: montado `AnnouncementModal` con renderizado secuencial condicionado estrictamente a que la web haya finalizado su carga inicial (`isLoaded: true`) y el consentimiento de cookies haya sido resuelto (`hasInteracted: true` y `!isSettingsOpen`).
- `src/styles/main.scss`: importado `@use 'components/announcement';`.

## [0.9.41] - 2026-09-09

### Added

- `README.md`: agregada sección exhaustiva sobre el **Cumplimiento de la Ley 21.719 (Chile) y Sistema de Cookies & Analítica Anónima**, detallando el principio de disociación/anonimato, cookieless pings y modelado de Google Consent Mode v2 sin cookies, y opt-in estricto de Meta Pixel.

### Changed

- `src/hooks/useTrackingConsent.js`: inicialización proactiva de GA4 en modo cookieless (`analytics_storage: denied`, `anonymize_ip: true`) para captura de pings anónimos agregados sin almacenamiento de cookies persistentes antes del consentimiento, evitando pérdida de métricas generales.

## [0.9.40] - 2026-09-09

### Added

- `src/hooks/useTrackingConsent.js`: hook reactivo para control en tiempo real de **Google Consent Mode v2** (`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`) y **Meta Pixel Consent** (`fbq('consent', 'grant' | 'revoke')`), asegurando cumplimiento estricto de la Ley 21.719 de Chile.
- `.env.example`: documentadas las variables opcionales `VITE_GA_ID` y `VITE_META_PIXEL_ID` para inyección de scripts bajo consentimiento previo.

### Changed

- `src/App.jsx`: integrado el hook `useTrackingConsent()` a nivel de aplicación para sincronización reactiva entre Redux y los servicios de analítica y marketing.

## [0.9.39] - 2026-09-09

### Added

- `src/store/slices/cookieSlice.js`: slice de Redux Toolkit para persistencia de consentimiento conforme a Ley 21.719 (Chile), con almacenamiento en `localStorage`, control de interacción obligatoria y granularidad por finalidades.
- `src/components/cookies/CookieConsentModal.jsx`: modal bloqueante con backdrop blur (`backdrop-filter: blur(8px)`) que impide la navegación libre hasta interactuar, con botones simétricos ("Aceptar solo esenciales" y "Aceptar todas") y panel detallado de toggles.
- `src/components/cookies/CookieSettingsTrigger.jsx`: botón flotante inferior permanente para reconfiguración y revocación expedita del consentimiento en 1 clic.
- `src/styles/components/_cookies.scss`: diseño SCSS para el modal, backdrop, tarjetas de categorías y switch toggles alineados a la estética Leben.
- `src/data/cookiesPageData.js`: contenido legal integral estructurado bajo la Ley 21.719, rol de la Agencia de Protección de Datos Personales (APDP), derechos ARCOP-B, transferencias internacionales y finalidades comerciales de Meta Ads, Google Ads y mailings.
- `src/pages/CookiesPage.jsx`: página de Política de Cookies y Seguridad con botón de reconfiguración interactivo y desglose de derechos.
- `src/App.jsx`: registradas rutas `/cookies` y `/politica-de-cookies` e integrados los componentes de cookies a nivel raíz.

### Changed

- `src/store/store.js`: registrado `cookieReducer` en el store central.
- `src/styles/main.scss`: importado `@use 'components/cookies';`.
- `src/data/content.js`: agregado enlace `'Política de cookies'` en `copyrightLinks`.
- `src/components/layout/Footer.jsx`: mapeado enlace a `/cookies` en el copyright strip.

## [0.9.38] - 2026-09-09

### Security

- `vite.config.js`: removido el token de autenticación en texto plano del proxy local `/api`. Ahora se carga dinámicamente con `loadEnv` a través de la variable de entorno `DEV_API_TOKEN`.
- `.env.local`: agregadas variables `DEV_API_TOKEN` y `DEV_API_TARGET` (excluidas del control de versiones).
- `.env.example`: documentadas las variables de configuración del proxy de desarrollo.
- `.gitignore`: removidas las exclusiones de `vite.config.js` y `AGENTS.md` para versionar la configuración segura y guías operativas.

## [0.9.37] - 2026-09-09

### Added

- `public/images/home/hero-institucional.jpg`: imagen de arquitectura residencial contemporánea generada con IA para los heroes de páginas estáticas e institucionales.
- `src/App.jsx`: agregadas rutas directas `/trabaja-en-leben` y `/trabaja-con-nosotros`.

### Changed

- `src/data/staticPages.js`: reemplazado `banner.jpg` en los heroes por `hero-institucional.jpg` (en nosotros y bases legales), `Trabaja-con-nosotros1.png` (en información de la empresa y trabaja en leben) y `banner-clientes.jpg` (en proceso de reserva en línea).
- `src/components/layout/Navbar.jsx`: conectado el enlace de menú "Trabaja en Leben" a `/trabaja-en-leben`.

## [0.9.36] - 2026-09-09

### Added

- `.agents/mcp/leben-bridge.js`: bridge stdio local para conectar cualquier cliente MCP (Antigravity IDE, Claude, Cursor, Copilot) al endpoint de WordPress Leben con bypass de Cloudflare Turnstile y lectura segura de credenciales desde `.env.local`.
- `.agents/mcp/leben-cli.js`: interfaz de línea de comandos para listar (`npm run mcp -- list`) e invocar herramientas del MCP directamente desde la terminal.
- `.agents/mcp_config.json` & `.vscode/mcp.json`: registro del servidor MCP `leben-wp` para el entorno de trabajo.
- `package.json`: agregado script `"mcp"` para ejecución ágil de tools.

## [0.9.35] - 2026-09-09

### Added

- `src/pages/StaticPage.jsx`: componente genérico y reutilizable para páginas institucionales y legales con soporte de Hero, texto enriquecido, fichas corporativas, pasos del proceso de reserva y botón de descarga de documentos.
- `src/data/staticPages.js`: repositorio de datos estructurados para páginas de `nosotros`, `quienes-somos`, `informacion-de-la-empresa`, `proceso-reserva-en-linea` y `bases-legales` (con enlace al PDF protocolizado oficial).
- `src/App.jsx`: registradas las rutas directas `/nosotros`, `/quienes-somos`, `/informacion-de-la-empresa`, `/proceso-reserva-en-linea` y `/bases-legales` con lazy loading.
- `.env.example`: plantilla de variables de entorno para configuración del MCP remoto de WordPress.

### Documentation

- `AGENTS.md`: documentada la configuración, protocolo JSON-RPC, autenticación Bearer vía variable `WP_MCP_TOKEN` en `.env.local` (sin exponer secretos en git), bypass de Cloudflare Turnstile y catálogo de 20 herramientas del servidor MCP remoto de WordPress Leben (`/wp-json/mcp/v1/http`).

### Changed

- `src/components/layout/Navbar.jsx`: vinculados los links de menú (`menuLinks` y `menuGroups`) a sus rutas directas correspondientes (`/bases-legales`, `/proceso-reserva-en-linea`, `/quienes-somos`, `/informacion-de-la-empresa`, `/nosotros`).
- `src/components/layout/Footer.jsx`: actualizados los links del copyright strip para navegar a `/bases-legales` e `/informacion-de-la-empresa`.
- `src/data/content.js`: actualizados los textos de `copyrightLinks`.

## [0.9.34] - 2026-09-09

### Fixed

- `Navbar.jsx`: corregido atributo `class` a `className` en el divisor "Más" del menú dropdown móvil (resuelto error ESLint).

### Documentation

- `README.md`: actualizada la arquitectura del proyecto (árbol de componentes `sections`, `proyecto`, `lib`, `pages` como `Inn.jsx` y `NotFound.jsx`, y partials SCSS), añadido Three.js al Tech Stack y enlace directo a `CHANGELOG.md`.

## [0.9.33] - 2026-09-08

### Changed

- `_proyecto-detalle.scss`: ajustada posición de la flecha indicadora del cotizador a `top: 10rem`.
- `_inn.scss`, `Inn.jsx`: ajustes de jerarquía tipográfica, espaciados y layout en secciones del proyecto INN.
- `Cotizador.jsx`: actualizado estilo visual del badge de conteo de departamentos a `text-bg-dark`.
- `VideoTextSection.jsx`, `ProjectFeatureSection.jsx`, `Recorridos360.jsx`: ajustes de niveles de encabezados (`h1`, `h2`, `h4`) y títulos de sección.

## [0.9.32] - 2026-09-08

### Fixed

- `ScrollAnim.jsx`: comparar el contenido HTML primitivo (`dangerouslySetInnerHTML?.__html`) en lugar de la referencia del objeto en las dependencias de `useEffect`, evitando que la animación se reinicie en bucle infinito ante re-renders de componentes padres.
- `InnTeamAgents.jsx`: removido prop `stagger` innecesario en el subtítulo animado.

## [0.9.31] - 2026-09-08

### Changed

- `Cotizador.jsx`, `RelatedProjects.jsx`: integrado `SplitTitle` en encabezados y títulos de tarjetas de plantas relacionadas.
- `Recorridos360.jsx`: normalizadas rutas de imágenes de Masterplan a `masterplan-1.jpg` y `masterplan-2.jpg`.
- `Inn.jsx`: ajustado timing de delay en cards informativas y fuerza de parallax en carrusel principal.

## [0.9.30] - 2026-09-08

### Changed

- `ProjectFeatureSection.jsx`, `InteriorismoSection.jsx`: mejorado el efecto de parallax en el proyecto INN incorporando `ease: 'power1.out'` y un retardo de inercia suave (`scrub: 1.5`), logrando un movimiento más fluido, notorio y cinematográfico.
- `Inn.jsx`, `Login.jsx`: actualizadas rutas de assets, fondos SVG, textos descriptivos y fotos del equipo asesor.

## [0.9.29] - 2026-09-08

### Added

- `Recorridos360.jsx`: soporte para múltiples imágenes por tour (`images: [{ title, src }]`) con selector de sub-tabs/pills sobre el visor. Se agregaron las vistas "Masterplan" y "Masterplan Primer Piso".

## [0.9.28] - 2026-09-08

### Removed

- `src/data/content.js`: eliminados bloques huérfanos (`ctaContent`, `cotizadorHero`, `splitCarousel`, y badges/links de `footerContent`), junto con claves no utilizadas en el objeto `images` (proyectos demo retirados e iconos redundantes).

## [0.9.27] - 2026-09-08

### Fixed

- `SplitTitle.jsx`: pasar `key` directamente como prop JSX (`<Tag key={key} {...props}>`) en lugar de incluirlo dentro del objeto propagado, eliminando advertencia de React 19 sobre propagación de `key`.

## [0.9.26] - 2026-09-08

### Fixed

- `TeamAgents.jsx`: corregida importación inexistente de `SplitText` a `SplitTitle`. Agregadas guardas seguras para `data` opcional y renderizado condicional de `wazeMap` cuando el proyecto no incluye mapa o datos estáticos de asesores.

## [0.9.25] - 2026-09-08

### Fixed

- `Cotizador.jsx`: el badge de deptos encontrados ahora muestra `'Buscando deptos…'` mientras `plantas` está cargando desde la API (`loading && !plantas.length`), evitando mostrar `0 deptos encontrados` durante la carga inicial.

## [0.9.24] - 2026-09-08

### Changed

- `Cotizador.jsx` & `_proyecto-detalle.scss`: igualada la altura (`2.125rem` / 34px) y centrado vertical flex para el badge de deptos (`.lb-proj-det-filter-badge`), el botón de borrar filtros (`.lb-proj-det-filter-reset`) y los dropdowns de filtro (`.lb-proj-det-filter-btn`).

## [0.9.23] - 2026-09-08

### Added

- `house-heart.jsx`: nuevo componente de icono animado oficial Lucide `house-heart` con microinteracción al hover.
- `ProjectOfMonthSection.jsx`: añadido icono `HouseHeartIcon` interactivo con `hover(iconRef)` al botón `.btn-dark`.

## [0.9.22] - 2026-09-08

### Added

- `SplitTitle.jsx`: soporte completo para `dangerouslySetInnerHTML` preservando etiquetas y estilos HTML (ej. `<span className="text-danger">`) mediante parseo nativo con `DOMParser`, envolviendo recursivamente cada palabra en `.lb-split-word` para su animación en GSAP ScrollTrigger.

## [0.9.21] - 2026-09-08

### Added

- `Diferenciadores.jsx`: parallax desacoplado con GSAP ScrollTrigger (`scrub: 1`) entre el fondo `bgLogo` (`.lb-diff-bg-logo`) y la imagen frontal `pareja` (`.lb-diff-pareja`) en la columna `col-md-5`.

## [0.9.20] - 2026-09-07

### Fixed

- `ScrollAnim.jsx`: soporte completo para `dangerouslySetInnerHTML`: renderiza de forma exclusiva sin pasar `children` al tag DOM (evitando el error de React `Can only set one of children or props.dangerouslySetInnerHTML`) y asegura que el target de animación GSAP sea el elemento principal (`el`) en lugar de fragmentos incompletos de `el.children`.

## [0.9.19] - 2026-09-07

### Changed

- `ScrollAnim.jsx`: añadido `transformOrigin: 'center center'` a los presets de transformación (`zoom-in`, `scale`, `flip-x`, `flip-y`, `rotate` y `bounce`).

## [0.9.18] - 2026-09-07

### Fixed

- `SplitTitle.jsx`: resuelto `Uncaught Error: Can only set one of children or props.dangerouslySetInnerHTML` extrayendo el contenido de `dangerouslySetInnerHTML.__html` para animar las palabras y evitando pasar la prop conflictiva al tag DOM cuando se renderizan hijos.

## [0.9.17] - 2026-09-07

### Fixed

- `SplitTitle.jsx`: resuelto `TypeError: content.split is not a function` asegurando extracción recursiva de texto cuando `text` o `children` contienen elementos o fragmentos JSX (como `<>VISTAS<br />INSUPERABLES</>`).

## [0.9.16] - 2026-09-07

### Changed

- `SplitTitle.jsx`: soporte para texto multilínea (saltos de línea `\n`), extracción recursiva de texto desde `children` (incluyendo etiquetas `<br />`).
- `Inn.jsx`: reemplazados `ScrollAnim` de títulos por `SplitTitle` en el Hero (`h1`) y en la sección Mapa/Ubicación (`h2`).

## [0.9.15] - 2026-09-07

### Fixed

- `SplitTitle.jsx`: añadido soporte para prop `delay`, soporte para `children` tipo string como fallback si se omite `text`, y espaciado consistente de palabras con `margin-right`.
- `VideoTextSection.jsx`: corregida prop de `ScrollAnim` (`animation="fade-up"` en lugar de `type`) y uso de `SplitTitle` con `text` y `delay`.

## [0.9.14] - 2026-09-07

### Removed

- `SplitCarousel.jsx` y `_split-carousel.scss`: eliminado componente y hoja de estilos huérfanos sin referencias en la aplicación.
- `main.scss`: removida regla `@use 'components/split-carousel';`.
- Directorio vacío `docs/`.

### Refactored

- `projectUtils.js`: exportada constante `ORIENTACION_LABELS` compartida y modernizado `groupByComuna` usando `Object.groupBy()`.
- `Cotizador.jsx` y `RelatedProjects.jsx`: reutilizan `ORIENTACION_LABELS` desde `projectUtils.js` en lugar de definir diccionarios locales duplicados.
- `Alternatives.jsx`: simplificado mapeo de proyectos reutilizando `mapApiProject` de `projectUtils.js`.

## [0.9.13] - 2026-09-07

### Changed

- `Inn.jsx`: la data de Team / Agents (`TEAM_DATA`) ahora se define directamente en `Inn.jsx` para facilitar su edición, eliminando la sección `team` de `projectDetails.inn` en `projects.js`.
- `InnTeamAgents.jsx`: sincronización reactiva de `agents` vía `useEffect` cuando cambia `data.agents`.

## [0.9.12] - 2026-09-07

### Changed

- `CarouselNav`: los labels de los items ahora se renderizan con `dangerouslySetInnerHTML`, permitiendo tags HTML (como `<br />` en `ESPACIOS_COMUNES_NAV_ITEMS` de `Inn.jsx`).

## [0.9.11] - 2026-09-07

### Changed

- SCSS: homologadas todas las media queries responsivas de componentes (`_brokers.scss`, `_inn-team-agents.scss`, `_perfil.scss`) utilizando mixins estándar de Bootstrap (`@include bs.media-breakpoint-down(...)`).

## [0.9.10] - 2026-09-07

### Fixed

- `_inn.scss`: importado módulo Bootstrap (`@use 'bootstrap/scss/bootstrap' as bs;`) para resolver namespace `bs` en mixins `@include bs.media-breakpoint-down(md)`.

## [0.9.9] - 2026-09-06

### Changed

- `Cotizador`: `showHeroPanel` ahora es estrictamente `false` por defecto (`showHeroPanel = false`), debiendo activarse de forma explícita en las vistas que requieran el panel hero (como `CotizadorGeneral`).

## [0.9.8] - 2026-09-06

### Added

- `Cotizador`: soporte para prop configurable `showHeroPanel` (booleano). Si es `false`, se omite el panel hero izquierdo y el cotizador se renderiza con el layout estándar `container` (ideal para vistas de proyecto); si es `true` (o modo `universal`), se muestra el panel izquierdo con parallax y layout ancho completo.

## [0.9.7] - 2026-09-06

### Added

- `ProjectFeatureSection`: añadido icono `Image` de `lucide-react` frente al contador de imágenes en las pestañas del modal de espacios.

## [0.9.6] - 2026-09-06

### Refactored

- `ProjectFeatureSection`: reemplazados los SVGs inline del modal de espacios por componentes `X`, `ChevronLeft` y `ChevronRight` de `lucide-react`.

## [0.9.5] - 2026-09-04

### Added

- Cotizador: efecto parallax en `.lb-cot-hero-panel` usando GSAP `ScrollTrigger` con `scrub` y `matchMedia(min-width: 992px)`, separando las velocidades de desplazamiento entre la imagen de fondo (`.lb-cot-hero-bg`) y el texto flotante (`.lb-cot-hero-content`).

## [0.9.4] - 2026-09-04

### Refactored

- Cotizador: simplificado `.lb-cot-hero-panel` combinando degradado y `background-image` en una sola regla SCSS con flexbox, eliminando los divs `.lb-cot-hero-img`, `.lb-cot-hero-overlay` y `position: absolute`.

## [0.9.3] - 2026-09-04

### Changed

- Cotizador: `.lb-cot-hero-img` ahora es un `<div>` con imagen de fondo (`background-image: url(...)`, `background-size: cover`) en vez de una etiqueta `<img>`.

## [0.9.2] - 2026-09-04

### Added

- Cotizador: panel de imagen hero a la izquierda (`Fondo_cotizar.jpg`) con texto superpuesto "Cotiza tu próximo departamento", usando layout `container-fluid` a ancho completo y bordes redondeados a la derecha estilo burbuja de diálogo.
- Nuevas clases SCSS: `.lb-cot-hero-panel`, `.lb-cot-hero-img`, `.lb-cot-hero-overlay`, `.lb-cot-hero-text`, `.lb-cot-content-col`.

## [0.9.1] - 2026-09-02

### Added

- Hook `useBsTooltips` (`src/hooks/useBsTooltips.js`): inicializa tooltips de Bootstrap (`data-bs-toggle="tooltip"`) con re-escaneo por dependencias e inicialización idempotente.
- Tooltips en iconos sociales del footer, avatar y acciones (WhatsApp / mail) de `AgentCard`, valores truncados de `ProjectTabs` y nombre de usuario en `Perfil`.
- Toggle mostrar/ocultar contraseña en `Login` con icono Eye/EyeOff y tooltip dinámico.

## [0.9.0] - 2026-09-01

### Added

- Componente reutilizable `HeroShell` para la estructura común de todos los heroes (Home, Proyectos, ProjectHero, INN, Brokers), preservando el SCSS existente de cada página.
- Utilidades CSS propias `w-N`, `h-N`, `max-w-N` (paso de 5) y variantes responsivas `w-{sm|md|lg|xl|xxl}-N` tipo Bootstrap.
- Textos de diferenciadores ahora aceptan HTML (`<b>`).
- Navegación de "Espacios comunes" (INN) vinculada al carrusel por `navId`.
- Mockup 3D con texturas reales en el modal de vistas del cotizador.
- Worker de Cloudflare con búsqueda semántica (`ai-search`).

### Changed

- `.lb-proj-hero-content` usa la clase `container` de Bootstrap para alinearse a la grilla.
- `ChatWidget`: `maxWidth: 80%` inline reemplazado por clase `max-w-80`.
- CSS de Fancybox e IntersectionObserver scrollspy centralizados en INN.
- Sección de contacto INN rediseñada con agent cards tipo pill.
- Iconos animados para espacios comunes y cotizador.

### Fixed

- Modal de horarios ya no se abre solo al cargar la página INN.
- Tag malformado `</ br>` en el título "ESPACIOS COMUNES" que rompía la compilación.
- Keys duplicadas de React en carruseles con imágenes repetidas.

### Removed

- `EQUIPMENT_NAV_ITEMS` sin uso en `Inn.jsx`.

## [0.8.0] - 2026-08-28

### Added

- Mockup 3D con texturas reales en el modal de vistas del cotizador.
- Modal de vistas 3D e iconos animados en el cotizador.

## [0.7.0] - 2026-08-27

### Added

- Modal de ubicación ampliada (reemplaza lightbox del mapa).

## [0.6.0] - 2026-08-25

### Added

- Galería b/n y sección de mapa en INN.
- Scrollspy en los tabs del hero de INN.

## [0.5.0] - 2026-08-24

### Added

- Página 404 personalizada.
- Segunda sección de banner con video en INN.
- Recorridos 360° y navegación entre proyectos.
- Carousel de navegación reutilizable (`CarouselNav`).

### Changed

- Limpieza de dependencias: removidos oxlint y `@types/react`.
- Assets públicos (`public/images`, `public/video`) fuera del repo.

## [0.4.0] - 2026-08-23

### Changed

- Refinado el layout de contacto del footer.

## [0.3.0] - 2026-08-18

### Added

- Landing page de INN con tipografía Julius Sans One.
- Iconos animados y datos reales de API en tarjetas del cotizador.

## [0.2.0] - 2026-08-13

### Added

- Split carousel y mejoras de UI en el cotizador.
- Cotizador universal con filtrado inteligente y skeletons.
- Filtros dinámicos y `ProjectCard` compartido en Proyectos.

### Fixed

- Galería, filtros, rutas y UX de skeletons del cotizador.

## [0.1.0] - 2026-08-11

### Added

- Commit inicial: setup Vite + React + Bootstrap, Home, listado de proyectos y cotizador base.
