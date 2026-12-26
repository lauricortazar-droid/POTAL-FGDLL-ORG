---
name: fgdll-frontend
description: Diseña, modifica o revisa interfaces del Portal FGDLL, Portal del Líder y Task OS con sus tokens reales y una comprobación visual móvil. No se usa para tareas de base de datos, contenido editorial ni publicación por sí sola.
---

# Frontend de FGDLL

1. Lee [DESIGN.md](../../../DESIGN.md) antes de editar. Abre la ruta actual e identifica qué debe poder hacer la persona, qué control lo resuelve y qué estilos ya gobiernan esa pantalla.
2. Conserva el sistema del módulo. En Task OS localiza los tokens de `app/task-os/design-system/tokens.css` donde estén aplicados y los componentes que ya usa la ruta. No cambies el sistema global para resolver una sola pantalla. No instales bibliotecas de Apple, Google, Microsoft, IBM, Atlassian ni Ant.
3. Revisa primero **espacio, alineación y jerarquía**: bordes comunes, grupos distinguibles, acción principal a la vista en móvil, controles que no se enciman. En una bandeja prueba la fila más larga y su estado más difícil; en un formulario, error, foco y confirmación.
4. Después del cambio, renderiza la ruta y prueba el recorrido afectado con datos ficticios. Usa los tamaños y la revisión de la sección 6 de DESIGN.md. Para cambios visuales toma evidencia móvil y escritorio si el ambiente lo permite; corrige fallos observados y repite esa prueba. No confundas compile correcto con revisión visual ni un teléfono simulado con hardware real.
5. Entrega en pocas líneas: ruta, resultado visible, pruebas y límites. No toques permisos, emisión de reconocimientos, datos ni publicación fuera del alcance autorizado.
