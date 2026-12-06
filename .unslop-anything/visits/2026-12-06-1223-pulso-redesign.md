# Pulso 1.5 — tratamiento visual

Skill: [unslop-anything](https://github.com/erkamyaman/unslop-anything), instalada desde el commit `28550552d153192d0258c0100be9e25ceb9d9337`. Perfil: aplicación web con código, compartida con Android WebView y Electron. Alcance autorizado: toda la presentación, manteniendo las funciones; ampliación de frases como cambio funcional explícito aparte.

## Dirección

- Producto: diario personal de hábitos y pausas antes de abrir redes.
- Uso: completar un objetivo o empezar una sesión con una mano; consultar datos en PC.
- Carácter: directo, sereno, legible.
- Foco de color: acciones de enfoque en azul y logros en verde, manteniendo la identidad de Pulso.
- Firma: trazo de pulso y un ritmo semanal visible en cada hábito.

## Diagnóstico y cambios

Antes: esfera animada sin información útil, tarjetas anidadas, letra secundaria muy pequeña y objetivos diarios precedidos por muchos bloques de estadísticas. `web/app.js:152`, `web/styles.css:1` (estado anterior). El usuario autorizó rehacer el aspecto, sin esperar una propuesta adicional.

Después: esfera y partículas retiradas del marcado; controles de 48 px, cifras mayores, lista diaria antes de los resúmenes, gráficos vacíos compactos, paneles inferiores en móvil y paleta oscura. Reglas de presentación en `web/design.css`; `web/styles.css` conserva la estructura compartida anterior, sobre la que se aplica esta capa. Navegación, formularios, permisos, temporizadores y cálculos conservan su comportamiento. La pausa Java adopta mayor contraste y botones que pueden crecer con el texto.

La lectura inicial de un usuario nuevo pedía menos decoración; un usuario recurrente necesitaba encontrar antes la lista diaria; un usuario con texto grande necesitaba controles que no recortasen sus etiquetas. Se verificaron esos tres aspectos.

Puntuación orientativa inicial: 14/24 (recorrido 2, veracidad 4, adaptación 2, estados 3, acceso 2, especificidad 1). Resultado web: 19/24 (3, 4, 3, 3, 3, 3). No se interpreta como una auditoría completa de accesibilidad: las pestañas siguen siendo botones internos sin rutas independientes y quedan textos auxiliares de 10–12 px.

## Verificación

- `tests/design.cjs`: 50 combinaciones de cinco pantallas, cinco anchuras (320, 375, 768, 1280, 1920) y dos temas, sin desbordamiento horizontal; texto raíz al 200%; creación de hábitos, celebración y frase estable durante la pausa.
- Detector: 11 archivos, sin archivos ilegibles. Nueve avisos estáticos revisados: varios apuntan a reglas antiguas de `styles.css` sustituidas por la nueva capa (gradientes, escalado al pasar el ratón, transición general y foco); los puntos del gráfico son claves de una leyenda con texto; la sombra de diálogo indica elevación, no decoración luminosa. No se afirma que la hoja heredada haya sido purgada ni que el detector esté a cero.
- Sonda DOM en Inicio, Hábitos, Enfoque y Ajustes, claro y oscuro, a 375 px: sin controles sin nombre, objetivos menores de 24 px, desbordamiento o fallos de contraste detectados. Conserva los límites de una revisión automatizada.
- Pruebas funcionales de interfaz, enfoque, hábitos, estadísticas y web sin conexión aprobadas. Resultados de Android/Windows y límites detallados en `VALIDACION.md`.
- APK final revisado en el emulador 5560: interfaz Android clara/oscura, pausa nativa en ambos temas y texto Android al 200%; el cierre sigue alcanzable mediante desplazamiento. No se debe confundir con el resultado completo de `tests/android.cjs`, que detectó estadísticas sociales a cero y quedó fallido.
- Capturas de presentación revisadas antes de copiarlas a `docs/screenshots/`; únicamente datos de demostración.

Revisión independiente: señaló el exceso de desplazamiento hasta los hábitos y el espacio de gráficos vacíos. Tras adelantar la lista, compactar los vacíos y reducir tarjetas, una segunda mirada confirmó la mejora sin defectos visuales bloqueantes en las capturas revisadas. Inicio sigue siendo largo. La barra fija de las capturas de página completa se dibuja a la altura de la primera ventana; hay espacio inferior para desplazar el contenido en uso real.

## Autocomprobación

1. Identidad: seguimiento semanal, decisiones de salir y tiempo sin scroll vinculan la interfaz a Pulso; conserva componentes comunes a otras apps de hábitos.
2. Diferenciación: un diario accionable sustituye la esfera promocional, con el pulso como detalle de marca.
3. Contenedores: las métricas y secciones pierden cajas; las tarjetas quedan para hábitos, enfoque, frase y registro manual.
4. Color: azul para selección/acción, verde para cumplimiento, naranja para racha; iconos de apps identifican su destino.
5. Estados: rachas y leyendas tienen etiquetas y comprobaciones, no solo color.
6. Tarea: se conservan las cinco pestañas y Nuevo hábito; completar aparece antes en Inicio.
7. Detector: avisos explicados arriba; no se ocultan mediante exclusiones generales.
8. Revisión externa: una revisión, una tanda de correcciones y una confirmación.
9. No comprobado: VoiceOver/TalkBack, Safari/iPhone real, Samsung S24 real, zoom real del navegador (se comprobó texto al 200% y anchuras equivalentes). Rendimiento, consumo y temperatura no perfilados en hardware. No se promete una mejora medida de batería.

No había ficha previa de diseño. Este informe conserva las decisiones para próximas revisiones.
