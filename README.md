# CRM INQSOL

Aplicación web propia de INQSOL para reemplazar HubSpot. La **fase 1** cubre el sitio web: las páginas se
construyen, traducen y publican desde el panel, junto con sus formularios, el menú, el blog y las redirecciones.
La **fase 2** sumará Contactos, Empresas y Negocios (los envíos de formularios pasarán a Contactos).

Construida con [Payload CMS](https://payloadcms.com) 3 + Next.js 16 + PostgreSQL. Diseño y decisiones:
[documento de diseño de la fase 1](https://claude.ai/artifact/BVVHseR6yKMZoarwfMZsdd) y
`docs/superpowers/plans/2026-12-10-fase-1-sitio-y-formularios.md`.

## Cómo está organizada

Es una **plataforma tipo HubSpot** que aloja sitios web, no un sitio en sí:

- **La plataforma** vive en su propio dominio (`crm.inqsol.cl`; en local `http://localhost:3000`). Al entrar pide
  login y muestra el panel propio: Inicio, CRM (Contactos, Empresas, Negocios, Tareas), Contenido (Sitios web,
  Páginas, Blog, Imágenes), Marketing (Formularios, Envíos), Reportes y Configuración (Usuarios, Pipelines, Dominios).
- **Cada sitio web** (INQSOL, ADAM, MADA, NOTAVAL) es un objeto de la plataforma con sus dominios, idiomas, páginas
  y formularios. La aplicación decide qué mostrar según el dominio de la visita (`src/proxy.ts`): el dominio de la
  plataforma abre el panel; el dominio de un sitio abre ese sitio con su contenido.
- En local cada sitio se ve en su dominio `.localhost`, por ejemplo `http://inqsol.localhost:3000`, sin tocar el DNS
  real (inqsol.cl sigue en HubSpot hasta el traspaso final).
- Payload queda como motor: base de datos, API y, por ahora, el editor de cada página (`/admin`), al que llevan los
  botones "Editar" del panel.

Las pantallas del panel están en `src/app/(platform)/panel/` y sus piezas en `src/platform/`.

## Qué hay en el editor (`/admin`)

| Sección | Para qué sirve |
| --- | --- |
| **Sitio web › Páginas** | Editor por bloques, como el de HubSpot: secciones con columnas y, dentro, texto, imágenes, video, botones, cifras, logos, testimonios, preguntas frecuentes, tarjetas y formularios. Cada página tiene versión ES, EN y PT; existe en un idioma solo si tiene título en ese idioma. Borradores, vista previa y SEO por idioma. |
| **Mapa del sitio** | Todas las páginas con sus idiomas, estado, formularios, si están en el menú y qué páginas se enlazan entre sí. |
| **Formularios** | Crear y editar formularios. En **Envíos de formularios** se ve cada envío con la página, idioma, referrer y UTM de origen, y se exportan a CSV (Excel). |
| **Encabezado y menú / Pie de página** | Logo, menú con submenús, botón de contacto, datos de contacto, redes y columnas del pie, por idioma. |
| **Publicaciones** | Artículos del blog, en `/blog`. |
| **Redirecciones** | URLs antiguas que llevan a las nuevas (permanentes, para no perder posicionamiento en Google). |
| **Configuración › Usuarios** | Rol `admin` (todo, incluidos usuarios) o `editor` (contenido). El primer usuario creado es admin. |

Direcciones del sitio: español sin prefijo (`/adam`), inglés con `/en` (`/en/adam`), portugués con `/pt`.

## Trabajar en local

Requisitos: Node 22, pnpm y PostgreSQL 16.

```bash
cp .env.example .env        # completar DATABASE_URL y PAYLOAD_SECRET como mínimo
pnpm install
pnpm dev                    # plataforma: http://localhost:3000 · sitio INQSOL: http://inqsol.localhost:3000
```

La primera vez que se abre `/admin` pide crear el primer usuario (queda como admin).

Comandos útiles:

```bash
pnpm test:int               # pruebas (usa TEST_DATABASE_URL)
pnpm lint
pnpm build
pnpm generate:types         # después de cambiar colecciones o bloques
pnpm generate:importmap     # después de agregar componentes al panel
```

## Migración desde HubSpot

El contenido exportado de HubSpot está en `migration/hubspot/` (páginas, formularios, menú, lista del blog).
HubSpot no se modifica en ningún paso.

```bash
pnpm import:hubspot -- --dry-run          # muestra qué se va a importar, sin guardar
pnpm import:hubspot                       # páginas ES/EN, formularios, menú, pie y redirecciones
pnpm import:hubspot -- --download-images  # además copia las imágenes a la biblioteca de medios
HUBSPOT_TOKEN=pat-... pnpm import:blog    # artículos del blog (token de app privada, permiso de solo lectura "content")
```

Se pueden repetir: actualizan lo existente en vez de duplicar. Lo que hace el importador:

- 11 páginas, cada una con su versión en inglés cuando existe (NOTAVAL solo tiene español).
- El home nuevo ("Diseño nuevo") queda como inicio; el home anterior se guarda como **borrador** en `/inicio-anterior`.
- URLs nuevas más limpias, con redirección permanente desde las antiguas: `/es-cl/adam` → `/adam`,
  `/en/es-cl/webinar_adam` → `/en/webinar-adam`, `/es-cl/blog/...` → `/blog/...`.
- 7 formularios recreados con campos estándar (nombre, apellido, correo, teléfono, empresa, mensaje) y aviso a
  `contacto@inqsol.cl`. HubSpot no entrega la definición de los campos, así que conviene revisarlos.
- Sin `--download-images`, las imágenes siguen cargándose desde los servidores de HubSpot; hay que copiarlas
  antes de cerrar la cuenta de HubSpot.

## Variables de entorno

Ver `.env.example`. Resumen:

- `DATABASE_URL`: PostgreSQL (en producción, Amazon RDS de INQSOL).
- `PAYLOAD_SECRET`: texto largo y aleatorio.
- `NEXT_PUBLIC_SERVER_URL`: URL pública de la plataforma, por ejemplo `https://crm.inqsol.cl`.
- `PLATFORM_HOSTS`: dominios que abren el panel, separados por coma (por defecto `localhost,127.0.0.1,crm.inqsol.cl`).
  Cualquier otro dominio se busca entre los dominios de los sitios.
- `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`: si se definen, imágenes y archivos se
  guardan en S3; si no, en disco local.
- `SMTP_*` y `EMAIL_FROM_*`: si se define `SMTP_HOST`, los formularios envían aviso por correo (sirve Amazon SES,
  Resend, Google, etc.); si no, los envíos solo se guardan.

## Puesta en producción (pendiente)

1. Base de datos PostgreSQL en el AWS de INQSOL (RDS), un bucket S3 y un usuario IAM para la app.
2. Publicar la app (Vercel o AWS) con las variables de arriba.
3. Ejecutar `pnpm import:hubspot -- --download-images` y `pnpm import:blog` contra esa base.
4. Revisar las páginas y formularios; luego cambiar el DNS de `inqsol.cl` para que apunte a la app nueva.
