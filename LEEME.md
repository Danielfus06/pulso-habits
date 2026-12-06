# Pulso 1.6

**Tu tiempo. Tu vida. Tu decisión.**

App de hábitos para Android, con una versión de prueba para Windows. Diseño claro, blanco y azul vivo, sin cuentas ni anuncios.

## Novedades de esta versión

- **Necesito una pausa:** botón en la cabecera. Elige tu objetivo, recuerda tu motivo y escribe qué harás en lugar del impulso. Espera 60 segundos y confirma tu siguiente paso. Puedes cerrar y retomar la pausa.
- **Progreso → Mi semana:** hábitos, días activos, enfoque y uso social de los últimos 7 días. La comparación social necesita registros completos de ambos periodos.
- **Progreso → Tiempo recuperado:** elige una actividad y confirma minutos ya realizados de enfoque. No se suman dos veces y puedes deshacer una entrada. Pulsa Actualizar minutos si tienes una sesión en curso.
- **Mis hábitos → Mis retos:** crea un reto de 7, 14 o 30 días, marca hoy y conserva lo logrado aunque falles otro día.
- Menos actualizaciones de pantalla y consultas repetidas al volver a Android. No se ha cuantificado ahorro de batería en un teléfono físico.


- **Nueva interfaz:** inicio con los hábitos antes de los resúmenes de uso, letras y controles más legibles, ventanas de edición adaptadas al móvil y modo oscuro automático según el sistema.
- **276 frases locales:** tres tonos y grupos para cada tipo de objetivo. Cada grupo rota sin repetir hasta agotarse y recuerda las frases vistas. Las celebraciones mantienen tu objetivo y motivo; la pausa nativa Android también cambia de frase entre aperturas.
- **Actualización Android:** instala `release/Pulso-Android-1.6.0-release.apk` encima de la versión anterior, sin desinstalar. Conserva una copia desde Ajustes antes de actualizar. La firma de distribución es la misma y no se añaden permisos.
- **Prueba Windows:** `release/Pulso-Prueba-Windows-1.6.0.exe`. El ejecutable sigue sin firma comercial; si tu Windows no lo abre, utiliza `Probar-Windows.cmd` para probar la interfaz en el navegador.

- **Gráfico circular:** en Hoy puedes ver qué parte del total de pantalla corresponde a apps sociales. En Android activa Ajustes → Permisos de Android → Tiempo de uso. Se consulta el propio dispositivo; si usas el emulador, son sus horas, no las de tu teléfono físico.
- **Tiempo en enfoque:** suma lo que va transcurriendo de todas las sesiones del día. Una sesión de 25 minutos terminada a los 10 suma 10. Si cruza medianoche, cada día recibe su parte. Cerrar Pulso conserva la sesión hasta su final previsto. Es tiempo dedicado a las sesiones, no una garantía de tiempo de redes evitado.
- **Prueba Windows accesible:** si Windows bloquea el EXE, abre `Probar-Windows.cmd` o el acceso «Pulso - Windows» del escritorio preparado en este equipo. Usa el navegador y permite probar el panel y las funciones locales con Node.js ya instalado. El uso del móvil se introduce manualmente; para bloqueo real y medición automática usa «Pulso - Android».

- **Dos caminos:** en Mis hábitos → Nuevo hábito, elige Crear un hábito o Dejar un mal hábito o adicción. Escribe el objetivo concreto de hoy, el tipo, tu motivo y la hora. La opción Otro hábito o adicción admite cualquier objetivo propio.
- **Celebra cada día:** al marcar un hábito o rutina aparece un símbolo animado, tu racha y una frase relacionada con el objetivo y tu motivo. Desmarcar no muestra la celebración y cerrar conserva el logro.
- **Frases para tu logro:** el tono se elige en Ajustes. Sin IA se combinan frases locales aleatorias con tu objetivo y motivo. Con una clave conectada, completar el día genera automáticamente una frase mediante IA; si falla, se conserva la frase local y se indica. La animación respeta la opción del sistema de reducir movimiento.

- **Tiempo personalizado:** junto a 25, 50 y 90 minutos, puedes elegir horas y minutos, desde 1 minuto hasta 24 horas. Pulso recuerda tu elección; el tiempo de una sesión activa no se cambia por accidente.
- **Elegir aplicaciones:** abre el selector de Enfoque, busca por nombre, marca las apps y guarda. Cancelar conserva la selección anterior.
- **Apps del dispositivo:** Android muestra las aplicaciones que pueden abrirse en tu perfil y utiliza la selección para el bloqueo real. Windows consulta las apps del menú Inicio para probar el selector y la pausa; la prueba no bloquea ni abre esos programas. Los tres ejemplos web originales siguen disponibles.
- **Conserva tus datos:** la actualización usa el mismo almacenamiento que la versión anterior. En Android instala el APK como actualización, sin desinstalar Pulso. En Windows cierra la versión anterior y abre el nuevo .exe.

