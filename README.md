<p align="center">
  <img src="web/icon.svg" alt="Icono de Pulso" width="76" />
</p>

<h1 align="center">Pulso</h1>
<p align="center"><strong>Tu tiempo. Tu vida. Tu decisión.</strong></p>
<p align="center">Hábitos, rutinas y enfoque para Android, con una versión de prueba para Windows.</p>

Pulso es un proyecto personal que ayuda a convertir los objetivos diarios en acciones pequeñas y a reducir el uso automático de aplicaciones. Combina seguimiento de hábitos, sesiones de enfoque y una pausa de 60 segundos antes de entrar en las apps que el usuario quiere limitar.

La versión actual es **1.2**. La interfaz es compartida entre plataformas; el bloqueo y la medición automática del uso se integran de forma nativa en Android.

## Un vistazo a la app

### Panel principal

Hábitos del día, rachas, tiempo de pantalla y frases para volver al objetivo.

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
| Progreso | Consultar actividad de ocho semanas, rachas, estadísticas y decisiones de salir. |
| Frases motivadoras | Elegir un tono amable, directo o duro; guardar favoritas y conectar la generación con IA. |
| Copias de seguridad | Exportar e importar hábitos y registros, sin incluir la clave de IA. |

## Android y Windows

| | Android | Windows |
| --- | --- | --- |
| Hábitos, rutinas y datos locales | Sí | Sí |
| Sesiones y duración personalizada | Sí | Sí |
| Aplicaciones disponibles | Apps con acceso de apertura en el perfil actual | Apps del menú Inicio del PC |
| Bloqueo sobre otras aplicaciones | Nativo, con permiso de accesibilidad | Simulación dentro de Pulso |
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

Requiere Android Studio con Android Emulator, Platform Tools y una imagen Android x86_64 instalada. El APK debe estar en `release/Pulso-Android-1.2.apk`; se genera con `npm run build:android`. La primera apertura puede tardar unos minutos y el teléfono virtual ocupa varios GB.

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

## Inteligencia artificial y datos

La app funciona sin clave de IA gracias a una colección de frases locales, identificadas como **«Sin IA»**. Para generar frases nuevas, el usuario conecta su propia clave en Ajustes. La API puede tener un coste.

Con la IA conectada, se genera una frase automáticamente al completar un objetivo diario, además de las solicitudes manuales. Se envían el objetivo, su motivo, la racha, el tipo de cambio y el tono; la petición de celebración indica que el objetivo ya se ha cumplido. Sin clave o si falla la generación, la celebración usa una frase local personalizada y lo indica. Los datos de uso y las copias de seguridad permanecen en el dispositivo. La clave no forma parte del código ni de las copias exportadas.

## Pruebas y estado del proyecto

```bash
npm test
```

Las doce pruebas de lógica cubren rachas, fechas, validación del tiempo personalizado, persistencia, migración de datos y tratamiento de respuestas y errores de IA.

Con Chrome instalado y las dependencias preparadas:

```bash
node tests/ui.cjs
node tests/focus.cjs
node tests/habits.cjs
```

Android 1.2 se ha comprobado en un emulador, incluyendo los nuevos hábitos, la celebración, la espera real del minuto y el bloqueo de YouTube y Reloj. El ejecutable Windows 1.2 está generado, pero Device Guard impide verificar su arranque en el equipo de desarrollo; la prueba empaquetada de Windows superada corresponde a 1.1. El detalle está en [VALIDACION.md](VALIDACION.md).

**Límites actuales:** el bloqueo es voluntario, no un control parental; Windows simula la pausa; no hay sincronización entre dispositivos ni recordatorios; el comportamiento de servicios en segundo plano puede variar por fabricante. La integración de IA se ha probado con respuestas simuladas, sin realizar peticiones de pago con una clave real. Los APK son de prueba y la app no está publicada en tiendas.

## Próximos pasos

- Seguir refinando el diseño y la experiencia de uso.
- Ampliar las comprobaciones en teléfonos físicos y fabricantes distintos.
- Mejorar las rutinas y la información de progreso a partir de pruebas de uso.

## Licencia

Código publicado como proyecto de portfolio. Por ahora no se concede una licencia de código abierto; el proyecto mantiene la declaración `UNLICENSED`.
