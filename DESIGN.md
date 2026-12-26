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

## Referencias consultadas

- [Gemini Frontend Design](https://github.com/google-gemini/demolab/blob/main/skills/gemini-frontend-design/SKILL.md): priorizar el propósito de la pantalla y respetar los tokens del proyecto.
- [DESIGN.md de Google Stitch](https://github.com/google-labs-code/design.md) y [Stitch Skills](https://github.com/google-labs-code/stitch-skills): mantener una referencia escrita, extraerla del código propio y pedir cambios con criterios concretos, sin instalar Stitch.
- [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) y [Learn Responsive Design](https://web.dev/learn/design/): reutilizar soluciones nativas compatibles y revisar el diseño adaptable.
- [Chrome DevTools: a11y-debugging](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/skills/a11y-debugging/SKILL.md) y [WCAG 2.2](https://www.w3.org/TR/WCAG22/): validar interacción, foco, contraste y tamaño de controles.
- Solo para piezas visuales cuando el proyecto lo pida: [prompts de Nano Banana](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana) (referencia, qué cambiar, qué preservar y formato) y [prompts de Veo 3.1](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1) (encuadre, sujeto, acción, entorno y ritmo). Ni generadores ni APIs se agregan al proyecto.
