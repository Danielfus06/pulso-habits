# Pulso 1.6 · 6 de diciembre de 2026

- `npm test`: 23 pruebas aprobadas. Nuevas comprobaciones de migración, restauración, retos sin reinicios, fechas fuera de plazo, asignación de enfoque sin duplicados, medianoche y semanas con datos incompletos.
- `tests/journey.cjs`: aprobada. Pausa voluntaria de 60 segundos, sin desbloqueo a los 59; persistencia tras recarga; motivo del hábito y alternativa personal; retos persistentes; confirmación/deshacer de minutos; registro social incompleto explícito; 320/390/768/1280 px en claro y oscuro; texto ampliado y regreso tras ocultar la página. Revisión final: nombres largos de retos y secciones de Progreso a 320 px con texto al 200 %, sin desbordamientos.
- Temporizadores medidos con reloj de prueba: 0 refrescos en 10 segundos en reposo, 10 durante 10 segundos de cuenta activa, ninguno durante 60 segundos oculta. Al volver, el contador usa el tiempo transcurrido. No son mediciones de consumo de batería ni latencia en un teléfono físico.
- `tests/ui.cjs`, `tests/focus.cjs`, `tests/habits.cjs`, `tests/insights.cjs`, `tests/design.cjs` y `tests/iphone.cjs`: aprobadas. Diseño: 50 combinaciones de tamaño/tema/vista y texto al 200%. Web instalable: caché y pausa sin red. La primera ejecución web no pudo acceder al servidor local; pasó tras iniciarlo y habilitar el acceso local de pruebas.
- `UsageTimelineTest.java`, compilado y ejecutado con el Java de Android Studio: aprobado, incluidos el arranque después de SCREEN_INTERACTIVE y el reinicio con pantalla bloqueada. DEVICE_STARTUP ya no usa el tratamiento de DEVICE_SHUTDOWN.
- **`tests/android.cjs`: prueba completa aprobada en emulator-5560.** Verificó la pausa nativa durante un minuto real, cierre sin reaparición, rotación de frase, selección de apps, registro de uso social de YouTube después de desactivar su bloqueo, suspensión de consultas con pantalla apagada, reanudación al despertar y parada al terminar. También comprobó que la nueva pausa de ayuda y los retos persisten en el almacenamiento Android. Sin FATAL EXCEPTION. El fallo de uso social de la validación 1.5 ya no se reproduce en esta prueba tras arranque frío.
- APK debug, APK release y AAB 1.6.0/código 10 compilados. Release firmado con el mismo certificado SHA-256 `ce2b418d3a2c5df89dd68f72f02c237659f37788e38b2b45723456f5b80629fa`. APK SHA-256 `10677db576d20f21f8eb7db4e042c867804f4ddca0993c6aab3981a97717e2eb`. Los 17 archivos web del APK y del paquete Windows coinciden con el código final.
- Actualización final del APK debug en el emulador: conserva los retos guardados y carga el ajuste final de texto/pestañas. Se detuvo Pulso al terminar. Las dos nuevas capturas públicas están revisadas y usan datos ficticios.
- EXE 1.6.0 generado. `tests/desktop.cjs` sigue fallando con `Process failed to launch!`; no se afirma que abra en este PC. Se conserva la alternativa web/Probar-Windows.cmd.
- Sin mediciones en Samsung S24 o iPhone físicos. Sin nuevos permisos ni cambios de frecuencia del servicio de protección nativo. No se envían APK a servicios externos de análisis. Datos de nuevas funciones locales, incluidos en la copia JSON; no se guarda un registro de desencadenantes.

# Pulso 1.5 · 6 de diciembre de 2026

