# Salón Daniel Alcaraz — propuesta privada

Web editorial completa con reservas, agenda y simulación de WhatsApp. **Solo demostración: no reserva en el salón, no envía mensajes y no cobra.** No se ha publicado ni se ha contactado con el negocio.

## Arranque

Node.js 22 LTS y npm. En PowerShell con scripts bloqueados utiliza `npm.cmd` en lugar de `npm`.

```sh
npm install
npm run dev
```

Abrir la dirección local indicada en consola. Para revisar el bundle final:

```sh
npm run build
npm run preview
```

La previsualización se sirve en `http://127.0.0.1:4173`. Los comandos usan el cargador `runner` de Vite para evitar que la compilación de configuración necesite inspeccionar directorios superiores en entornos Windows restringidos. En este entorno, el preempaquetado del servidor de desarrollo también encuentra esa restricción; se ha comprobado el funcionamiento mediante **build + preview**. El servidor de desarrollo está preparado para un entorno local con permisos normales.

La instalación de esta sesión utilizó los certificados raíz de confianza de Windows mediante `NODE_EXTRA_CA_CERTS` para resolver la inspección TLS del entorno; no se deshabilitó la verificación de certificados. No se distribuye esa configuración local.

## Rutas y recorrido de presentación

| Ruta | Función |
| --- | --- |
| `/` | Inicio, salón, seis servicios, filosofía, galería filtrable con lightbox y contacto |
| `/reservar` | Wizard de cinco pasos: servicio → profesional → fecha/hora → datos ficticios → revisión |
| `/reservar?reserva=…` | Resumen persistente, edición, cancelación y calendario `.ics` DEMO |
| `/demo/agenda` | Agenda día/semana, filtros, bloqueos, estados, KPIs calculados y mensajes simulados |
| `/privacidad` | Privacidad de la demo, aviso legal y cookies |

1. Pulsa **Reservar cita** y elige un servicio y un profesional ficticio A/B o sin preferencia.
2. Selecciona un día disponible y una hora. Lunes y domingo están cerrados; martes y miércoles hay pausa de 13 a 15.
3. Pulsa **Rellenar datos ficticios**. Se admite un alias que empiece por `Demo` y únicamente el teléfono `000000000`. No se recoge correo electrónico para minimizar datos en esta demostración.
4. Activa opcionalmente la simulación de WhatsApp y confirma que son datos ficticios. Confirma la reserva simulada.
5. Abre la agenda. La confirmación aparece como **Simulado**; el recordatorio se programa 24 horas antes. Si faltan menos de 24 horas, se omite. Sin opt-in no se crean mensajes.
6. Usa **Adelantar 24 h** y **Simular envío**. No se duplica el registro; no hay envíos ni ejecución en segundo plano. Restablecer el reloj no deshace los mensajes ya simulados.
7. Modifica o cancela la cita y comprueba la regeneración o invalidación de recordatorios. El reset de demo requiere confirmación y genera una nueva semilla ficticia relativa al día actual.

ES/CA completos, incluido wizard, agenda, mensajes, avisos y textos legales. El idioma se conserva en `sessionStorage` durante la sesión. La agenda abre el primer día con citas de demo para facilitar la presentación; se puede navegar a cualquier día.

## Arquitectura y reglas

React + TypeScript + Vite, React Router, CSS con tokens y animaciones nativas, Lucide, tipografías locales Cormorant Garamond y Manrope (SIL OFL). No hay fuentes, scripts, mapas, analítica ni imágenes remotos. Los enlaces a Google e Instagram son navegación externa voluntaria.

- `src/domain`: disponibilidad pura, intervalos `[inicio, fin)`, estados y conversión horaria.
- `src/features/booking`: wizard, revalidación al confirmar, modificación y persistencia.
- `src/features/agenda`: día/semana, bloqueos, estados y vista de mensajes.
- `src/repositories`: interfaz `BookingRepository` y adaptación local versionada.
- `src/notifications`: interfaz `NotificationProvider` y mock idempotente.
- `src/i18n`: diccionarios tipados ES/CA.
- `src/data/config.ts`: servicios y duraciones ficticias, horarios provisionales, equipo y reglas.
- `docs/PLAN.md`: decisiones, inventario completo de assets y trazabilidad al brief.
- `docs/QA.md`: pruebas ejecutadas y limitaciones.

Persistencia UTC; representación y selección en **Europe/Madrid** con `date-fns-tz`. Slots cada 15 minutos, 2 horas de antelación, 30 días de horizonte y 15 minutos de buffer que también deben caber dentro del turno. Se excluyen citas canceladas y se revalida el almacenamiento al guardar. Sin preferencia se asigna el primer profesional disponible.

La clave `da-demo-v1` guarda citas, bloqueos, mensajes y desplazamiento del reloj. Ante datos dañados o almacenamiento denegado se informa y se mantiene un respaldo en memoria; los cambios pueden perderse al recargar. El reset recupera una semilla nueva. No hay sincronización entre navegadores ni garantía de concurrencia multiusuario. Los estados terminales no se reabren. El reloj de mensajes no cambia el reloj usado para validar reservas.

## Recursos y diseño

Se leyeron íntegramente `AGENTS.md` y `PROYECTO.md` y se aplicó la skill local Desarrollo Maestro. Se inspeccionaron los siete archivos de `assets/`. Los recortes de Instagram y retrato **no se distribuyen en `dist`**. Solo se usan los dos monogramas transparentes provisionales autorizados para la presentación privada, sin rediseñarlos ni vectorizarlos.

