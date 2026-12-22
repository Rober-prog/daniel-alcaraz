# Verificación y entrega

Sesión local iniciada el 19/12/2026. Node 22.16.0, npm 10.9.2, Windows, Microsoft Edge / Chromium con Playwright. Se siguió Desarrollo Maestro, referencias de navegación NAV-QA-001 y motion MOT-001, con PROYECTO.md como brief aprobado. Sin despliegue, contratación de servicios ni contacto con el negocio.

## Resultado ejecutado

| Comprobación | Resultado |
| --- | --- |
| `npm install` | Completada; lockfile creado. Se utilizaron raíces de confianza de Windows para TLS; no se deshabilitó la verificación. |
| `npm run lint` | Correcto, cero errores y advertencias de ESLint. |
| `npm test` | **27 pruebas correctas**, 4 archivos (Vitest y Testing Library). |
| `npm run build` | TypeScript y compilación Vite correctos. `dist` generado. |
| `npm run test:e2e` | **6 pruebas correctas** sobre el bundle compilado servido localmente. |
| `npm audit --omit=dev` | 0 vulnerabilidades conocidas en dependencias de ejecución en el momento de la revisión. No garantiza ausencia de vulnerabilidades. |
| WCAG automático con axe | Sin infracciones detectadas de las reglas WCAG 2 A/AA, 2.1 AA y 2.2 AA ejecutadas en `/`, `/reservar`, `/demo/agenda`, `/privacidad`, a 390 y 1440 px. No equivale a una certificación. |

## Cobertura comprobada

- Disponibilidad: cierres lunes/domingo, pausa 13–15 martes/miércoles, duración larga que excede cierre, buffer de 15 minutos, intervalos adyacentes y solapamientos, profesionales independientes, bloqueos globales y de profesional, citas pasadas, antelación y horizonte de 30 días.
- Cambios: cancelación libera horario; edición excluye la cita original y revalida el resto; estados terminales no reabren. Reserva, recarga, modificación y cancelación completadas en navegador.
- Fechas: UTC y Europe/Madrid, con pruebas antes/después de los cambios de hora de marzo y octubre de 2026; no se usa el huso horario del ordenador para convertir la selección.
- Persistencia: guardado y recarga, datos corruptos, versiones desconocidas, almacenamiento denegado, cuota de escritura agotada con datos previos legibles, respaldo en memoria y reset con nueva semilla ficticia.
- Mensajes: opt-in/opt-out, confirmación inmediata simulada, pendiente sin confirmación hasta su aprobación, 24 horas, recordatorio omitido cuando falta menos, idempotencia, regeneración al modificar, invalidación al cancelar y procesamiento repetido sin duplicados.
- Agenda: día/semana, filtros de estado, marcar completada, crear/quitar bloqueo y reset con confirmación/cancelación.
- Navegación: menú móvil, Escape y restauración del foco; galería, filtro y lightbox; idioma CA que se conserva al recargar; rutas profundas y resumen persistente.
- Responsive: cuatro rutas, anchos **360, 390, 768, 1024 y 1440 px**, comprobación de ausencia de desbordamiento horizontal en ES y CA. Los días de la agenda semanal tienen desplazamiento horizontal dentro de su contenedor.
- Red: el recorrido completo de reserva/modificación/simulación/cancelación verificó **cero peticiones fuera del servidor local**. El código de la aplicación no contiene clientes HTTP ni mecanismos de mensajería real. Los enlaces a Google e Instagram solo se abren si el visitante los pulsa.
- Privacidad: sin analítica ni mapas incrustados, teléfono real sin enlace de llamada, teléfono de prueba obligatorio, aviso demo persistente, sin sitemap, robots/meta/header de noindex.
- Assets: se inspeccionaron los siete originales. La entrega inicial distribuía solo monogramas provisionales autorizados, composiciones SVG originales y el inventario. El 20/12/2026 se añade la foto de Daniel aportada y autorizada expresamente por el usuario para «El salón». Las capturas y los demás recortes de referencia permanecen fuera del bundle. Se distribuyen licencias de fuentes y dependencias de interfaz en `public/licenses`.

## Revisión visual

Se revisaron las capturas generadas, corrigiendo la captura prematura de rutas diferidas y cargando las imágenes antes de capturar. La dirección editorial actual usa serif local, grandes titulares, marfil/oliva/carbón y un motivo vectorial original de mechones fluidos, inspirado en la referencia aportada por el usuario. Es un fondo casi transparente, no una pieza geométrica protagonista. Las fotografías se mantienen en «El salón» y la galería. Se corrigió el contraste del idioma inactivo tras detectar axe una relación 4,42:1.

- [Inicio escritorio](screenshots/home-desktop.png)
- [Inicio móvil](screenshots/home-mobile.png)
- [Agenda escritorio](screenshots/agenda-desktop.png)
- [Reservas móvil](screenshots/booking-mobile.png)

Las capturas son de datos ficticios relativos a la fecha de ejecución. El informe de Playwright se regenera en `playwright-report/` y las trazas de fallos en `test-results/`; ambos están excluidos de Git.

## Rendimiento y límites de la verificación

Bundle de entrada aproximado: **347 kB JS / 110 kB gzip**, CSS de fuentes y aplicación **45 kB / 10 kB gzip**; reserva y agenda en chunks diferidos de unos 11 y 13 kB. El hero utiliza un SVG original integrado, sin descargar una fotografía. Las fotografías de Daniel y de la galería son los WebP/PNG aportados, con dimensiones y carga diferida. Los SVG de cintas se han retirado del bundle. No hay imágenes ni fuentes remotas. Animaciones con transform/opacity, sin scroll hijacking, y preferencia de movimiento reducido. Las fotografías PNG originales conservan su peso; queda pendiente su optimización adicional antes de producción.

