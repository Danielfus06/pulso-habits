<p align="center">
  <img src="web/icon.svg" alt="Icono de Pulso" width="76" />
</p>

<h1 align="center">Pulso</h1>
<p align="center"><strong>Tu tiempo. Tu vida. Tu decisión.</strong></p>
<p align="center">Hábitos, rutinas y enfoque para Android, con una versión de prueba para Windows.</p>

Pulso es un proyecto personal que ayuda a convertir los objetivos diarios en acciones pequeñas y a reducir el uso automático de aplicaciones. Combina seguimiento de hábitos, sesiones de enfoque y una pausa de 60 segundos antes de entrar en las apps que el usuario quiere limitar.

Android y Windows disponen de compilaciones **1.6.0**. La interfaz es compartida entre plataformas; el bloqueo y la medición automática del uso se integran de forma nativa en Android.

## Novedades de 1.6

- **Necesito una pausa:** acceso permanente en la cabecera. Elige un hábito, recuerda tu motivo y prepara una alternativa. La pausa voluntaria dura 60 segundos y se conserva al recargar; completarla no marca automáticamente un hábito ni sustituye la pausa de bloqueo de Android.
- **Mi semana**, dentro de Progreso: últimos 7 días frente a los 7 anteriores, hábitos cumplidos, días activos y tiempo de enfoque. El uso social solo se compara cuando ambos periodos tienen datos completos; los días sin registro no se presentan como cero.
- **Tiempo recuperado**, dentro de Progreso: elige un destino y confirma qué hiciste con tus minutos de enfoque de hoy. Solo puedes asignar tiempo ya transcurrido, sin duplicarlo, y deshacer registros. La dedicación es manual, no una medida del uso de móvil evitado. «Actualizar minutos» refresca el saldo si sigue activa una sesión.
- **Mis retos**, dentro de Mis hábitos: compromisos de 7, 14 o 30 días con un motivo propio. Se marca o desmarca hoy; los días fallidos no borran el progreso. Editar conserva duración e historial; eliminar requiere confirmación.
- **Menos trabajo en la interfaz:** un refresco por segundo durante cuentas activas, ninguno con la página oculta y una comprobación por minuto en reposo. Al volver se usa el reloj real. El acceso a estadísticas Android se reutiliza durante 15 segundos y el catálogo durante un minuto; al abrir el selector se actualiza. No se añaden permisos, dependencias ni servicios permanentes.
- Corregido el tratamiento de `DEVICE_STARTUP`: ya no se interpreta como apagado, que podía dejar a cero el uso social tras un arranque frío. La precisión sigue dependiendo de los eventos que entregue Android.

Los nuevos datos se guardan en la copia JSON existente. No hay registro de desencadenantes. El sondeo nativo de protección conserva su frecuencia de 750 ms durante sesiones activas y sigue suspendiendo las consultas con la pantalla apagada. No se ha medido el ahorro energético ni la temperatura en un Samsung físico.

## Diseño y frases incorporados en 1.5