- 276 textos locales únicos: 16 por categoría y tono (5 categorías × 3 tonos), más 12 cierres de celebración por tono. Rotación sin reemplazo, continuidad al recargar, protección contra repetición entre ciclos y reserva en memoria si no se puede guardar. Android comparte la colección JSON y mantiene su propio historial.
- `npm test`: 19 pruebas aprobadas. `tests/ui.cjs`, `tests/focus.cjs`, `tests/habits.cjs`, `tests/insights.cjs` y `tests/iphone.cjs`: aprobadas. Esta última comprueba registro manual, recarga, pausa completa y apertura sin red.
- `tests/design.cjs`: 50 combinaciones de pantalla/tamaño/tema sin desbordamiento; texto raíz al 200%, formularios, celebración y frase estable durante el contador. Sonda DOM en cuatro vistas y dos temas: sin controles sin nombre, objetivos menores de 24 px, desbordamiento o fallos de contraste detectados. No equivale a una auditoría de lector de pantalla.
- Android: APK debug, APK release y AAB compilados. Release 1.5.0/código 9, con el mismo certificado de distribución. SHA-256 del APK final: `81ca69891193e65341a95307496ddb2d9000932b9fc89f493a1ccb95a2a69333`. Los 15 recursos web de los paquetes Android y Windows coinciden con el código revisado.
- La prueba nativa de `emulator-5560` verificó persistencia, celebración, selección real de aplicaciones, duración personalizada, cierre que no reaparece, una frase distinta al reabrir, espera real de 60 segundos, acceso al terminar y bloqueo/desbloqueo de otra app. Se ajustó la conexión de Playwright a WebView, se concedieron notificaciones a la app YouTube de prueba para evitar su diálogo inicial y se prolongó temporalmente el apagado automático de pantalla; se restaura al terminar.
- Comprobación adicional del APK final en ese mismo emulador: tema claro y oscuro reconocidos por WebView, pausa nativa en ambos temas y escala de fuente Android 2.0. El contenido largo se desplaza y el botón Cerrar sigue alcanzable. Consultas de uso estables durante pantalla apagada y reanudadas al despertar en las tres variantes. Se restauraron tema y escala y se detuvo la app de prueba.
- **La prueba Android completa NO está aprobada:** se detuvo al comprobar el tiempo social de YouTube. El emulador tenía eventos y uso en sus estadísticas del sistema, pero `UsageReader` devolvía cero minutos sociales. El cálculo de uso (`UsageReader`/`UsageTimeline`) no se modifica en este rediseño. Queda pendiente investigar el recuento tras el arranque frío y comprobarlo en el Samsung; no se atribuye el problema al diseño ni se oculta la aserción fallida.
- Windows: empaquetado 1.5.0 generado, recursos comprobados. `tests/desktop.cjs` falló con `Process failed to launch!`; no se ha validado la apertura del EXE ni resuelto la confianza de Windows. La interfaz compartida sí está probada en Chrome y sigue disponible mediante `Probar-Windows.cmd` y la web.
- Sin pruebas en Samsung S24 o iPhone físicos; sin perfilado de consumo, temperatura o rendimiento en hardware. No se modifican los permisos ni se envía el APK a VirusTotal/Google. No se hacen peticiones de pago de IA.
- Revisión visual y decisiones: [.unslop-anything/visits/2026-12-06-1223-pulso-redesign.md](.unslop-anything/visits/2026-12-06-1223-pulso-redesign.md). Capturas públicas revisadas, con datos ficticios.

# Android 1.4.1 · 5 de diciembre de 2026

- APK y AAB release compilados, además del APK debug. APK 1.4.1/código 8 con firma verificada, mismo certificado que 1.4. `npm test`: 15 pruebas aprobadas. SHA-256 del APK release: `ca7063b3ad7d75834d900fcbdf5ef9946b04d482417474469028f5e8a367e6f7`.
- El usuario confirma instalación de 1.4 en Samsung S24. Sus capturas muestran denegación del acceso a datos de uso por «ajustes restringidos», no un bloqueo de descarga.
- Ayuda con los pasos oficiales, cancelación, acceso a información de Pulso y vuelta al permiso original. El puente nativo admite únicamente los destinos de uso, superposición e información de esta aplicación.
- `tests/insights.cjs` verifica con puente Android simulado que no se inicia Enfoque sin permiso, no se abre ningún ajuste sin pulsar el botón, la ayuda abre app-info y la vuelta conserva el destino usage. UI y Enfoque aprobados.
- No se automatiza la autorización ni se desactiva Play Protect. No se ha comprobado que Samsung muestre o acepte «Permitir ajustes restringidos» en el teléfono físico. La ayuda no equivale a retirar la restricción.
- No se repite la prueba completa del servicio de bloqueo, cuyo funcionamiento no cambia en esta revisión; sigue vigente la limitación de validación nativa final anotada para 1.4.

