# SIP — Padrón Institucional FGDLL

Integración de la rama sip-padron-institucional (PR #2) en el Portal existente. Ruta /lider/padron, acceso prioritario en /lider. Conserva ChatGPT, perfiles y dominio.

## Operación
- Formularios de grupos y centros, responsables, campos administrativos internos y borradores persistentes por usuario.
- Toda alta, actualización o verificación requiere una solicitud y aprobación explícita. Folio e historial; comparación de versiones impide sobrescribir cambios concurrentes.
- Bandeja administrativa y notificaciones internas al recibir solicitudes. No se envía correo externo.
- Tablero de cumplimiento por zona y exportaciones Excel, CSV y JSON limitadas al ámbito del perfil.
- La base maestra se carga en almacenamiento privado cuando un administrador abre «Conciliación privada». Sus 130 identificadores originales, conflictos y procedencia se conservan. No está incluida en el repositorio ni en recursos públicos.
- Comparación inicial: 88 coincidencias sugeridas, una ambigua y 41 sin correspondencia. Vincular o excluir exige decisión y motivo del administrador. Preparar una actualización no modifica el directorio: requiere envío y aprobación independiente.
- Los identificadores D1 existentes se conservan; las migraciones son aditivas. El directorio público y las demás funciones se mantienen.

## Validación
Compilación del Worker completada. Pruebas automatizadas con base SQLite aislada y datos sintéticos: autenticación, roles y ámbito, borradores, versiones concurrentes, aprobación, altas, historial, conciliación idempotente, CSRF, exportaciones y notificaciones. Incluye pruebas contra el Worker compilado y regresión de la portada. Sin escrituras de prueba en producción.
La portada se revisó en navegador y el acceso anónimo redirige a ChatGPT. La interacción táctil con una sesión institucional real queda para validación operativa; no se simula acceso real en producción.
El chequeo TypeScript completo conserva errores anteriores ajenos al SIP (marca-videos, center-store y reconocimiento); no se detectaron errores nuevos en SIP.

## Administración y reversión
Revisar el contenido, los conflictos y la autorización de cada contacto antes de aprobar. Las fichas privadas sólo se exportan dentro del ámbito permitido. No publicar el Excel fuente ni secretos en GitHub.
La versión anterior de Sites es v86. Ante una incidencia, restaurar esa versión sin borrar tablas ni historial SIP.