- Interfaz renovada con ayuda de [unslop-anything](https://github.com/erkamyaman/unslop-anything): hábitos más cerca del inicio, cifras legibles, controles táctiles mayores, formularios en paneles inferiores en móvil y tema oscuro según el sistema.
- **276 frases locales**: 240 repartidas entre pantalla, tabaco, alcohol, otros hábitos que dejar y hábitos que construir, con tres tonos; otras 36 acompañan los logros diarios y se combinan con el objetivo y el motivo personal.
- Rotación aleatoria sin repetición hasta agotar cada grupo. Tampoco se repite la última al empezar otro ciclo. El historial se guarda localmente; la pausa nativa Android conserva su propia rotación. Las vistas previas de tono y las frases guardadas son deliberadamente estables.
- Pausa de 60 segundos con una frase fija durante la cuenta atrás; no cambia el funcionamiento de hábitos, rachas, sesiones, permisos ni estadísticas.

La colección funciona sin conexión y se identifica como «Sin IA». No hay nuevas dependencias, fuentes externas ni animaciones decorativas permanentes. Las comprobaciones y los límites de las versiones empaquetadas están en [VALIDACION.md](VALIDACION.md).

## Instalación en Samsung S24 y permisos

Android 1.4 sustituye Accesibilidad por eventos de uso y el permiso «Mostrar sobre otras apps». La pausa funciona **solo durante una sesión de enfoque iniciada por el usuario**. Consulta incrementales cada 750 ms en un hilo de trabajo, sin consultas de uso con pantalla apagada o bloqueada, sin mantener despierta la CPU y sin reinicio automático del servicio. El proceso termina al acabar la sesión o retirar permisos.

La detección no es instantánea: puede tardar aproximadamente uno o dos ciclos de consulta, más los retrasos de Android. El propietario confirma que 1.4 se instala en su S24, pero Android restringe el permiso de datos de uso. 1.4.1 incorpora ayuda y acceso directo a la información de Pulso para seguir el procedimiento de Google. No se ha medido consumo ni temperatura en el teléfono. No se ha enviado ninguna apelación. [Instalación y límites](docs/ANDROID-DISTRIBUCION.md).

## iPhone: web instalable y Atajos

[Abre Pulso web](https://danielfus06.github.io/pulso-habits/) desde Safari y añádela a la pantalla de inicio. [Guía de configuración de iPhone](https://danielfus06.github.io/pulso-habits/iphone.html).

Incluye hábitos, rachas, sesiones, frases locales, registro manual por categorías y una pausa voluntaria de 60 segundos en una página independiente. La tarjeta de registro suma minutos y permite corregir los totales; el gráfico distingue social y resto. El acceso desde el widget de Atajos abre el formulario, **no es un widget nativo con estadísticas en vivo**.

La guía indica cómo crear automatizaciones «al abrir una app» y un atajo de entrada con autorización temporal de cinco minutos para evitar bucles. Deben configurarse en el iPhone; no se han instalado remotamente ni probado en un dispositivo iOS físico. Safari y la web instalada pueden tener almacenamiento separado. No hay lectura automática de Tiempo de uso, bloqueo del sistema ni IA conectada en la web. Exporta copias de tus datos desde Ajustes.

La web utiliza almacenamiento local y caché de recursos para funcionar sin conexión tras la primera carga. GitHub Pages publica solo `web/`; no recibe los hábitos ni las claves privadas. `node tests/iphone.cjs` comprueba registro, pausa y caché con el servidor local de `npm run dev` activo.

## Nuevas herramientas de apoyo

Pausa voluntaria y reto personal en 1.6. Capturas revisadas con datos de demostración, sin registros personales.

<p align="center">
  <img src="docs/screenshots/support.png" alt="Pausa de ayuda con motivo personal, alternativa y contador de 60 segundos" width="290" />
  <img src="docs/screenshots/challenges.png" alt="Reto personal de catorce días que conserva los días cumplidos" width="290" />
</p>

## Un vistazo a la app

### Panel principal

Hábitos del día y tiempo social. La captura usa datos de demostración: 2 horas sociales y una racha de 6 días; no contiene registros personales.

![Panel principal de Pulso](docs/screenshots/dashboard.png)

### Tu cambio, tu objetivo

Al crear un objetivo puedes incorporar un hábito positivo o dejar cualquier mal hábito o adicción. Cada día cumplido tiene una celebración animada, un símbolo relacionado y una frase personal.

<p align="center">
  <img src="docs/screenshots/habit-choices.png" alt="Elección entre crear un hábito o dejar un mal hábito o adicción" width="290" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/celebration.png" alt="Celebración de un objetivo personal cumplido, con frase local sin IA" width="290" />
</p>

### Enfoque a tu medida

Sesiones de 25, 50 o 90 minutos, duración personalizada y selección de aplicaciones.

![Pantalla de enfoque y opciones de duración](docs/screenshots/focus.png)

<img src="docs/screenshots/focus-dark.png" alt="Enfoque en modo oscuro, con datos de demostración" width="290" />

### Selección y pausa consciente

<p align="center">
  <img src="docs/screenshots/app-picker.png" alt="Selector de aplicaciones con buscador" width="290" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/android-pause.png" alt="Pausa nativa de Android con cuenta atrás antes de abrir YouTube" width="290" />
</p>

Las capturas muestran la interfaz en sesiones de prueba. El selector ilustrado utiliza nombres de demostración; las versiones ejecutables consultan las apps disponibles en el dispositivo. La captura de la pausa corresponde al servicio nativo en un emulador Android.

## Qué permite hacer

| Función | Comportamiento |
| --- | --- |
| Hábitos | Elegir entre crear un hábito o dejar uno malo, definir cualquier objetivo diario, indicar un motivo y consultar las rachas. |
| Logros diarios | Animación con símbolo y racha, frases aleatorias adaptadas al objetivo y al tono; respeta la preferencia de reducir movimiento. |
| Rutinas | Organizar acciones para la mañana, la tarde y la noche. |
| Enfoque | Elegir tiempos predeterminados o una sesión de entre 1 minuto y 24 horas. |
| Selector de apps | Buscar aplicaciones instaladas y guardar cuáles se quieren limitar. |
| Pausa de 60 segundos | Salir inmediatamente o esperar el minuto completo antes de decidir entrar. En Android se conceden después 5 minutos de acceso. |
| Pantalla y uso social | Android mide el tiempo de pantalla desbloqueada y el uso de apps sociales, incluidas las no seleccionadas para bloquear. Gráfico circular social/resto del móvil. |
| Tiempo en enfoque | Suma el tiempo transcurrido de las sesiones por día; admite cancelación, cierre de la app y cruce de medianoche. |
| Progreso | Consultar actividad de ocho semanas, rachas, estadísticas y decisiones de salir. |
| Frases motivadoras | Elegir un tono amable, directo o duro; guardar favoritas y conectar la generación con IA. |
| Copias de seguridad | Exportar e importar hábitos y registros, sin incluir la clave de IA. |

## Android y Windows

| | Android | Windows |
| --- | --- | --- |
| Hábitos, rutinas y datos locales | Sí | Sí |
| Sesiones y duración personalizada | Sí | Sí |
| Aplicaciones disponibles | Apps con acceso de apertura en el perfil actual | Apps del menú Inicio del PC |
| Bloqueo sobre otras aplicaciones | Durante sesiones, con tiempo de uso y superposición | Simulación dentro de Pulso |
| Tiempo de uso | Medido mediante los permisos de Android | Registro manual |
| Frases mediante IA | Con clave propia | Con clave propia |

En Android, Pulso detecta la aplicación abierta y muestra la pausa sobre ella. No consulta mensajes ni contraseñas de la pantalla. Pulso, los ajustes, los lanzadores, los teclados y las apps de llamadas quedan fuera de la selección.

## Tecnologías y estructura

- **Interfaz:** HTML, CSS y JavaScript, sin framework de interfaz ni proceso de compilación web.
- **Windows:** Electron, renderer aislado y comunicación con el proceso principal mediante un puente limitado.
- **Android:** Java, WebView, servicio foreground de sesiones, superposición, `UsageStatsManager` y `PackageManager`. No usa servicio de Accesibilidad.
- **IA:** API Responses de OpenAI, con llamadas desde la capa nativa de cada plataforma.
- **Persistencia:** almacenamiento local y copias JSON; clave cifrada mediante Android Keystore o Electron `safeStorage`.
- **Pruebas:** `node:test`, Playwright y comprobaciones sobre un emulador Android.

```text
web/          Interfaz compartida y lógica de hábitos
desktop/      Aplicación Electron, credenciales e integración de IA
android/      Aplicación nativa, permisos, uso y pantalla de pausa
tests/        Pruebas de lógica, interfaz y plataformas
scripts/      Herramientas de desarrollo y empaquetado
docs/         Capturas de presentación
```

La lógica de rachas y temporizadores está separada de la interfaz en [`web/core.js`](web/core.js). El servicio de Android verifica la espera con el tiempo transcurrido del dispositivo; la decisión de permitir el acceso no depende del contador dibujado en la pantalla.

## Ejecutar el proyecto

### Probar en Windows si el EXE está bloqueado

Abre **`Probar-Windows.cmd`**. Inicia la vista previa en el navegador mediante un servidor local (`127.0.0.1:4173`), usando Node.js instalado. Puedes probar hábitos, celebraciones, el gráfico con registros manuales y el contador de enfoque. El navegador guarda sus datos aparte de Electron. La IA con clave, el catálogo del PC y las funciones nativas de Android no están disponibles en esta vista.

El EXE no tiene firma comercial. Cambiar el nombre o volver a compilar no lo convierte en una aplicación de confianza para Windows. La distribución firmada requiere un certificado de un proveedor de confianza y no está completada en este proyecto; consulta la [documentación de Microsoft](https://learn.microsoft.com/en-us/windows/apps/develop/smart-app-control/code-signing-for-smart-app-control). El acceso de prueba no cambia las protecciones de Windows.

### Versión de escritorio

Requisitos: **Node.js 22 o posterior** y npm. El empaquetado de Windows se realiza desde Windows.

```bash
npm ci
npm start
```

Para abrir únicamente la interfaz en un navegador:

```bash
npm run dev
```

La vista previa estará en `http://127.0.0.1:4173`. La detección de apps y las integraciones nativas requieren ejecutar la versión de escritorio o Android.

Para generar el ejecutable portátil:

```bash
npm run build:windows
```

### Probar Android en el PC

En Windows, abre **`Probar-Android.cmd`** con doble clic. Inicia un teléfono Android virtual independiente (`Pulso_Demo`), instala el APK generado y abre Pulso en una ventana. Es la app móvil real, no la simulación de Windows.

Requiere Android Studio con Android Emulator, Platform Tools y una imagen Android x86_64 instalada. El APK debe estar en `release/Pulso-Android-1.6.0-debug.apk`; se genera con `npm run build:android`. La primera apertura puede tardar unos minutos y el teléfono virtual ocupa varios GB.

Los datos del teléfono se guardan en `.local/android-demo/`, fuera de Git. Cerrar y volver a abrir conserva los hábitos. Si ya está abierto, el acceso reutiliza ese teléfono. Solo instala en `emulator-5562` tras comprobar que es `Pulso_Demo`; no utiliza teléfonos físicos ni el emulador temporal de las pruebas.

Para probar el bloqueo, activa los permisos desde **Ajustes → Permisos de Android** dentro de Pulso y elige aplicaciones en **Enfoque**. El bloqueo y las estadísticas corresponden únicamente a las apps del teléfono virtual. No hace falta iniciar sesión en Google para probar los hábitos.

### Android

Requisitos: **JDK 17 o posterior**, Android SDK 36 y sus herramientas. Puedes abrir la carpeta `android/` en Android Studio. El repositorio incluye Gradle Wrapper para usar la versión de Gradle del proyecto.

En Windows, con Android Studio instalado:

```powershell
npm run build:android
```

También puedes compilar directamente con el wrapper, configurando antes `ANDROID_HOME` o un `android/local.properties` local con la ruta del SDK:

```bash
cd android
./gradlew assembleDebug
```

En una consola de Windows utiliza `gradlew.bat assembleDebug`. El APK se genera en `android/app/build/outputs/apk/debug/`.

El repositorio contiene el código fuente; los ejecutables y los archivos de compilación se generan localmente y se excluyen de Git. Consulta [la guía de uso](LEEME.md) para activar los permisos y probar la app.

## Cómo se calculan los tiempos

Android utiliza los eventos de pantalla, bloqueo y aplicación en primer plano del dispositivo con el permiso **Tiempo de uso**. El total excluye la pantalla apagada y bloqueada. Social incluye los identificadores conocidos de Instagram, TikTok, YouTube y otras redes, además de aplicaciones que Android clasifica como sociales. La clasificación es por aplicación: no separa vídeos de mensajes ni el uso social dentro de un navegador. Las cifras pueden diferir de Bienestar Digital según el fabricante y los eventos disponibles.

Las sesiones registran inicio, final previsto y cancelación. Solo suman el tiempo transcurrido, se limitan a su duración y se reparten por días locales. La tarjeta **Tu tiempo en enfoque** no afirma haber ahorrado exactamente ese mismo tiempo de scroll: no se puede saber cuánto habrías usado las redes sin Pulso. Los periodos anteriores a esta actualización no se reconstruyen. En Windows/navegador, los tiempos del teléfono son manuales; si falta el total, no se inventa un porcentaje.

## Inteligencia artificial y datos

La app funciona sin clave de IA gracias a una colección de frases locales, identificadas como **«Sin IA»**. Para generar frases nuevas, el usuario conecta su propia clave en Ajustes. La API puede tener un coste.

La colección editable está en `web/phrases.json`. Tras modificarla, ejecuta `node scripts/phrase-library.cjs` para actualizar `web/phrases.js`, usado por la interfaz y las pruebas. Android lee el mismo JSON en su pausa nativa. `npm test` comprueba que las dos copias coincidan, que las frases sean únicas y que los ciclos sobrevivan a una recarga. El historial de frases no forma parte de las copias de hábitos y se reinicia al borrar datos.

Con la IA conectada, se genera una frase automáticamente al completar un objetivo diario, además de las solicitudes manuales. Se envían el objetivo, su motivo, la racha, el tipo de cambio y el tono; la petición de celebración indica que el objetivo ya se ha cumplido. Sin clave o si falla la generación, la celebración usa una frase local personalizada y lo indica. Los datos de uso y las copias de seguridad permanecen en el dispositivo. La clave no forma parte del código ni de las copias exportadas.

## Pruebas y estado del proyecto

```bash
npm test
```

Las 23 pruebas de lógica cubren rachas, fechas, duración personalizada, persistencia, migración, respuestas y errores de IA, la colección y rotación de frases, retos, resúmenes y asignación del tiempo de enfoque.

Con Chrome instalado y las dependencias preparadas:

```bash
node tests/ui.cjs
node tests/focus.cjs
node tests/habits.cjs
node tests/insights.cjs
node tests/design.cjs
node tests/journey.cjs
```

Las pruebas nativas Android se ejecutan exclusivamente en el emulador temporal `emulator-5560`, nunca en un teléfono personal. La interfaz compartida está comprobada en Chrome. El EXE 1.6 se ha generado sin firma comercial y sus recursos coinciden con el código, pero `tests/desktop.cjs` no logró iniciar el proceso en este equipo: no se afirma que esté validado ni que resuelva el bloqueo de Windows. El detalle está en [VALIDACION.md](VALIDACION.md).

**Límites actuales:** el bloqueo es voluntario, no un control parental; Windows simula la pausa; no hay sincronización entre dispositivos ni recordatorios; el comportamiento de servicios en segundo plano puede variar por fabricante. La integración de IA se ha probado con respuestas simuladas, sin realizar peticiones de pago con una clave real. Los APK son de prueba y la app no está publicada en tiendas.

## Próximos pasos

- Seguir refinando el diseño y la experiencia de uso.
- Ampliar las comprobaciones en teléfonos físicos y fabricantes distintos.
- Mejorar las rutinas y la información de progreso a partir de pruebas de uso.

## Licencia

Código publicado como proyecto de portfolio. Por ahora no se concede una licencia de código abierto; el proyecto mantiene la declaración `UNLICENSED`.
