<p align="center">
  <img src="web/icon.svg" alt="Icono de Pulso" width="76" />
</p>

<h1 align="center">Pulso</h1>
<p align="center"><strong>Tu tiempo. Tu vida. Tu decisión.</strong></p>
<p align="center">Hábitos, rutinas y enfoque para Android, con una versión de prueba para Windows.</p>

Pulso es un proyecto personal que ayuda a convertir los objetivos diarios en acciones pequeñas y a reducir el uso automático de aplicaciones. Combina seguimiento de hábitos, sesiones de enfoque y una pausa de 60 segundos antes de entrar en las apps que el usuario quiere limitar.

Android dispone de una compilación de distribución **1.4.1**; Windows permanece en **1.3**. La interfaz es compartida entre plataformas; el bloqueo y la medición automática del uso se integran de forma nativa en Android.

## Instalación en Samsung S24 y permisos

Android 1.4 sustituye Accesibilidad por eventos de uso y el permiso «Mostrar sobre otras apps». La pausa funciona **solo durante una sesión de enfoque iniciada por el usuario**. Consulta incrementales cada 750 ms en un hilo de trabajo, sin consultas de uso con pantalla apagada o bloqueada, sin mantener despierta la CPU y sin reinicio automático del servicio. El proceso termina al acabar la sesión o retirar permisos.

La detección no es instantánea: puede tardar aproximadamente uno o dos ciclos de consulta, más los retrasos de Android. El propietario confirma que 1.4 se instala en su S24, pero Android restringe el permiso de datos de uso. 1.4.1 incorpora ayuda y acceso directo a la información de Pulso para seguir el procedimiento de Google. No se ha medido consumo ni temperatura en el teléfono. No se ha enviado ninguna apelación. [Instalación y límites](docs/ANDROID-DISTRIBUCION.md).

## iPhone: web instalable y Atajos

[Abre Pulso web](https://danielfus06.github.io/pulso-habits/) desde Safari y añádela a la pantalla de inicio. [Guía de configuración de iPhone](https://danielfus06.github.io/pulso-habits/iphone.html).

Incluye hábitos, rachas, sesiones, frases locales, registro manual por categorías y una pausa voluntaria de 60 segundos en una página independiente. La tarjeta de registro suma minutos y permite corregir los totales; el gráfico distingue social y resto. El acceso desde el widget de Atajos abre el formulario, **no es un widget nativo con estadísticas en vivo**.

La guía indica cómo crear automatizaciones «al abrir una app» y un atajo de entrada con autorización temporal de cinco minutos para evitar bucles. Deben configurarse en el iPhone; no se han instalado remotamente ni probado en un dispositivo iOS físico. Safari y la web instalada pueden tener almacenamiento separado. No hay lectura automática de Tiempo de uso, bloqueo del sistema ni IA conectada en la web. Exporta copias de tus datos desde Ajustes.

La web utiliza almacenamiento local y caché de recursos para funcionar sin conexión tras la primera carga. GitHub Pages publica solo `web/`; no recibe los hábitos ni las claves privadas. `node tests/iphone.cjs` comprueba registro, pausa y caché con el servidor local de `npm run dev` activo.

## Un vistazo a la app

### Panel principal

Hábitos del día, reparto del tiempo social frente al total del móvil y minutos de enfoque acumulados. La captura usa datos de prueba: 2 horas sociales de 4 horas totales y 35 minutos en sesiones.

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

![Pantalla de enfoque con duración personalizada](docs/screenshots/focus.png)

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
- **Android:** Java, WebView, `AccessibilityService`, `UsageStatsManager` y `PackageManager`.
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

Requiere Android Studio con Android Emulator, Platform Tools y una imagen Android x86_64 instalada. El APK debe estar en `release/Pulso-Android-1.4.1-debug.apk`; se genera con `npm run build:android`. La primera apertura puede tardar unos minutos y el teléfono virtual ocupa varios GB.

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

Con la IA conectada, se genera una frase automáticamente al completar un objetivo diario, además de las solicitudes manuales. Se envían el objetivo, su motivo, la racha, el tipo de cambio y el tono; la petición de celebración indica que el objetivo ya se ha cumplido. Sin clave o si falla la generación, la celebración usa una frase local personalizada y lo indica. Los datos de uso y las copias de seguridad permanecen en el dispositivo. La clave no forma parte del código ni de las copias exportadas.

## Pruebas y estado del proyecto

```bash
npm test
```

Las quince pruebas de lógica cubren rachas, fechas, validación del tiempo personalizado, persistencia, migración de datos y tratamiento de respuestas y errores de IA.

Con Chrome instalado y las dependencias preparadas:

```bash
node tests/ui.cjs
node tests/focus.cjs
node tests/habits.cjs
node tests/insights.cjs
```

Android 1.3 se ha comprobado en un emulador: uso total y social medido, gráfico, hábitos, celebración, pausa de un minuto y bloqueo de YouTube y Reloj. La vista Windows del navegador también se ha abierto y probado. El EXE 1.3 se genera sin firma comercial; no se afirma que resuelva el bloqueo de Windows. La prueba empaquetada de Windows superada corresponde a 1.1. El detalle está en [VALIDACION.md](VALIDACION.md).

**Límites actuales:** el bloqueo es voluntario, no un control parental; Windows simula la pausa; no hay sincronización entre dispositivos ni recordatorios; el comportamiento de servicios en segundo plano puede variar por fabricante. La integración de IA se ha probado con respuestas simuladas, sin realizar peticiones de pago con una clave real. Los APK son de prueba y la app no está publicada en tiendas.

## Próximos pasos

- Seguir refinando el diseño y la experiencia de uso.
- Ampliar las comprobaciones en teléfonos físicos y fabricantes distintos.
- Mejorar las rutinas y la información de progreso a partir de pruebas de uso.

## Licencia

Código publicado como proyecto de portfolio. Por ahora no se concede una licencia de código abierto; el proyecto mantiene la declaración `UNLICENSED`.
