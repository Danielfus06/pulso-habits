# Pulso: instrucciones de trabajo

## Preferencia del propietario

El propietario ha solicitado publicar este proyecto en GitHub como parte de su portfolio y subir las futuras actualizaciones de la app después de implementarlas y comprobarlas.

- Al completar un cambio solicitado, ejecuta las comprobaciones pertinentes, actualiza la documentación si cambia el uso de la app y crea un commit descriptivo.
- Sube los commits al remoto `origin` configurado. Esta publicación forma parte de las solicitudes de actualización de Pulso, salvo que el propietario indique otra cosa.
- Comprueba que el remoto contiene el commit antes de afirmar que el cambio está publicado.
- Si falla la autenticación, una revisión de permisos o la conexión, conserva el trabajo y explica qué queda pendiente. Nunca afirmes que un push fallido se ha completado.
- No uses force push, no reescribas el historial ni sobrescribas cambios ajenos. Revisa los cambios existentes antes de incluirlos en un commit.

## Contenido público

- El README presenta las funciones, capturas, arquitectura y límites reales del proyecto. Mantén la distinción entre el bloqueo nativo de Android y la simulación de Windows.
- Publica únicamente capturas revisadas, sin claves ni datos personales. Guarda las imágenes de presentación en `docs/screenshots/`.
- No subas claves de API, almacenes de credenciales, firmas privadas, copias personales, registros del emulador, dependencias ni archivos compilados. Respeta `.gitignore`.
- No inventes resultados de pruebas, uso de IA real o compatibilidad con dispositivos que no se hayan comprobado.

## Comprobaciones

- Lógica: `npm test`.
- Interfaz y Enfoque: `node tests/ui.cjs` y `node tests/focus.cjs` (Chrome y dependencias instaladas).
- Windows empaquetado: `npm run build:windows` y `node tests/desktop.cjs`.
- Android: usa el Gradle wrapper de `android/` o `npm run build:android` en Windows. La prueba `tests/android.cjs` está reservada al emulador temporal `emulator-5560`; borra los datos de Pulso y cambia permisos en ese emulador. No la ejecutes contra un teléfono personal.

Aplica únicamente las comprobaciones necesarias para el cambio. Las versiones de Windows y Android comparten la interfaz de `web/`.
