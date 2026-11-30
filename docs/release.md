# Publicar Brio para los testers

Los 5 testers reciben la app como si fuera de tienda: **Android** con un APK interno (un link) e **iPhone** por **TestFlight**. Los fallos llegan a **Sentry** ([ADR 0012](adr/0012-sentry-reporte-de-errores.md)).

Lo que ya está listo en el repo:
- `app.json`:
  - `com.pxtroniwnl.brio` en iOS y Android (cámbialo antes de la primera build si quieres otro, porque después no se puede);
  - solo teléfono;
  - sin cifrado propio (TestFlight no pregunta);
  - notificaciones locales con ícono y canal.
- `eas.json` con tres perfiles:
  - `development`;
  - `preview` (APK interno);
  - `production` (tiendas, con número de build automático).

## 1. Una sola vez

```bash
npx eas-cli@latest login            # tu cuenta de expo.dev (gratis)
npx eas-cli@latest init             # crea el proyecto y escribe su id en app.json
```

### Sentry
1. Crea una cuenta gratis en sentry.io y un proyecto **React Native**.
2. Anota el **DSN**, el slug de la organización y el del proyecto.
3. Crea un **Organization Auth Token** en Settings → Auth Tokens.

Ya está hecho desde el CLI de Sentry:
- el proyecto `pxtronind/brio` existe;
- su DSN está guardado como variable de EAS (`EXPO_PUBLIC_SENTRY_DSN`, en preview y production);
- la organización y el proyecto están en `app.json`.

Para que los errores lleguen con el código legible (source maps), falta un **Organization Auth Token**: en sentry.io ve a Settings → Auth Tokens → Create New Token. Guárdalo como secreto de EAS:

```bash
npx eas-cli@latest env:set --name SENTRY_AUTH_TOKEN --value "<token>" --environment preview --environment production --visibility secret
```

**Comprobar que llega:** en una build instalada, mantén presionada la versión en "Sobre Brio" → Estadísticas de prueba → "Enviar error de prueba a Sentry". La app se cierra, y el error aparece en Sentry al volver a abrirla.

Sin estas variables la app funciona igual, pero no envía reportes.

## 2. Android: APK para los testers

```bash
npx eas-cli@latest build -p android --profile preview
```

Al terminar, EAS da un link y un QR. Mándalo a los testers de Android: lo abren en el teléfono, aceptan "instalar apps de fuentes desconocidas" y listo.

## 3. iPhone: TestFlight

Necesitas la cuenta **Apple Developer** (99 USD al año).

```bash
npx eas-cli@latest build -p ios --profile production    # pide tu Apple ID y crea certificados
npx eas-cli@latest submit -p ios --latest               # la sube a App Store Connect / TestFlight
```

Después, en [App Store Connect](https://appstoreconnect.apple.com):
1. Entra a la app, luego TestFlight, y agrega a los testers en **Internal Testing** (hasta 100 personas con acceso a tu equipo) o en **External Testing** (con su correo, y la primera vez pasa por una revisión corta de Apple).
2. Los testers instalan la app **TestFlight** y aceptan la invitación.

La build tarda 10–15 minutos en aparecer en TestFlight después de subirla.

## 4. Antes de mandarla: checklist en tu teléfono

Corre `npm run e2e` (una semana simulada) y revisa en una build real lo que la web no cubre ([guía de desarrollo](development.md#prueba-manual-en-el-teléfono)):
- notificaciones (descanso con el teléfono bloqueado, recordatorio, permiso en Android 13+);
- vibración;
- confirmaciones al borrar;
- arrastrar para ordenar;
- teclado numérico.

## 5. Durante la prueba

- **Errores:** en Sentry. Cada reporte trae la pantalla, el modelo de teléfono y la versión, sin datos personales.
- **Uso:** pide a cada tester su copia en Perfil → Exportar copia, y revisa "Estadísticas de prueba" (mantén presionada la versión en "Sobre Brio").
- **Nueva versión:** vuelve a correr el build. El número de build sube solo (`autoIncrement`). Android pide reinstalar con el link nuevo; en iPhone, TestFlight avisa.