Actualización 20/12/2026: por petición expresa del usuario se incorpora `assets/foto daniel.png` a «El salón», distribuida como `public/images/daniel-alcaraz.png`. Esta autorización de uso en la demo privada amplía la excepción anterior de los monogramas; las demás referencias permanecen privadas.

La galería incorpora también, por petición expresa del usuario, las cinco fotos aportadas `trabajo1.webp`, `trabajo2.webp`, `trabajo3.png`, `trabajo4.png` y `salon1.webp`. Sustituyen las ilustraciones de la galería y conservan sus colores originales. Los filtros y el lightbox muestran únicamente estas fotografías. `trabajo3.png` sustituye la versión WebP anterior, con dimensiones de 852×1846.

Ampliación: se añade también `trabajo5.png` a Color y al visor, por petición expresa del usuario. La galería reúne ahora seis fotografías: cinco trabajos y un rincón del salón.

La portada, Filosofía y Reservas utilizan un motivo vectorial original de mechones de cabello fluidos, inspirado en la referencia visual aportada por el usuario. Funciona como fondo decorativo casi transparente: dorado apagado con opacidad máxima del 7% sobre fondos oscuros y 5% sobre fondos claros. Se implementa en `src/components/HairArt.tsx`, con gradientes independientes para cada instancia, descripción ES/CA y sin bloquear interacciones. No se incorpora la imagen de stock de referencia ni se modifica el monograma del salón. Se conservan las fotos de Daniel y de la galería, el inicio en portada y la ausencia de asteriscos. Se retiran los arcos y las esferas. No se muestran reseñas inventadas, cifras de reputación actuales, sellos ni supuestas certificaciones. La dirección, el horario y los servicios se señalan como provisionales.

Al abrir o recargar `/`, la página empieza en la portada incluso si la dirección conserva un ancla anterior como `#galeria`; se desactiva la restauración automática del desplazamiento. Los enlaces a secciones siguen funcionando al navegar dentro de la web. Las rutas de reservas y gestión conservan su acceso directo.

Cabecera transparente que cambia al hacer scroll, aviso persistente de demo, menú modal nativo con Escape y retorno de foco, enlace para saltar al contenido, lightbox accesible, CTA móvil con safe-area, dimensiones de imágenes y carga diferida, rutas funcionales diferidas y `prefers-reduced-motion`.

## Verificación

```sh
npm run lint
npm test
npm run build
npm run test:e2e
```

Playwright prueba el **bundle compilado** y usa Microsoft Edge instalado (Chromium). Puede reutilizar un `npm run preview` abierto. En otro sistema, cambia `channel: 'msedge'` por `channel: 'chrome'` si Chrome está instalado, o instala Chromium de Playwright y elimina `channel`. No se instalan navegadores automáticamente. Las capturas se regeneran en `docs/screenshots/`; el informe HTML queda en `playwright-report/`.

## Preparación para Cloudflare Pages

Estado de la subida autorizada y del acceso protegido: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). El repositorio privado de GitHub ya está creado; el contenido de la demo espera la activación de Cloudflare Access. La URL provisional de Pages solo muestra una página genérica de preparación.

Configuración de compilación: `npm run build`, directorio de salida **`dist`**, Node 22 LTS, variable `VITE_DEMO_MODE=true`. Se incluye `wrangler.toml` para identificar el proyecto Pages, pero no se ha ejecutado ningún despliegue. Para un checkout reproducible se puede usar `npm ci` con el lockfile.

- `_redirects`: fallback SPA para rutas profundas.
- `_headers`: CSP, bloqueo de framing, permisos restringidos, `nosniff` y `X-Robots-Tag`.
- `robots.txt` y meta `noindex,nofollow`; sin sitemap ni datos estructurados del negocio sin verificar.
- Publicar solo `dist`, nunca la raíz del proyecto: contiene referencias privadas en `assets/`.
- Si se autoriza una futura preview, protegerla con **Cloudflare Access** antes de compartir. `noindex` no limita el acceso y la agenda de demo no está autenticada.

Se conserva Pages según el brief. La [documentación actual de Cloudflare para React](https://developers.cloudflare.com/pages/framework-guides/deploy-a-react-site/) orienta proyectos nuevos a Workers; este entregable es una SPA estática sin funciones y mantiene la configuración de Pages solicitada. Consultar también [compilación Pages](https://developers.cloudflare.com/pages/configuration/build-configuration/), [redirects](https://developers.cloudflare.com/pages/configuration/redirects/) y [headers](https://developers.cloudflare.com/pages/configuration/headers/).

## Antes de permitir uso real

`config.demo` está forzado a `true`: cambiar `.env` **no activa producción**. Se requiere una fase posterior autorizada:

1. Validar con el titular dirección 32/34, teléfono, horario y festivos, equipo, catálogo, duraciones, precios, cancelaciones e idiomas; obtener logo original y fotos autorizadas.
2. Añadir backend transaccional, validación de servidor, restricción de solapamiento, autenticación, RBAC, auditoría y enlaces de gestión con tokens seguros. Eliminar la ruta demo y el mock del bundle de producción.
3. Preparar privacidad y aviso legal con responsable, bases, conservación, encargados y derechos; aprobar permisos de imagen y proveedores.
4. Para WhatsApp, elegir proveedor oficial, validar número y cuenta, registrar opt-in, aprobar plantillas, configurar colas, webhooks, idempotencia y reintentos. Secretos solo en servidor. No automatizar WhatsApp Web.
5. Completar SEO verificado, canonical/hreflang, sitemap y JSON-LD correcto; medir Lighthouse y Core Web Vitals en el entorno de despliegue autorizado.

No hay credenciales, servicios contratados ni mecanismos de envío real en este proyecto.
