# GitHub y Cloudflare Pages

El usuario autorizó el push y la creación de Cloudflare Pages el 20/12/2026, ampliando el alcance inicial que excluía publicación. Se conserva el modo demo, sin reservas ni mensajes reales.

## GitHub

- Repositorio privado: https://github.com/Rober-prog/daniel-alcaraz
- Rama: `main`.
- Commit inicial verificado en remoto: `5f2944ea9a5a9d3fc17d3ccb5ec1845874bed937`.
- Se excluyen `assets/`, dependencias, cachés, credenciales locales y `dist/`. Las fotografías autorizadas para la web están en `public/images/`.

## Cloudflare Pages

- Proyecto creado: `daniel-alcaraz-demo`.
- Compilación: `npm run build`; directorio: `dist`; Node 22.
- Proyecto de carga directa, independiente del repositorio GitHub. Un push no despliega automáticamente la web.
- Dominio del proyecto: `daniel-alcaraz-demo.pages.dev`. Sin despliegue de producción.
- El usuario confirmó **mantener acceso protegido**.
- Vista previa provisional: https://demo.daniel-alcaraz-demo.pages.dev (rama Pages `demo`). Solo contiene una página genérica de preparación, sin el código, fotografías ni datos del salón.
- Cloudflare devolvió `access.api.error.not_enabled`: Access no está activado en la cuenta. El contenido de la demo no se subirá hasta verificar la protección.
- Paso del titular pendiente: activar Zero Trust Free y, en Pages → daniel-alcaraz-demo → Settings → General, activar `Enable access policy` para los previews. Cloudflare puede exigir completar el alta y datos de facturación incluso en Free; no se ha contratado un plan de pago ni modificado la facturación desde el agente.
- Tras habilitar Access, verificar redirección de solicitudes anónimas al inicio de sesión tanto para el alias como para la URL con hash. Solo entonces subir `dist` a la rama Pages `demo`. La raíz de producción debe seguir sin contenido de la demo.

## Verificación previa

Build y lint correctos; 27 pruebas unitarias y de componentes y 6 pruebas de navegador correctas en esta sesión. Assets privados y archivos de credenciales ausentes del índice Git. GitHub confirmó repositorio privado y commit remoto.

La instalación de Wrangler y sus cachés permanecen fuera del código versionado. Las sesiones de GitHub y Cloudflare se usan mediante sus gestores habituales; no se copian tokens a los archivos del proyecto.