No se ejecutó Lighthouse ni se midieron Core Web Vitals de campo. Sus objetivos del brief siguen pendientes de medición en una preview privada autorizada. No se han probado dispositivos físicos, Safari/WebKit, Firefox, lector de pantalla, zoom manual al 200% ni red móvil real. Los controles de foco del diálogo son nativos del navegador; la prueba automática valida Escape y retorno de foco, pero no sustituye una revisión con tecnologías de apoyo.

El servidor de desarrollo de Vite encontró una restricción de lectura de directorios superiores del sandbox Windows durante el preempaquetado de dependencias. Se utilizó el cargador `runner` y **build + preview** para la prueba funcional. No se requirió desactivar TLS ni ampliar permisos. La primera pasada E2E detectó la pérdida del idioma tras recargar, ya corregida con sessionStorage; la pasada completa final es correcta.

## Límites deliberados y pendientes

La reserva funciona solo en este navegador. No hay autenticación, backend transaccional, concurrencia multiusuario, procesos de segundo plano, pagos ni mensajes reales. No se ofrecen garantías de reserva comercial. Los alias y teléfonos son ficticios; no se recoge email. El cambio del reloj de mensajes no cambia el reloj de disponibilidad y no revierte mensajes procesados.

Antes de producción: validar los datos, horario, festivos, equipo, catálogo y tarifas con el titular; conseguir fotos autorizadas y logo original; completar textos legales y política de cancelación; implementar backend, control de acceso, auditoría y proveedor oficial de WhatsApp con secretos en servidor. Retirar la agenda demo del bundle de producción. Confirmar dominio, acceso privado, metadatos/SEO y pruebas en dispositivos/navegadores objetivo. La lista completa aparece en PROYECTO.md §11 y README.

**Estado de entrega:** workflow de GitHub Pages añadido y push a `main` realizado. Build, lint y pruebas del workflow pasan; el despliegue no pudo activar Pages porque el token de Actions no tiene permiso para crear el sitio. El titular debe seleccionar **Settings → Pages → Build and deployment → Source: GitHub Actions**. La demo pública no tendrá funciones reales de reserva, mensajería ni pagos.

## Actualización de galería · 20/12/2026

Sustitución posterior solicitada: `trabajo3.png` (852×1846) reemplaza a `trabajo3.webp` en miniatura y visor; se elimina la copia pública WebP anterior y se conserva el original en assets. Build y lint correctos y prueba de navegador responsive/capturas superada tras la sustitución.

Ampliación posterior: se añade `trabajo5.png` (1111×1416) al filtro Color y al visor, con título y alternativa en ES/CA. Galería de seis fotografías. Build y lint correctos; **2 pruebas de navegador superadas** para la ampliación (filtros/visor/idioma y responsive/capturas). El visor verifica también la nueva foto entre `trabajo2.webp` y el retorno a `trabajo1.webp` en Color.

Se incorporan por petición expresa las cinco fotografías aportadas `trabajo1.webp`, `trabajo2.webp`, `trabajo3.webp`, `trabajo4.png` y `salon1.webp`. Sustituyen las ilustraciones de la galería. Textos y alternativas ES/CA actualizados; colores originales conservados; visor sin recorte y navegación circular limitada al filtro activo. Las demás referencias privadas permanecen fuera del bundle.

Validación de esta actualización: build y lint correctos; **3 pruebas de navegador superadas** (menú/idioma/filtros/visor, responsive y capturas, y auditoría automática de accesibilidad). La prueba del visor comprueba las rutas de las fotografías y que el siguiente elemento vuelve al inicio de la selección de Color; el filtro Salón muestra su única foto. Capturas de inicio regeneradas.

## Portada y simplificación visual · 20/12/2026

Se eliminan los adornos con asteriscos y estrellas, incluidos los iconos Sparkles. Portada, Filosofía y Reservas usan un motivo SVG original de mechones fluidos inspirado en la referencia visual aportada por el usuario, con dorado apagado al 7% en oscuro y 5% en claro tras revisión visual para que actúe como marca de agua. Se retiran los arcos y las esferas. La referencia de stock no se incorpora al bundle ni se transforma; las curvas se crean como código vectorial original. Se mantienen las fotografías de Daniel y de la galería. El componente HairArt aísla los identificadores de gradientes de cada instancia, dispone de descripción ES/CA y no bloquea la interacción del contenido.

Cada apertura o recarga de la ruta raíz elimina el fragmento anterior y empieza arriba, en la portada. Las anclas se mantienen al navegar dentro de la web; los enlaces directos de reservas y gestión siguen funcionando. Se corrige también el retorno a portada desde el logo cuando ya se está en la raíz y se desactiva la restauración automática de scroll.

Verificación de navegación: apertura con `#galeria`, recarga tras navegar a Galería, retorno desde el footer y ausencia de asteriscos/estrellas en el texto. La regresión visual comprueba que portada, Filosofía y Reservas llevan SVG sin fotografías, y que las fotos de Daniel y de la galería siguen presentes. Capturas de escritorio y móvil regeneradas para la composición actual. La batería de pruebas incluye accesibilidad automática y los recorridos completos de reservas.

Validación de la composición gráfica final: **build y lint correctos, 6 pruebas de navegador superadas**, incluidas accesibilidad automática y responsive en ES/CA. Capturas de escritorio y móvil revisadas visualmente; no se han añadido fotografías a los espacios decorativos.

Ajuste final a la referencia de cabello aportada por el usuario: motivo original en HairArt.tsx, opacidad reducida al 7% en oscuro y 5% en claro, tratado como fondo sin bloque propio en móvil. Build y lint correctos tras el ajuste y prueba responsive/capturas nuevamente superada. El inicio en portada, las fotos de Daniel y la galería se mantienen.
