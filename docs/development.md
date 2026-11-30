# Guía de desarrollo

## Requisitos

- Node 22 o superior (el proyecto se desarrolla en WSL2 con Node 26).
- Expo Go en el teléfono para probar.
- `uv` solo para regenerar la marca (`npm run brand`).

```bash
npm install
npx expo start --tunnel
```

En WSL el teléfono no ve la red de Windows, por eso `--tunnel`. Fuera de WSL basta `npx expo start` con el teléfono en la misma Wi-Fi.

> **Watcher en WSL:** Metro no siempre detecta cambios de archivos en WSL. Si un cambio no aparece, reinicia con `npx expo start --clear`.

## Antes de cada commit

```bash
npm run typecheck && npm run lint && npm test
npx expo export --platform android --output-dir /tmp/brio-export   # comprueba que el bundle compila
```

- Commits pequeños con Conventional Commits (`feat(session): …`, `fix(db): …`, `docs: …`).
- Código, commits y comentarios en inglés; textos de la app en español.
- Una regla con números va en `src/domain` con su prueba (ver [reglas de negocio](domain-rules.md)).

## Reglas de capas

ESLint (`eslint.config.js`) bloquea imports que rompen la arquitectura:

| Desde | No puede importar |
|---|---|
| `src/domain` | Nada de `@/…`, React, React Native ni Expo |
| `src/app`, `src/features`, `src/ui` | `drizzle-orm`, `db/client`, `db/schema` (usar repos) |
| `src/ui` | `features`, `persistence`, `app` |

## Base de datos

1. Cambia `src/persistence/db/schema.ts`.
2. `npm run db:generate` genera `src/persistence/db/migrations/NNNN_*.sql` y actualiza `migrations.js`.
3. La app aplica lo pendiente al abrir (`useDatabase`). Nunca edites una migración ya publicada.

Tablas: `profile`, `body_weight`, `session`, `session_exercise`, `workout_set`, `routine`, `routine_exercise`, `custom_exercise`, `llama_event`, `kv`. Detalle en [architecture.md](architecture.md#modelo-de-datos).

## Biblioteca de ejercicios

```bash
curl -L -o /tmp/exercises.json https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/data/exercises.json
npm run build:exercises -- /tmp/exercises.json
```

### Fotos y miniaturas

```bash
curl -L -o /tmp/fedb.json https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json
npm run build:media -- /tmp/fedb.json   # empareja y descarga la foto 0 a .cache/
npm run build:thumbs                    # WebP en assets/exercises/ + src/persistence/exerciseThumbs.ts
```

Para cubrir un ejercicio que no tiene foto, agrega su alias en `MEDIA_ALIASES` (`src/domain/mediaMatch.ts`); el script falla si un alias apunta a una carpeta sin fotos. Detalles en [ADR 0009](adr/0009-fotos-dominio-publico.md).

### Textos

`scripts/build-exercises.mts` copia solo texto MIT (nombre, músculos, equipo, pasos en español y el nombre en inglés para importar CSV). Nunca copia imágenes ni GIF (© Gym visual). Para traducir más nombres, agrégalos al mapa `NAMES` del script.

## Probar en el navegador

La versión web sirve para desarrollar y tomar capturas, no es el producto. expo-sqlite en web necesita `SharedArrayBuffer`, o sea los headers COOP/COEP. Están en `app.json` (plugin de expo-router) para hosting, pero el servidor de desarrollo no los envía, así que hace falta un proxy local que los agregue:

```js
// coi-proxy.mjs — node coi-proxy.mjs 8100  (y abre http://localhost:8100)
import http from 'node:http';
http.createServer((req, res) => {
  const up = http.request({ host: 'localhost', port: 8099, path: req.url, method: req.method, headers: req.headers }, (r) => {
    res.writeHead(r.statusCode, { ...r.headers, 'cross-origin-embedder-policy': 'credentialless', 'cross-origin-opener-policy': 'same-origin' });
    r.pipe(res);
  });
  req.pipe(up);
}).listen(Number(process.argv[2] ?? 8100));
```

```bash
CI=1 npx expo start --web --port 8099
node coi-proxy.mjs 8100
```

Cada puerto es otro origen, con su propia base de datos: usar un puerto nuevo es la forma rápida de empezar desde la encuesta. Diferencias conocidas en web: las notificaciones no funcionan y el mapa de fuerza muestra un aviso por `onPress` en SVG.

## Prueba manual en el teléfono

Lo que las pruebas automáticas no cubren y hay que revisar antes de dárselo a testers:

- [ ] Encuesta completa en menos de 90 s y llegada al inicio vacío.
- [ ] Plantilla recomendada → rutina → empezar → marcar series → terminar → resumen → "Entreno completo".
- [ ] Bloquear el teléfono durante un descanso: vibra al llegar a 0.
- [ ] Cerrar la app a mitad de entreno y abrirla: aparece "Entreno en curso" con todo lo marcado.
- [ ] Recordatorio a la hora elegida, solo si la semana no está cumplida.
- [ ] Exportar copia, borrar datos de la app, restaurar copia.
- [ ] Importar un CSV real de Hevy y uno de Strong.
- [ ] Tocar músculos en el mapa de fuerza.
- [ ] Mantener presionada la versión en "Sobre Brio" → Estadísticas de prueba.

## Diseño y marca

- **Diseño:** el archivo de Figma es público. Si el MCP de Figma no tiene cuota, cada frame se puede capturar en modo prototipo: `https://www.figma.com/proto/alRnGRJsiBXDkHKIiXX8pp/Brio?node-id=<id>&scaling=contain&hide-ui=1` (ver [ADR 0008](adr/0008-diseno-desde-vista-publica.md)). Las capturas van a `design/` (ignorado en git).
- **Marca:** `npm run brand` regenera desde `assets/brio/` el logo del README (`docs/brand/logo.png`), el ícono, las capas del ícono adaptativo de Android, el splash, el favicon y las capturas de `docs/screenshots/` (si existen capturas en `.playwright-mcp/app/`).

## Publicar (más adelante)

Expo Go basta para los testers. Para tiendas: `npx eas-cli@latest build` (Android ~25 USD una vez en Google Play, iOS ~99 USD al año; verificar antes de publicar).
