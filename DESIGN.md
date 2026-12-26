# DESIGN.md · FGDLL

Guía para el Portal FGDLL, el Portal del Líder y Task OS. Mantener la identidad del proyecto y sus flujos existentes. Esta guía no redefine permisos ni autoriza publicaciones.

## 1. Identidad que se conserva

- Antes de editar, localiza los tokens, componentes y estilos de la **versión vigente** del módulo. Reutilízalos; no importes una paleta, librería, familia tipográfica ni sistema de espaciado solo para una pantalla.
- **Portal institucional:** azul marino, fondos claros y dorado como acento. El dorado no sustituye el contraste ni se usa como único indicador de estado. El escudo original conserva su proporción: no se redibuja, estira ni recorta.
- **Task OS:** espacio de trabajo privado, compacto y tranquilo. Conserva sus estilos propios y los modos claro/oscuro donde existan. Reserva Ringbearer para las piezas de marca que la requieran, no para formularios, tablas ni navegación.
- Sin cristal atmosférico, transparencias o degradados como lenguaje general. Cuando una superficie flotante ya los use, asegúrate de que el contenido se lea y tenga fondo sólido de respaldo. No añadir tarjetas o sombras si una lista y un separador hacen el trabajo.

## 2. Diseño de pantallas y acciones

- Cada pantalla abre con la tarea principal. En **Mi día**, primero lo urgente y el siguiente paso; en **Mensajería**, a quién le toca seguimiento; en **Escucha**, levantar o consultar un reporte; en **Formación**, quién requiere atención y por qué. No ocultes ese contenido debajo de una portada decorativa.
- Mantén visibles las acciones frecuentes en el primer pantallazo móvil; las más usadas deben quedar a no más de dos toques desde la entrada relevante. Reserva una hoja inferior para acciones secundarias si el módulo ya usa ese patrón; conserva el botón Atrás y el retorno al punto de origen.
- Reutiliza los componentes de botones, campos, listas, filtros y avisos. Usa verbos para acciones. Distingue claramente carga, vacío, error, guardado y confirmación; nunca anuncies “Enviado” al abrir WhatsApp ni “Aprobado” al recibir una entrega.
- Prefiere HTML nativo y CSS del proyecto. Usa movimiento breve solo cuando aclare un cambio, con alternativa para `prefers-reduced-motion`. No conviertas un efecto visual ni una API nueva en requisito para completar un flujo.

## 3. Revisión antes de entregar

- **Tamaños base:** 360 × 800, 390 × 844 y 430 × 932; iPad vertical/horizontal y escritorio. Revisar sin desbordamiento horizontal, acciones visibles y navegación usable con el pulgar. Probar Chrome y Safari/WebKit cuando estén disponibles y distinguir emulación de dispositivo real.
- **Accesibilidad:** contraste WCAG AA, incluido foco y controles; 4.5:1 para texto normal, 3:1 para texto grande y para componentes cuando aplique. Objetivo táctil de 44 × 44 píxeles CSS en acciones clave. Probar Tab/Shift+Tab, foco visible, cierre y retorno de foco en diálogos, etiquetas, errores asociados al campo, ampliación y movimiento reducido. DevTools ayuda a detectar fallos, pero no sustituye este recorrido.
- **Integridad:** probar el flujo real afectado con datos ficticios y reutilizar pruebas anteriores. No tocar Reconocimientos, autenticación, permisos, bases de datos o producción salvo autorización específica. Verifica, no des por hecho, cuáles vistas y estados se probaron.
- **Entrega breve:** ruta, cambios, pruebas ejecutadas y pendientes. Un antes/después por vista si el cambio es visual. No repetir auditorías que no cubren el cambio.

## 4. Pedidos cortos para Codex o Muse

```text
Lee DESIGN.md y los estilos de [ruta]. Mejora [problema concreto] para [persona y tarea].
Reutiliza los componentes y tokens existentes. Conserva [flujos y límites].
Aceptación: [qué debe poder hacer], [estado difícil] y [prueba móvil].
No instales dependencias ni publiques. Entrega cambios, pruebas y bloqueos en 5 líneas.
```

Para adoptar una referencia visual externa, anota qué patrón funciona y por qué; tradúcelo a los componentes de FGDLL. No clones la identidad ni subas código, capturas privadas o datos de alumnos a un servicio externo. Las guías de imagen y vídeo son opcionales y no forman parte del frontend ni de MKT/ICC.

## 5. Referencias externas: cada una resuelve un problema

**Task OS y Portal del Líder: Fluent 2 + Atlassian como criterio de trabajo.** De Fluent conservamos la cuadrícula de espaciado y la organización por grupos; de Atlassian, los espacios más estrechos dentro de un grupo y más amplios entre tareas. No instalamos sus componentes ni mezclamos sus paletas. FGDLL define la apariencia final.

