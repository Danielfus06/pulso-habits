# Android: distribución y bloqueo de Play Protect

## Estado a 1 de diciembre de 2026

Un usuario con Samsung S24 recibió «Aplicación bloqueada para proteger tu dispositivo» al instalar Pulso 1.3 desde WhatsApp. No es un fallo de descarga. El texto coincide con la protección de Google frente a APK instalados desde Internet que declaran permisos sensibles. Pulso declara un servicio de Accesibilidad para interponer la pausa de 60 segundos en las aplicaciones elegidas.

La documentación de [Google sobre este aviso](https://developers.google.com/android/play-protect/warning-dev-guidance#app-blocked) indica revisar permisos, consentimiento y seguridad y, si el bloqueo se considera erróneo, solicitar revisión. Ni cambiar de nombre el APK ni firmarlo garantiza su aceptación. El aviso de la captura corresponde a Google Play Protect, no al Bloqueador automático de Samsung.

## Cambios de Android 1.3.2

La pausa distingue ahora actividades declaradas de las ventanas internas que pueden emitir eventos incluso con su app en segundo plano. Los eventos antiguos se descartan. Se conserva la firma de 1.3.1. El usuario confirma que 1.3.1 también queda bloqueada: la solicitud preparada está en [PLAY-PROTECT-REVISION.txt](PLAY-PROTECT-REVISION.txt), pendiente de autorización, correo y envío.

## Cambios previos de Android 1.3.1

- Compilación `release`, sin depuración de la aplicación ni de WebView, con firma privada estable. El APK 1.3 anterior se generaba con `assembleDebug`.
- Paquete AAB firmado para preparar la distribución a través de Google Play, sujeto a cuenta, declaraciones y revisión de Google. No está publicado en Play.
- Iniciar Enfoque sin Accesibilidad muestra primero la explicación y la opción de cancelar. Antes ese acceso concreto abría directamente los ajustes.
- Conserva el identificador `app.pulso.habits` y las funciones de bloqueo; no oculta ni elimina permisos para intentar sortear la comprobación.

**Pendiente:** aceptación de Play Protect y prueba en un Samsung S24 físico. Las comprobaciones locales no certifican la aceptación por Google.

La reaparición de la pausa detectada en 1.3.1 se corrige en 1.3.2. Consulta [los resultados y límites de validación](../VALIDACION.md).

## Permisos y datos revisados

| Acceso | Uso real |
| --- | --- |
| INTERNET | Peticiones HTTPS a OpenAI si el usuario conecta su clave. Se envían objetivo, motivo, racha, tipo y tono para generar frases; no el historial de pantalla. |
| PACKAGE_USAGE_STATS | Tiempos de uso y pantalla para estadísticas locales, con autorización en ajustes. |
| Servicio protegido por BIND_ACCESSIBILITY_SERVICE | Eventos de cambio de ventana para identificar la app abierta y mostrar una pausa sobre las seleccionadas. Salir lleva a Inicio. |

El servicio declara `canRetrieveWindowContent=false`, solo `typeWindowStateChanged` e `isAccessibilityTool=false`. Consulta nombre de paquete y clase; no solicita SMS, contactos, micrófono, cámara ni escucha de notificaciones. No se presenta como una herramienta para discapacidades. Los hábitos se guardan localmente y la clave de IA se cifra con Android Keystore. Este inventario describe el código revisado; no equivale a una auditoría independiente o aprobación de Google.

## Generar los paquetes

En Windows, con Android SDK y Java configurados:

```powershell
# Solo la primera vez: genera una clave privada local.
powershell -ExecutionPolicy Bypass -File scripts/build-android-release.ps1 -InitializeSigning
# Siguientes versiones: reutiliza la misma clave.
powershell -ExecutionPolicy Bypass -File scripts/build-android-release.ps1
```

Resultados: `release/Pulso-Android-1.3.2-release.apk` y `release/Pulso-Android-1.3.2-release.aab`. El AAB se sube a Play Console; no se instala directamente en el móvil. `npm run build:android` sigue creando `release/Pulso-Android-1.3.2-debug.apk` para pruebas y emulador.

La clave y sus contraseñas están en `.local/signing/`, excluidas de Git. Mantén una copia privada y segura de esa carpeta: es necesaria para firmar las actualizaciones. No la compartas ni la subas a GitHub.

### Si ya hay una versión instalada

La firma de distribución difiere de la firma de desarrollo anterior. Android no permite actualizar entre ambas firmas. **Exporta primero desde Ajustes → Exportar copia** y comprueba que conservas el archivo antes de plantear reinstalar. No borres datos para resolver un aviso de Play Protect: eso no retira el bloqueo. Si 1.3 nunca llegó a instalarse, no hay datos de esa instalación que migrar.

## Revisión externa necesaria

1. Para el aviso de Play Protect, prepara el APK exacto bloqueado y calcula su SHA-256 (`Get-FileHash ruta.apk -Algorithm SHA256`). El hash de 1.3 no sirve para 1.3.1.
2. El [formulario oficial de revisión](https://support.google.com/googleplay/android-developer/contact/protectappeals) pide correo, paquete, SHA-256 del APK subido a VirusTotal y explicación. La subida a VirusTotal comparte el binario con un servicio externo; debe hacerla o autorizarla el propietario. No se ha enviado ninguna solicitud.
3. Explica la finalidad de hábitos, la elección voluntaria de apps, el consentimiento previo, la salida siempre disponible y el alcance limitado de Accesibilidad. Adjunta los datos correspondientes al APK realmente bloqueado. La revisión no garantiza la retirada del aviso.
4. Como distribución mantenible, prepara una prueba en Google Play con el AAB y las declaraciones de privacidad y Accesibilidad que solicite Play Console. Tener un AAB firmado no implica haber superado esa revisión.

No se recomienda desactivar Play Protect ni otras protecciones del S24 para resolver esta incidencia.
