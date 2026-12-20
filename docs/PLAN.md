# Plan y decisiones

Brief aprobado: PROYECTO.md, solicitud explícita de implementación completa. Se aplica Desarrollo Maestro sin añadir una puerta de aprobación para decisiones ya autorizadas. Modo BUILD → REVIEW; RELEASE excluido.

## Dirección visual
Editorial orgánica: marfil, carbón, oliva, serif expresiva y sans local. Referencia visual aportada por el usuario: mechones de cabello fluidos como motivo de fondo muy sutil y casi transparente. Dirección actual: SVG original en HairArt.tsx, dorado apagado al 7% en oscuro y 5% en claro, sin arcos, esferas ni asteriscos/estrellas. La referencia sirve de inspiración de movimiento y no se copia al bundle; el monograma aportado no se modifica. Los servicios conservan números y líneas finas. Se mantienen las fotografías autorizadas de Daniel y de la galería. Navegación transparente, sólida al scroll, menú modal nativo en móvil. Movimiento CSS discreto y reducido por preferencia.

## Cola y trazabilidad
- FR-01 / dossier §§3–4: landing y ES/CA → Home, diccionarios → E2E responsive/idiomas.
- FR-02 / §6: disponibilidad Madrid y wizard → domain, booking → tests horarios, solapamiento, DST y E2E reserva.
- FR-03 / §§5–6: persistencia versionada y errores → repository → tests almacenamiento.
- FR-04 / §7: confirmación/recordatorios mock → notifications → tests idempotencia, opt-out, cancelación.
- FR-05 / §8: agenda, estados, bloqueos y reloj → agenda → E2E gestión.
- NFR-01 / §§9–10: accesibilidad, build, lint, privacidad → QA y docs/QA.md.
- NFR-02 / §5: Cloudflare Pages estático → redirects, headers, README; sin publicación.

## Supuestos
Inicio: cada carga o recarga de la ruta raíz elimina el fragmento anterior y empieza en la portada; la navegación interna por anclas continúa disponible. Se conserva el acceso directo a reservas y sus resúmenes para no romper los enlaces de gestión. El logo vuelve arriba también cuando ya se está en la ruta raíz. Se desactiva la restauración automática de scroll del navegador.

Sustitución autorizada: `assets/trabajo3.png` (852×1846) reemplaza a `trabajo3.webp` en la galería y el visor. Se conserva el original WebP en assets y se retira la copia pública obsoleta. Se mantienen categoría, título y alternativa porque ambas imágenes muestran el mismo recogido.

Ampliación de galería: se incorpora `trabajo5.png` (1111×1416), inspeccionada y autorizada expresamente por el usuario, con título y alternativa ES/CA en Color. La galería contiene ahora cinco trabajos y una foto del salón.

Actualización de galería 20/12/2026: el usuario autoriza expresamente usar trabajo1.webp (765×1020), trabajo2.webp (765×1020), trabajo3.webp (470×1020), trabajo4.png (1086×1448) y salon1.webp (765×1020). Se inspeccionan y copian sin alterar a public/images. Galería de cinco fotos con filtros Color/Estilo/Salón, textos descriptivos ES/CA y lightbox que recorre la selección filtrada. Se retira el filtro Corte porque las fotos aportadas no documentan cortes de forma inequívoca. Las demás referencias siguen privadas.

Equipo A/B, duraciones y citas ficticias. Horario provisional del brief. Buffer debe caber dentro del turno. Horizonte desde fecha de Madrid inclusivo hoy y exclusivo +30 días. Opt-in habilita confirmación, cancelación y recordatorio; opt-out no crea envíos. Reloj simulado solo afecta al procesamiento de mensajes; reservas se validan con reloj real. El reset vuelve a sembrar datos de demostración. Demo está forzada incluso si se cambia VITE_DEMO_MODE; producción exige otra implementación.

## Inventario de assets (todos inspeccionados visualmente)
|Archivo|Uso / observación|
|---|---|
|referencia-instagram.jpg|Captura 709×1536: identidad, monograma, color y referencias; privada.|
|logo-original-recorte.png|Avatar 156×156, fondo negro; referencia privada.|
|logo-negro-provisional.png|Monograma 105×89 transparente oscuro; autorizado solo para propuesta privada.|
|logo-blanco-provisional.png|Versión blanca 105×89 transparente; autorizado solo para propuesta privada.|
|referencia-publicacion.jpg|Recorte retrato/anuncio, 233×310; no usar como retrato comercial ni inferir historia.|
|referencia-peinado.jpg|Recorte 233×310 de trabajo; referencia privada, no galería pública.|
|referencia-color.jpg|Recorte 233×310 de color; referencia privada, no galería pública.|

Inicialmente solo se copiaron los dos monogramas al directorio público. Los gráficos abstractos SVG son originales creados para la demo y se identifican como ilustraciones. No se vectoriza ni rediseña el logo.

Actualización 20/12/2026: el usuario aporta `assets/foto daniel.png` (1130×1392) y solicita expresamente utilizarla en «El salón». Se copia sin alterar a `public/images/daniel-alcaraz.png`, sustituyendo la ilustración de esa sección. La solicitud autoriza esta excepción para la demo privada; las demás referencias siguen fuera del bundle. Se retiran las etiquetas de ilustración sobre el retrato y se conserva la composición editorial con encuadre que prioriza el rostro.
