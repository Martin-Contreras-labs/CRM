# Fase 1 — Sitio y formularios: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar el sitio de INQSOL en HubSpot por una app propia (Payload + Next.js) donde el equipo arma, edita y publica páginas y formularios, con el contenido actual ya migrado.

**Architecture:** Una sola app Next.js con Payload 3 (panel en `/admin`, sitio público en el resto). Postgres (Amazon RDS en producción, Postgres local en desarrollo) y archivos en S3 cuando `S3_BUCKET` está definido. Partimos de la plantilla oficial `website` de Payload y la adaptamos.

**Tech Stack:** Payload 3.96, Next.js 16, React 19, TypeScript, Tailwind 4, `@payloadcms/db-postgres`, `@payloadcms/storage-s3`, `@payloadcms/plugin-form-builder`, `plugin-seo`, `plugin-redirects`, `@payloadcms/translations` (es), Vitest.

**Spec:** Diseño CRM INQSOL — Fase 1 (Claude Doc): https://claude.ai/artifact/BVVHseR6yKMZoarwfMZsdd · resumen en `docs/superpowers/specs/2026-12-10-fase-1-design.md`

## Global Constraints

- Idiomas del contenido: `es` (por defecto), `en`, `pt`. URLs: español sin prefijo (`/adam`), inglés `/en/...`, portugués `/pt/...`.
- Panel de administración en español.
- Colores: primario `#2cad69`, hover `#47D189`, texto `#404040`, fondo alterno `#F3F4F8`, pie `#222a35`. Tipografía Lato.
- Roles de usuario: `admin` y `editor`. Solo `admin` gestiona usuarios.
- Ningún secreto en el repositorio: todo por variables de entorno (`.env.example` documenta cada una).
- No se tocan ni borran datos en HubSpot: el importador solo lee los JSON exportados en `migration/hubspot/`.

## Review Focus

1. Envío de formulario con campos obligatorios vacíos o correo inválido → error visible por campo, nada se guarda.
2. Página sin traducción al inglés → `/en/<slug>` responde 404, no muestra el español.
3. URL antigua de HubSpot (`/es-cl/adam`, `/en/kardexepp`) → redirección 301 a la nueva.
4. Imagen de HubSpot que no se pudo descargar → el bloque muestra la URL externa, la página no se rompe.
5. Editor sin rol admin intenta crear usuarios → acceso denegado.

---

### Task 1: Base de la app

**Files:** `src/payload.config.ts`, `src/collections/Users/index.ts`, `.env.example`, `src/app/(frontend)/globals.css`, `src/components/Logo/Logo.tsx`, `README.md`, `tests/int/config.int.spec.ts`

- [ ] Localización `es` por defecto + `en`, `pt` con `fallback: false`; idioma del panel español (`i18n.supportedLanguages: { es }`).
- [ ] `Users`: campo `role` (`admin` | `editor`, default `editor`); acceso `create/delete` solo admin.
- [ ] Almacenamiento S3 activado solo si `S3_BUCKET` existe (`S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`).
- [ ] Marca INQSOL: logo, colores y Lato en el sitio; título y favicon del panel.
- [ ] Test: `payload.config` carga, locales = `['es','en','pt']`, editor no puede crear usuarios.
- [ ] Commit.

### Task 2: Bloques del editor

**Files:** `src/blocks/<Bloque>/{config.ts,Component.tsx}` para cada bloque, `src/blocks/RenderBlocks.tsx`, `src/collections/Pages/index.ts`, `tests/int/blocks.int.spec.ts`

Bloques: `section` (fondo, ancla, columnas 1–12 con bloques hijos), `richText`, `html` (HTML migrado), `image` (upload o URL externa), `video` (YouTube o mp4), `button`, `stats` (contadores), `logoGrid`, `testimonials`, `faq`, `formBlock`, `cards`, `hero`.

- [ ] Test por bloque: render con datos mínimos no lanza error y muestra el texto/URL esperado.
- [ ] `Pages.layout` acepta todos los bloques; `section.columns[].blocks` acepta todos menos `section` y `hero`.
- [ ] Commit.

### Task 3: Rutas por idioma, menús, encabezado y pie

**Files:** `src/app/(frontend)/[[...path]]/page.tsx`, `src/utilities/locale.ts`, `src/Header/*`, `src/Footer/*`, `tests/int/locale.int.spec.ts`

- [ ] `parsePath(path: string[]): { locale: 'es'|'en'|'pt'; slug: string }` — test: `[]`→`es/home`, `['en']`→`en/home`, `['en','adam']`→`en/adam`, `['adam']`→`es/adam`.
- [ ] Header global localizado: ítems con hijos (página interna o URL externa), botón "Contáctanos". Footer: contacto, redes, copyright.
- [ ] Selector de idioma enlaza la misma página en otro idioma si tiene traducción.
- [ ] Commit.

### Task 4: Formularios y envíos

**Files:** `src/plugins/index.ts`, `src/blocks/Form/*`, `src/collections/FormSubmissions` (override del plugin), `tests/int/forms.int.spec.ts`

- [ ] Envío guarda `page`, `locale`, `utm_*`, `referrer`.
- [ ] Aviso por correo si hay `SMTP_HOST` o `RESEND_API_KEY`; si no, solo se guarda.
- [ ] Exportar envíos a CSV desde el panel.
- [ ] Test: envío con email inválido rechazado; envío válido queda con `page` y `utm_source`.
- [ ] Commit.

### Task 5: Importador desde HubSpot

**Files:** `migration/import/*.ts`, `migration/hubspot/*.json`, `tests/int/import.int.spec.ts`

- [ ] `mapModule(m): Block | null` (rich_text→html o richText, title-content→richText, image/linked_image→image, video/video-popup→video, button→button, counter→stats, logo_grid/our-partners→logoGrid, testimonials→testimonials, form→formBlock, faq→faq).
- [ ] `buildLayout(modules): Block[]` agrupa por fila superior en `section` con columnas por `cellWidth`.
- [ ] Páginas ES/EN emparejadas por nombre ("X" ↔ "X (Ingles)") en un mismo documento con dos locales.
- [ ] Formularios propios recreados con sus campos; menús ES/EN; redirecciones de cada URL HubSpot a la nueva.
- [ ] Descarga opcional de imágenes a Media (`--download-images`), si falla deja URL externa.
- [ ] Test con fixtures: mapeo de cada tipo y emparejado ES/EN.
- [ ] Commit.

### Task 6: Mapa del sitio (vista del panel)

**Files:** `src/components/SiteMapView/*`, `src/payload.config.ts`

- [ ] Vista `/admin/mapa-del-sitio`: por página, idiomas con traducción, formularios usados, menús que la enlazan, estado.
- [ ] `buildSiteMap(pages, header, forms)` puro y testeado.
- [ ] Commit.

### Task 7: Blog

- [ ] Posts localizados; importar los 9 artículos publicados de HubSpot (`es-cl/blog/<slug>` → `/blog/<slug>` con redirección).
- [ ] Commit.

### Task 8: Verificación y entrega

- [ ] `pnpm lint`, `pnpm test:int`, `pnpm build` en verde.
- [ ] README en español: correr local, variables, despliegue (Vercel + RDS + S3), cambio de DNS.
- [ ] Push a rama y PR.
