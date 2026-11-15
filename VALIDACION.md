# Validación de Pulso 1.1

Comprobaciones realizadas el 15 de noviembre de 2026.

## Resultado

- **Duración personalizada:** validación de 1 minuto a 24 horas, formato con horas, persistencia de una sesión de 2 h 17 min, alternancia con los tres tiempos predeterminados y finalización al vencer. No se puede cambiar la duración de una sesión en curso.
- **Selector de aplicaciones:** búsqueda por nombre y sin depender de acentos, selección múltiple, cancelación sin aplicar cambios, persistencia al recargar, búsqueda sin resultados y adaptación móvil.
- **Catálogo real de Windows:** consulta de las aplicaciones de Inicio desde el ejecutable empaquetado; elección, guardado y prueba de la pausa con una aplicación del catálogo. Sigue siendo una simulación del bloqueo.
- **Catálogo real de Android:** detección de más de tres apps, exclusión de Pulso, Ajustes y el lanzador; elección de Reloj, bloqueo nativo de Reloj y acceso libre tras desmarcarla. La espera real de 60 segundos con YouTube se mantiene operativa.

- **Windows:** ejecutable generado y abierto mediante la versión empaquetada. Arranque correcto, interfaz cargada, almacenamiento cifrado de una clave de prueba y rechazo del acceso anticipado o cancelado.
- **Android:** APK compilado, instalado y ejecutado en un emulador Android 16. Servicio de accesibilidad y permiso de uso activados exclusivamente en ese emulador temporal.
- **Bloqueo nativo:** apertura de YouTube interceptada; botón de cerrar devuelve al inicio sin recrear la pausa; botón de entrar desactivado durante la espera; comprobación a mitad del minuto; acceso permitido al completar 60 segundos reales. Decisiones de salir y entrar guardadas. Sin fallos de ejecución de Android en la prueba.
- **Interfaz:** revisión de escritorio y móvil de 390 × 844; cinco pantallas sin desbordamiento horizontal. Verificación visual de la app Android y de su pantalla nativa de pausa.
- **Funciones:** creación y guardado de hábitos y rutinas, marcas diarias conservadas tras recargar, registro de uso, frases locales identificadas sin IA, favoritas, preferencias y finalización de sesión de enfoque.
- **Lógica:** diez pruebas automáticas superadas para rachas, cambio de año y horario de verano, espera de 60 segundos, datos iniciales vacíos, restauración de datos y respuestas/errores de IA.

## Límites de la comprobación

- El bloqueo se ha probado directamente con YouTube y Reloj en un emulador. Instagram y TikTok comparten el mismo mecanismo con sus identificadores de paquete; no se han instalado ni probado directamente esas dos aplicaciones.
- No se ha probado en un teléfono físico ni en las capas de personalización de todos los fabricantes.
- La petición de IA se ha probado con respuestas simuladas, sin utilizar una clave real ni realizar peticiones de pago.
- El periodo de acceso posterior está configurado en cinco minutos. La prueba verifica su concesión, pero no espera otros cinco minutos para comprobar su caducidad.
- Son compilaciones de prueba, sin publicación en tiendas. El ejecutable de Windows no lleva firma comercial.

Las capturas de verificación están en `test-results/`. Los datos que aparecen en las capturas proceden de pruebas y no se incluyen en los archivos entregados.
