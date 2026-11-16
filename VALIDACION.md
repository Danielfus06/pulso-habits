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