## Empieza aquí

### Windows

**Si el EXE está bloqueado:** utiliza `Probar-Windows.cmd`. El EXE sigue sin una firma comercial de confianza; no es necesario desactivar la seguridad de Windows para usar esta vista previa. Los datos de la vista web se guardan aparte de Electron; puedes trasladar hábitos mediante las copias de exportación/importación. La conexión de IA y el catálogo de programas del PC requieren la versión nativa.

Abre **`release/Pulso-Prueba-Windows-1.3.0.exe`**. Es portátil: no necesita instalar Node, Android Studio ni ninguna otra herramienta.

Puedes crear hábitos y rutinas, registrar el uso del móvil, guardar frases y probar la pausa de un minuto. En **Enfoque → Probar**, el botón de entrar permanece bloqueado durante 60 segundos. Al finalizar, puedes abrir la web de la app en tu navegador.

Esta versión no mide tu teléfono ni bloquea programas de Windows. El tiempo de uso se introduce manualmente desde la pantalla de inicio. Es un ejecutable de prueba sin certificado comercial de firma.

### Android en una ventana del PC

Haz doble clic en **`Probar-Android.cmd`**, en la carpeta del proyecto. Se abre un teléfono virtual con la versión móvil de Pulso. Espera al primer arranque; los siguientes reutilizan sus datos.

Puedes usar el ratón como si fuera tu dedo. Prueba hábitos, rutinas, celebraciones y enfoque. Para probar el bloqueo real, ve a **Ajustes → Permisos de Android** en Pulso, activa Tiempo de uso y Pausa sobre otras apps, y selecciona apps en Enfoque. Todo se limita al teléfono virtual.

Cierra la ventana de Android cuando termines. Al abrir el acceso otra vez se conservan los hábitos. El teléfono está en `.local/android-demo/`: no borres esa carpeta si quieres conservar sus datos. No necesitas conectar tu móvil ni iniciar sesión en Google.

El acceso requiere Android Studio, Android Emulator, Platform Tools, una imagen Android x86_64 y el APK en `release/`. Si falta algo, muestra un mensaje con lo que necesitas preparar.

### Android

1. La compilación de distribución es **`release/Pulso-Android-1.4.1-release.apk`** (Android 8 o posterior). En el Samsung S24 se ha comunicado un bloqueo de Play Protect con 1.3: **la nueva firma no garantiza eliminarlo**. Consulta [la guía de distribución y revisión](docs/ANDROID-DISTRIBUCION.md) antes de instalar. No desinstales una versión anterior sin exportar tus datos.
2. En Pulso, abre **Ajustes → Permisos de Android**. Si Android lo deniega por «ajustes restringidos», pulsa **Android no me deja concederlo → Abrir información de Pulso**. En el menú ⋮ busca **Permitir ajustes restringidos**, confirma en Android y vuelve a conceder el permiso. La opción depende de la versión del sistema.
3. Activa **Tiempo de uso** para ver estadísticas de Instagram, TikTok y YouTube, junto con las nuevas apps que selecciones.
4. Activa **Pausa sobre otras apps** y permite **Mostrar sobre otras aplicaciones**. No requiere Accesibilidad.
5. En **Enfoque → Elegir aplicaciones**, busca y marca las apps que quieres proteger. Pulso, los ajustes, los lanzadores, los teclados y las apps de llamadas quedan fuera de la selección para mantener el acceso al teléfono.

6. Inicia una sesión en **Enfoque**. Solo mientras dure se vigilan las aplicaciones; puedes terminarla desde Pulso. La notificación de enfoque lleva a la app.

Pulso explica cada permiso. Sin una sesión activa no bloquea apps. No consulta eventos de uso con la pantalla apagada o bloqueada; no necesita desactivar las protecciones del teléfono.

## Qué incluye

- **Hoy:** uso social del día, gráfico circular frente al total del móvil, tiempo acumulado de enfoque, límite diario, racha, hábitos completados y evolución semanal.
- **Mis hábitos:** crear, editar, eliminar y marcar compromisos; hábitos de tabaco, alcohol, pantalla o cualquier otro objetivo. Motivo personal y rachas por días naturales.
- **Mis rutinas:** mañana, tarde y noche, con horarios y marcas diarias. Los horarios organizan la lista; esta versión no envía recordatorios.
- **Enfoque:** sesiones de 25, 50 o 90 minutos o una duración personalizada; selector de apps instaladas con búsqueda; protección por aplicación; registro de los impulsos que has decidido frenar.
- **Mi progreso:** récord de racha, actividad de ocho semanas y frases favoritas.
- **Ajustes:** nombre, límite de uso, tono amable/directo/duro, conexión de IA y exportación/importación de copias.

