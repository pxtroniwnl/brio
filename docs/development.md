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

## Prueba de una semana (e2e)

`npm run e2e` levanta la web (`expo start --web` + el proxy `e2e/coi-proxy.mjs`, que agrega los headers COOP/COEP que expo-sqlite necesita) y corre `e2e/week.spec.ts` con Playwright: una persona usa Brio de lunes a lunes en una sola instalación. El reloj del navegador se fija con `page.clock.setFixedTime`, así "hoy", la semana, la racha y la llama se comportan como en un teléfono; la base SQLite del navegador se conserva entre días.

| Día | Qué hace y qué se verifica |
|---|---|
| Lunes | Encuesta con números y hora escritos, plantilla, primer entreno con pesos escritos → resumen → recompensas; "Hoy ya cumpliste", 1 de 4, historial |
| Martes | "Hoy toca Jalón", peso desde el Inicio, sale a mitad del entreno ("Entreno en curso"), continúa, pausa → 2 de 4 |
| Miércoles | Rutina nueva con un ejercicio propio, reps y peso escritos; entreno libre de 2 series que no cuenta y no oculta la rutina del día |
| Jueves | Repite Empuje con más peso → récord, más llama, 3 de 4; progreso y mapa de fuerza |
| Viernes | Meta semanal cumplida (+150 de llama), logros, % de grasa medido y composición corporal |
| Sábado | Editar perfil, kg ↔ lb, meta, descanso y recordatorio escritos, datos y estadísticas de prueba |
| Domingo | Día de descanso según el plan, historial |
| Lunes siguiente | Semana nueva en 0, racha de 1 semana, la llama no baja |

Falla si aparece cualquier error nuevo en la consola. Las fallas dejan trace y captura en `test-results/` (`npx playwright show-trace …`). Corre en ~4 minutos.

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
- [ ] Borrar una rutina y un registro de peso (las confirmaciones con `Alert` no existen en la web).
- [ ] Arrastrar para ordenar rutinas y ejercicios.
- [ ] Escribir números con el teclado numérico y cerrarlo con "Listo" (iPhone).
- [ ] Android 13+: la app pide permiso de notificaciones al terminar la encuesta.

## Diseño y marca

- **Diseño:** el archivo de Figma es público. Si el MCP de Figma no tiene cuota, cada frame se puede capturar en modo prototipo: `https://www.figma.com/proto/alRnGRJsiBXDkHKIiXX8pp/Brio?node-id=<id>&scaling=contain&hide-ui=1` (ver [ADR 0008](adr/0008-diseno-desde-vista-publica.md)). Las capturas van a `design/` (ignorado en git).
- **Marca:** `npm run brand` regenera desde `assets/brio/` el logo del README (`docs/brand/logo.png`), el ícono, las capas del ícono adaptativo de Android, el splash, el favicon y las capturas de `docs/screenshots/` (si existen capturas en `.playwright-mcp/app/`).

## Publicar

Para testers (APK de Android y TestFlight) y Sentry: [docs/release.md](release.md).