# Web para iPhone · 4 de diciembre de 2026

- Pruebas en Chrome con tamaño móvil: suma de categorías, corrección de totales, límite de 24 horas, persistencia al recargar, enlace directo al formulario, gráfico social/resto, espera no disponible antes de 60 segundos y recuperación del contador tras recarga.
- Service worker: primera carga, control de la página y reapertura sin red aprobadas; sin desbordamiento horizontal a 390 px.
- Regresiones: `npm test` (15), `tests/ui.cjs`, `tests/focus.cjs`, `tests/insights.cjs` aprobadas.
- No se ha probado Safari/iPhone físico ni ejecutado las automatizaciones personales. La guía requiere configurarlas en el teléfono; su funcionamiento puede variar con iOS. El widget de Atajos es un acceso al registro, no una pantalla de estadísticas nativa.
- La pausa es voluntaria, usa el reloj del dispositivo y no impide salir. Las frases son locales. No se conectan claves ni se suben registros personales a GitHub.

# Validación de Android 1.4

Estado de entrega, 2 de diciembre de 2026:

- Android utiliza eventos de uso y una ventana superpuesta; el manifiesto compilado no declara servicio de Accesibilidad. El servicio foreground solo opera durante sesiones activas. No usa wakelocks, alarmas ni red para detectar apps.
- Compilaciones debug, APK release y AAB release correctas. Firma del APK verificada, conservando el certificado de 1.3.1/1.3.2. Versión 1.4, código 7.
- `npm test` (15 pruebas), `tests/ui.cjs`, `tests/focus.cjs` y `tests/insights.cjs` aprobadas durante la implementación. Los archivos web del APK coinciden con el código de entrega.
- La primera implementación sin Accesibilidad superó la prueba nativa de cierre, reapertura, minuto real, apps seleccionadas y estadísticas. Después se añadieron configuración en memoria, contadores y pruebas de suspensión de consultas. **No se recuperó un resultado final de esa última ejecución** y la repetición quedó interrumpida por la indisponibilidad del emulador temporal. Por tanto, la validación nativa completa del APK final queda pendiente.
- El código evita consultar uso cuando la pantalla está apagada o bloqueada y detiene el servicio al finalizar. La prueba añadida verifica contador inmóvil, reanudación y parada, pero su resultado final no está confirmado. No se afirma una reducción medida de batería ni ausencia de calentamiento o retraso.
- APK SHA-256: `022416d5bde469acbb50a12055761d2aef470d8ed78280e4f97401dffc3163ef`.
- Pendientes en Samsung S24: aceptación de Play Protect, funcionamiento con las restricciones de Samsung y medición física de temperatura, batería y latencia. No se ha enviado ninguna solicitud externa.

# Validación histórica de Android 1.3.2

Comprobaciones del 1 de diciembre de 2026:

- Prueba nativa `node tests/android.cjs` aprobada sobre 1.3.2 en `emulator-5560`: cierre estable tras esperar eventos tardíos, nueva apertura protegida, espera real de 60 segundos, acceso posterior, selección y deselección de otra app, persistencia y estadísticas; sin fallos de Android detectados. La misma prueba fallaba con 1.3.1 antes de la corrección.
- APK firmado: instalación de 1.3.1, actualización con `install -r` a 1.3.2 y apertura correctas en el emulador temporal; versión 1.3.2/código 6, sin bandera de depuración. No demuestra aceptación de Play Protect en una instalación desde WhatsApp.
- El propietario ha indicado no enviar la revisión por ahora. No se ha compartido ningún APK con VirusTotal ni enviado ninguna solicitud a Google.
- Causa reproducida en 1.3.1: YouTube emite un evento de `android.widget.FrameLayout` después de que el launcher haya pasado a primer plano. La protección temporal de un segundo no lo evita.
- Corrección: solo las clases de actividades declaradas se usan para cambiar la app en primer plano; se ignoran ventanas de widgets y eventos anteriores al último aceptado o al cierre voluntario. No se amplían los permisos ni se lee contenido de pantalla.
- `npm test`: 15 pruebas aprobadas. Compilaciones debug, APK release y AAB release correctas. Firma del APK verificada y mismo certificado que 1.3.1.
- APK release SHA-256: `09fab379c3732ab6f7b1186953385e9721a41b1ac92583a87693fd267ef549a3`.
- Play Protect: el propietario confirma que el APK 1.3.1 también queda bloqueado en Samsung S24. La apelación está preparada en `docs/PLAY-PROTECT-REVISION.txt`, no enviada. No se afirma que 1.3.2 supere ese bloqueo; son problemas distintos.
- Límites: la detección depende de los eventos de actividades expuestos por cada app y Android. No se ha comprobado el cierre en un S24 físico ni todas las aplicaciones instalables.

# Validación histórica de Android 1.3.1

Comprobaciones del 1 de diciembre de 2026:

- `npm test`: 15 pruebas aprobadas. `tests/ui.cjs`, `tests/focus.cjs` y `tests/insights.cjs` aprobadas, incluida la regresión del consentimiento antes de abrir Accesibilidad desde Enfoque (aceptar y cancelar).
- Compilaciones `assembleDebug`, `assembleRelease` y `bundleRelease` correctas. APK de distribución verificado con `apksigner` (firma v2, RSA 3072, CN=Pulso Habits); AAB verificado con `jarsigner`. El certificado es autofirmado, como es habitual para claves de firma Android; no constituye una certificación de Google.
- APK de distribución instalado y abierto en el emulador temporal `emulator-5560`, versión 1.3.1/código 5. Sin bandera DEBUGGABLE; `run-as` denegado por ser un paquete no depurable. Los archivos web empaquetados coinciden con el código actual.
- **Prueba nativa completa NO aprobada:** `tests/android.cjs` falló dos veces en el cierre de la pausa de YouTube. El sistema volvió a Inicio, pero la superposición reapareció. Las comprobaciones posteriores de la espera de 60 segundos no se alcanzaron en esta ejecución. Es una incidencia pendiente del servicio existente, distinta del bloqueo de instalación; no se ha modificado ese servicio en esta actualización.
- APK de distribución SHA-256: `53bc6ca2ea5e60aa662d02614b47734a6a7f775af0bfe82f4512d966dce4177f`.
- Certificado SHA-256: `ce2b418d3a2c5df89dd68f72f02c237659f37788e38b2b45723456f5b80629fa`.
- **Pendiente:** instalación en Samsung S24 físico y aceptación de Play Protect. Una instalación por ADB en emulador no reproduce ni demuestra la aceptación de una instalación desde WhatsApp. No se ha enviado ninguna apelación ni publicado en Google Play.
- No se ha reconstruido ni validado un nuevo ejecutable Windows. Los resultados históricos siguientes corresponden a sus fechas y no sustituyen estas comprobaciones.

# Validación histórica de Pulso 1.3

Comprobaciones del 16 de noviembre de 2026:

- **Uso de pantalla Android:** eventos de pantalla y bloqueo para el total, y aplicación en primer plano para el uso social. Probados en Java los cambios de app, eventos tardíos de pausa, apagado, bloqueo, cruce de medianoche y apagado del dispositivo.
- **Datos reales del emulador:** total de pantalla positivo, uso social dentro del total y YouTube presente en la categoría social incluso después de desmarcar su protección. Verificado el gráfico dentro del WebView nativo.
- **Enfoque:** tiempo transcurrido acumulado, cancelación anticipada, sesiones consecutivas, protección contra doble inicio, límite al final previsto, persistencia al recargar, división por día local y ausencia de doble conteo de registros solapados. Las sesiones previas a 1.3 no se reconstruyen.
- **Interfaz:** gráfico circular, total desconocido sin porcentaje inventado, validación de registro manual y cambio de permiso Android; escritorio y móvil sin desbordamiento. Las pruebas existentes de interfaz, hábitos y enfoque también pasan.
- **Pruebas ejecutadas:** `npm test` (15 pruebas), `node tests/ui.cjs`, `node tests/focus.cjs`, `node tests/habits.cjs`, `node tests/insights.cjs`, compilación/ejecución de `tests/UsageTimelineTest.java` y `node tests/android.cjs`.
- **Android empaquetado:** APK 1.3 compilado y probado exclusivamente en `emulator-5560`; se conserva la pausa nativa con espera real de 60 segundos, la selección de apps y el acceso libre al desmarcarlas. La primera instalación excedió el límite de 30 segundos de la prueba, aunque terminó correctamente; se amplió solo el tiempo de instalación y la ejecución posterior completa pasó.
- **Windows:** `Probar-Windows.cmd` abre la vista local en el navegador; comprobada la carga del panel y la creación de un hábito. EXE 1.3 generado. El EXE 1.2 se verificó como `NotSigned`; 1.3 tampoco incorpora firma comercial y no se presenta como solución al bloqueo de Device Guard. No se modificaron protecciones de Windows.
- **Capturas:** panel público con datos de prueba introducidos manualmente y tiempos simulados de sesión. Las capturas del emulador se mantienen en `test-results/`.

Los totales dependen de los eventos que Android permita consultar. No se han probado teléfonos físicos ni todas las marcas. La categoría social es por aplicación, no por contenido o URL. El tiempo de enfoque mide sesiones, no un ahorro de scroll demostrable. La vista del navegador registra manualmente el uso del móvil y no ofrece integración de IA ni catálogo nativo del PC.

Para ejecutar la prueba Java en Windows con Android Studio, compila `UsageTimeline.java` y `tests/UsageTimelineTest.java` con el `javac` de su JBR y ejecuta `app.pulso.habits.UsageTimelineTest` desde la carpeta de salida. No utiliza datos de ningún dispositivo.

---

# Validación de Pulso 1.2

Comprobaciones realizadas el 15 de noviembre de 2026.

## Resultado

- **Creación de hábitos:** pantalla con las dos intenciones, categorías separadas y objetivo libre para dejar un mal hábito o adicción. Comprobadas creación, edición, persistencia y compatibilidad con hábitos de versiones anteriores.
- **Celebración diaria:** símbolo animado, racha y frase contextual con motivo personal al completar hábitos y rutinas; desmarcar y recargar no recrean la celebración. Comprobados teclado, movimiento reducido y presentación móvil.
- **IA de celebración:** solicitud diferenciada para un objetivo ya cumplido, respuesta personalizada, alternativa local ante error y descarte de respuestas tardías si se cierra o cambia el diálogo. Pruebas con respuestas simuladas; no se ha utilizado una clave de pago.
- **Android 1.2 empaquetado:** objetivo personalizado y celebración comprobados dentro del WebView nativo del emulador.
- **Windows 1.2 empaquetado:** ejecutable generado. Su arranque de prueba está bloqueado por la política Device Guard de este equipo; no se afirma que haya superado la prueba del ejecutable. La interfaz compartida sí supera las pruebas con Chrome.