| Contexto | Referencia | Qué se toma |
| --- | --- | --- |
| Portal público y uso táctil | [Apple HIG: Layout](https://developer.apple.com/design/human-interface-guidelines/layout) y [Material 3: Layout](https://m3.material.io/foundations/layout/overview) | Prioridad de lectura, áreas seguras y adaptación al ancho disponible. Una columna en móvil cuando dos obligan a comprimir el contenido. |
| Productividad y coordinación | [Fluent 2: Layout](https://fluent2.microsoft.design/layout) y [Atlassian: Spacing](https://atlassian.design/foundations/spacing/) | Alinear bordes de texto y controles; expresar cercanía o separación con valores existentes. |
| Tablas y paneles densos | [Carbon: Spacing](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview) y [Ant Design: Layout](https://ant.design/docs/spec/layout/) | Densidad legible y columnas estables. Ant sirve para comprobar proporciones, no impone una cuadrícula nueva de 24 columnas. |

### Reglas concretas en el proyecto

- **Task OS:** el conjunto vigente de `app/task-os/design-system/tokens.css` manda donde se usa `.tos-ds`. Su escala es **4, 8, 12, 16, 24 y 32 px** a 16 px de raíz. Úsala de menor a mayor para elementos cercanos, controles, secciones y separación principal. Reutiliza `--tos-radius-control`, `--tos-radius-card` y `--tos-touch` en vez de duplicar radios y alturas. En rutas legadas usa la familia local del módulo: no pegues un juego de variables al lado de otro.
- **Alineación:** encabezado, filtros, lista y estados comparten el mismo borde de contenido. Alinea por línea de texto o por caja según el control. Números comparables a la derecha y tabulares cuando aporte claridad. Reserva el acento principal para la acción que resuelve la tarea; agrupa o retrae las secundarias.
- **Jerarquía:** conserva la escala tipográfica existente; no ajustes el tamaño de cada título a ojo. En móvil, muestra prioridad y primera acción antes que métricas secundarias; usa el espacio sobrante antes de aumentar densidad.
- **Cuadrícula y rupturas:** reutiliza las consultas del módulo; no inventes un breakpoint para un modelo de teléfono. Para nueva composición, parte de una columna y amplía cuando los elementos quepan con su ancho útil; para componentes reutilizables, considera el ancho de su contenedor. Los seis tamaños de QA son puntos de prueba, no seis breakpoints. Si una tabla necesita conservar columnas comparables, su desbordamiento se limita a su propio contenedor; la página no debe desplazarse horizontalmente.
- **Unificación gradual:** al tocar un componente, sustituye valores arbitrarios por tokens solo si conservas la intención visual. Si un valor realmente nuevo se repite, define un token en el sistema de esa superficie y explica su uso. No hagas recambios globales en una mejora de una sola ruta.

## 6. Revisión visual con evidencia

Antes de editar, abre la ruta y registra el problema visible si hay vista previa. Después renderiza la misma tarea y comprueba: **bordes alineados, separación entre grupos, acción principal visible y ausencia de desbordamiento**. Inspecciona 360 × 800, 390 × 844, 430 × 932, iPad vertical/horizontal y escritorio cuando corresponda; incluye texto largo y el estado de carga, vacío o error que afecte el flujo. Prueba teclado, foco y los modos de color existentes. Toma una captura móvil y otra de escritorio en el entorno de prueba con datos ficticios para cambios visibles; no guardes ni compartas capturas privadas con datos reales. Si no puedes renderizar, declara la revisión visual pendiente: un build no sustituye mirar la pantalla. Corrige solo los problemas de tu alcance y vuelve a probar.

## Referencias consultadas

- [Gemini Frontend Design](https://github.com/google-gemini/demolab/blob/main/skills/gemini-frontend-design/SKILL.md): priorizar el propósito de la pantalla y respetar los tokens del proyecto.
- [DESIGN.md de Google Stitch](https://github.com/google-labs-code/design.md) y [Stitch Skills](https://github.com/google-labs-code/stitch-skills): mantener una referencia escrita, extraerla del código propio y pedir cambios con criterios concretos, sin instalar Stitch.
- [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) y [Learn Responsive Design](https://web.dev/learn/design/): reutilizar soluciones nativas compatibles y revisar el diseño adaptable.
- [Chrome DevTools: a11y-debugging](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/skills/a11y-debugging/SKILL.md) y [WCAG 2.2](https://www.w3.org/TR/WCAG22/): validar interacción, foco, contraste y tamaño de controles.
- Solo para piezas visuales cuando el proyecto lo pida: [prompts de Nano Banana](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana) (referencia, qué cambiar, qué preservar y formato) y [prompts de Veo 3.1](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1) (encuadre, sujeto, acción, entorno y ritmo). Ni generadores ni APIs se agregan al proyecto.
