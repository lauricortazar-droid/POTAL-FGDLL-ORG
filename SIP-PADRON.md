# SIP — Padrón institucional
Ruta propuesta: /lider/padron. Reutiliza el directorio D1 y el sistema de solicitudes existente; no incorpora otro padrón ni datos reales al repositorio público.
 
## Alcance inicial
- Perfiles autorizados: líder, OSG, delegado, Consejo y administrador, con la asignación existente de grupo/zona.
- Edición de los 13 campos ya admitidos por el directorio. Confirmación sin cambios, revisión obligatoria, folio e historial de solicitudes propias.
- La confirmación sin cambios actualiza la fecha de verificación únicamente después de la aprobación existente. Se mantiene control de versión.
- La gestión de centros permanece en /centros/acceso; no se crea una segunda ficha.
- No se recogen domicilios privados, expedientes de salud, contratos, datos financieros ni teléfonos particulares.
 
## Antes de publicar
1. Compilar y probar en un entorno de prueba con bindings D1/R2 de Sites y cuentas de prueba; no utilizar la base de producción para solicitudes ficticias.
2. Comprobar acceso anónimo, miembro sin permiso, líder de otro grupo, delegado de otra zona y admin; probar cambios concurrentes, confirmación sin cambios, aprobación, rechazo y correcciones.
3. Validar la política de publicación de contactos y el aviso de privacidad institucional. Confirmar que solo se exponen los campos públicos autorizados.
4. Conciliar el Excel maestro de 130 registros con los identificadores reales D1: el portal público refleja un subconjunto y no debe reemplazarse automáticamente. Revisar duplicados, correspondencias y faltantes, sin copiar información privada al repositorio.
5. Ampliar los campos privados autorizados y trámites de alta, datos de centros, borradores persistentes y notificaciones mediante tablas privadas y permisos específicos, si se aprueba.
6. Tras revisión y compilación, integrar la rama en main y desplegar desde el proyecto ChatGPT Sites vinculado a fgdll.org. Verificar la ruta y conservar un punto de restauración.
 
No se han ejecutado pruebas de compilación ni despliegue de producción desde esta sesión.