Las rachas de hábitos se basan en tus marcas diarias; no se inventan días cumplidos. El registro de pantalla en Android procede del sistema y puede variar ligeramente según cómo el fabricante contabilice las actividades.

## Cómo funciona la pausa en Android

Al abrir una app seleccionada, Pulso muestra una pantalla encima con una frase y dos opciones:

- **Cerrar y volver a lo mío:** vuelve al inicio del teléfono y registra el impulso frenado.
- **Quiero entrar:** comienza una espera de **60 segundos**. El botón sigue desactivado hasta que termine. Después permite entrar durante **5 minutos**. Si continúas en la app al vencer ese acceso, vuelve a aparecer la pausa.

La protección general permanece activa hasta desactivarla. Una sesión de enfoque activa la protección durante su duración y la desactiva al terminar. El contador nativo usa el reloj transcurrido del dispositivo, por lo que cambiar la hora del teléfono no acorta la espera.

Esto es una barrera voluntaria para interrumpir el automatismo: puedes desactivar el servicio o desinstalar Pulso. No es un control parental ni un bloqueo contra manipulaciones. Solo bloquea las apps seleccionadas y disponibles en el perfil actual. No bloquea sitios web por separado, otros perfiles ni apps ocultas que Android no permita descubrir. Algunos fabricantes pueden detener servicios en segundo plano; comprueba la protección en tu móvil.

## Frases con inteligencia artificial

En **Ajustes → Palabras que van contigo**, introduce tu propia clave de OpenAI y el modelo disponible en tu cuenta. La opción inicial es `gpt-4.1-mini` y puedes cambiarla. La API requiere conexión, una clave válida y saldo/cuota disponibles; su facturación es independiente.

En la tarjeta de frase de **Hoy**, pulsa el botón de otra frase, elige un hábito y selecciona **Generar con IA**. Al pedir una frase o completar un objetivo diario, se envían el objetivo, su motivo, la racha, el tipo de cambio y el tono elegido. En las celebraciones se indica además que el objetivo ya está cumplido. No se envían los registros de uso, la copia de datos ni el nombre del usuario. Se solicita `store: false` a la API.

Sin clave, Pulso ofrece frases incluidas, identificadas como **Inspiración Pulso · Sin IA**. No presenta esas frases como generación real. La pantalla nativa de bloqueo utiliza frases locales para funcionar sin conexión.

La clave se cifra mediante el almacén de claves de Android o el cifrado del sistema de Windows. No aparece en las copias de seguridad. Desconectar IA elimina la clave de este dispositivo.

## Datos y copias

Los registros se guardan localmente. No hay sincronización automática entre Windows y Android. Para trasladarlos utiliza **Exportar copia** y **Importar copia**. La importación pide confirmar antes de sustituir los datos actuales. Desinstalar la app puede eliminar los datos; exporta una copia si quieres conservarlos.

## Desarrollo

La interfaz compartida está en `web/`, el ejecutable usa Electron en `desktop/` y la app Android nativa está en `android/`. El proyecto Android no depende de bibliotecas externas de interfaz.

```text
npm install
npm start
npm test
npm run build:windows
npm run build:android
```

Para Android: Android Studio, SDK 36 y Java 17 o superior. Puedes abrir la carpeta `android/` en Android Studio. El repositorio incluye Gradle Wrapper 8.13; no necesitas una instalación previa de Gradle. El script respeta `ANDROID_HOME` o `ANDROID_SDK_ROOT` y `JAVA_HOME`, y utiliza las ubicaciones habituales de Android Studio si no están definidas. El APK generado está firmado para pruebas, no publicado en Google Play.

Pruebas adicionales:

```text
node tests/ui.cjs
node tests/focus.cjs
node tests/habits.cjs
node tests/insights.cjs
node tests/desktop.cjs
node tests/android.cjs
```

La prueba Android requiere el emulador temporal `emulator-5560`, con YouTube instalado. No la ejecutes contra un teléfono personal: reinicia los datos de Pulso en ese emulador y configura sus permisos para la prueba.

La integración de IA incluye pruebas de respuesta y errores con respuestas simuladas. No se ha realizado una petición de pago con una clave real.

## Referencias de implementación

- [Servicio de accesibilidad de Android](https://developer.android.com/reference/android/accessibilityservice/AccessibilityService).
- [Estadísticas de uso de Android](https://developer.android.com/reference/android/app/usage/UsageStatsManager).
- [API Responses de OpenAI](https://developers.openai.com/api/reference/resources/responses/methods/create).

- [Visibilidad de aplicaciones en Android](https://developer.android.com/training/package-visibility/declaring).
- [Detección de apps de Inicio en Windows](https://learn.microsoft.com/en-us/powershell/module/startlayout/get-startapps).