- **Duración personalizada:** validación de 1 minuto a 24 horas, formato con horas, persistencia de una sesión de 2 h 17 min, alternancia con los tres tiempos predeterminados y finalización al vencer. No se puede cambiar la duración de una sesión en curso.
- **Selector de aplicaciones:** búsqueda por nombre y sin depender de acentos, selección múltiple, cancelación sin aplicar cambios, persistencia al recargar, búsqueda sin resultados y adaptación móvil.
- **Catálogo real de Windows (comprobado en 1.1):** consulta de las aplicaciones de Inicio desde el ejecutable empaquetado; elección, guardado y prueba de la pausa con una aplicación del catálogo. Sigue siendo una simulación del bloqueo.
- **Catálogo real de Android:** detección de más de tres apps, exclusión de Pulso, Ajustes y el lanzador; elección de Reloj, bloqueo nativo de Reloj y acceso libre tras desmarcarla. La espera real de 60 segundos con YouTube se mantiene operativa.

- **Windows (comprobado en 1.1):** ejecutable generado y abierto mediante la versión empaquetada. Arranque correcto, interfaz cargada, almacenamiento cifrado de una clave de prueba y rechazo del acceso anticipado o cancelado.
- **Android:** APK compilado, instalado y ejecutado en un emulador Android 16. Servicio de accesibilidad y permiso de uso activados exclusivamente en ese emulador temporal.
- **Bloqueo nativo:** apertura de YouTube interceptada; botón de cerrar devuelve al inicio sin recrear la pausa; botón de entrar desactivado durante la espera; comprobación a mitad del minuto; acceso permitido al completar 60 segundos reales. Decisiones de salir y entrar guardadas. Sin fallos de ejecución de Android en la prueba.
- **Interfaz:** revisión de escritorio y móvil de 390 × 844; cinco pantallas sin desbordamiento horizontal. Verificación visual de la app Android y de su pantalla nativa de pausa.
- **Funciones:** creación y guardado de hábitos y rutinas, marcas diarias conservadas tras recargar, registro de uso, frases locales identificadas sin IA, favoritas, preferencias y finalización de sesión de enfoque.
- **Lógica:** doce pruebas automáticas superadas para rachas, cambio de año y horario de verano, espera de 60 segundos, datos iniciales vacíos, restauración de datos y respuestas/errores de IA.

## Límites de la comprobación

- El bloqueo se ha probado directamente con YouTube y Reloj en un emulador. Instagram y TikTok comparten el mismo mecanismo con sus identificadores de paquete; no se han instalado ni probado directamente esas dos aplicaciones.
- No se ha probado en un teléfono físico ni en las capas de personalización de todos los fabricantes.
- La petición de IA se ha probado con respuestas simuladas, sin utilizar una clave real ni realizar peticiones de pago.
- El periodo de acceso posterior está configurado en cinco minutos. La prueba verifica su concesión, pero no espera otros cinco minutos para comprobar su caducidad.
- Son compilaciones de prueba, sin publicación en tiendas. El ejecutable de Windows no lleva firma comercial.

Las capturas de verificación están en `test-results/`. Los datos que aparecen en las capturas proceden de pruebas y no se incluyen en los archivos entregados.

## Entorno Android para el PC · 16 de noviembre de 2026

- Creado y arrancado `Pulso_Demo` en una ventana visible mediante Android Emulator, con una imagen Android 36.1 x86_64 ya instalada.
- Comprobado `Probar-Android.cmd`: arranque en frío, espera del inicio de Android, instalación del APK 1.2 y apertura de la app móvil. Si el teléfono está abierto, lo reutiliza.
- Comprobados cierre y reapertura del emulador y actualización con `install -r`: hábitos, rutinas, nombre, tono, duración y selección de apps conservados. La comparación se realizó sobre los datos, independientemente del orden y formato del archivo interno de preferencias de Android.
- El acceso comprueba el nombre del emulador antes de instalar y utiliza exclusivamente `emulator-5562`. No se ha ejecutado la prueba destructiva `tests/android.cjs` sobre este dispositivo persistente.
- No se han activado automáticamente los permisos de accesibilidad o uso: el usuario los configura dentro del teléfono virtual cuando quiera probar el bloqueo. No se ha modificado la protección del teléfono personal.
- El dispositivo, registros y datos permanecen en `.local/android-demo/`, excluidos de Git. No se requieren cambios en el código ni nuevos paquetes de la app.
