# Android 1.6: pausa sin Accesibilidad y permisos restringidos

La versión 1.4 elimina el servicio de Accesibilidad del manifiesto. Usa PACKAGE_USAGE_STATS para consultar cambios recientes de app y SYSTEM_ALERT_WINDOW para mostrar una pausa. Un servicio foreground de tipo specialUse, declarado para sesiones voluntarias de enfoque, mantiene una notificación con acceso a Pulso. INTERNET se conserva para la IA opcional. No solicita SMS, contactos ni escucha de notificaciones.

## Samsung: «Controlada por ajustes restringidos»

El propietario confirma que 1.4 ya se instala en su Samsung S24. La captura del 5 de diciembre muestra un bloqueo distinto: Android impide conceder acceso a datos de uso por los ajustes restringidos.

La versión 1.4.1 añade «Android no me deja concederlo» a la explicación del permiso. Su botón «Abrir información de Pulso» abre exclusivamente la ficha de esta app; no cambia la protección ni concede permisos.

Si confías en tu instalación, la [guía oficial de Google](https://support.google.com/android/answer/12623953?hl=es) indica:

1. Ajustes → Aplicaciones → Pulso.
2. Menú ⋮ → Permitir ajustes restringidos; sigue la confirmación del teléfono.
3. Vuelve al permiso de Tiempo de uso y activa Conceder permiso.
4. En Pulso configura también Mostrar sobre otras apps y vuelve a iniciar Enfoque.

Estos pasos también sirven con 1.4: no es imprescindible actualizar para intentarlos. La opción depende del dispositivo y sus políticas; si no aparece, se necesita conocer Android/One UI y comprobar la ficha de Pulso. No desinstales ni borres datos para resolverlo. No se ha comprobado la autorización final en el S24 físico.

1.6 incorpora apoyo ante impulsos, resumen semanal, tiempo dedicado y retos sin nuevos permisos. También corrige el recuento después de un arranque frío y reduce las consultas repetidas al volver a Pulso; no se ha cuantificado el consumo en un teléfono físico.

## Uso

Instala `release/Pulso-Android-1.6.0-release.apk` como actualización sin desinstalar. En Ajustes concede Tiempo de uso y Mostrar sobre otras apps. Selecciona las apps en Enfoque y empieza una sesión. La pausa de 60 segundos solo funciona durante sesiones activas. Al terminar o retirar permisos, el servicio se detiene. Si Android mata el proceso, no se reinicia automáticamente: abre Pulso y comprueba la sesión. No es un control parental ni un bloqueo imposible de eludir.

1.5 renueva la presentación y la colección de frases; conserva estos permisos y la espera. La pausa nativa dispone de 16 frases por tono y recorre cada grupo antes de repetir. La selección se guarda en el teléfono y no necesita red ni trabajo continuo adicional.

## Consumo y límites

- Un solo trabajo de lectura a la vez, fuera del hilo de interfaz; consultas incrementales, limitadas a los últimos cinco segundos.
- Ciclo de 750 ms con pantalla encendida y desbloqueada. No se recorre el historial diario para detectar apps.
- Con pantalla apagada o bloqueada no consulta uso y retira la superposición. Comprueba el estado cada dos segundos mientras la CPU está despierta; no usa wakelocks ni alarmas para despertarla.
- Configuración en memoria, catálogo actualizado al cambiar configuración, sin tráfico de red para detectar apps.
- No se garantiza latencia cero: normalmente uno o dos ciclos más los retrasos del sistema. Algunas apps pueden ocultar superposiciones; Samsung puede limitar servicios. No hay medición física de temperatura o batería en S24.

## Instalación y distribución

La firma es la misma que en 1.3.1 y 1.3.2. Se han conservado los APK previos. Una versión antigua de depuración tiene otra firma: exporta tus datos antes de plantear reinstalar. No borres datos para intentar resolver Play Protect.

`npm run build:android` genera el APK debug para el emulador. `powershell -ExecutionPolicy Bypass -File scripts/build-android-release.ps1` genera APK y AAB firmados. Para una primera compilación local se requiere `-InitializeSigning`. Conserva privadamente `.local/signing/`, nunca la subas a GitHub.

El usuario confirmó el bloqueo de Play Protect de 1.3.1. El usuario confirma que 1.4 se instala en el S24; sigue pendiente que conceda los permisos restringidos. Eliminar Accesibilidad reduce los permisos usados, no constituye una aprobación de Google. No se ha enviado la [solicitud preparada para 1.3.1](PLAY-PROTECT-REVISION.txt), por decisión del propietario.

Referencias: [UsageStatsManager](https://developer.android.com/reference/android/app/usage/UsageStatsManager), [ventanas superpuestas](https://developer.android.com/reference/android/view/WindowManager.LayoutParams#TYPE_APPLICATION_OVERLAY), [servicios foreground](https://developer.android.com/develop/background-work/services/fgs/service-types), [Play Protect](https://developers.google.com/android/play-protect/warning-dev-guidance).
