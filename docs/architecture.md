# Arquitectura de Brio

App móvil offline (iOS y Android) hecha con Expo + React Native + TypeScript. Sin backend, sin cuentas, sin IA: todo vive en una base SQLite en el teléfono. El alcance y las reglas de negocio están en [PRD.md](PRD.md); las decisiones, en [adr/](adr/).

## Capas

Las dependencias solo apuntan hacia adentro. ESLint lo hace cumplir (`eslint.config.js`, regla `no-restricted-imports`).

```mermaid
flowchart LR
  app["src/app<br/>rutas (pantallas delgadas)"] --> features
  app --> ui
  features["src/features<br/>flujos: onboarding, home, session"] --> domain
  features --> persistence
  features --> ui
  persistence["src/persistence<br/>SQLite + repos"] --> domain
  ui["src/ui<br/>design system"]
  domain["src/domain<br/>reglas puras"]
```

| Capa | Qué contiene | Puede importar | No puede importar |
|---|---|---|---|
| `src/domain` | Tipos y reglas del PRD como funciones puras (entreno válido, volumen, Epley, semana lunes–domingo) | Nada fuera de sí misma | React, Expo, `@/…` |
| `src/persistence` | Esquema Drizzle, migraciones, cliente SQLite y **repos** (`profileRepo`, `sessionRepo`, `exerciseRepo`) que convierten filas en tipos de dominio | `domain` | UI |
| `src/features` | Un flujo por carpeta: hooks, stores de Zustand y componentes propios del flujo | `domain`, repos, `ui` | Drizzle, `db/client`, `db/schema` |
| `src/ui` | Tokens de Figma y componentes base (`Button`, `Card`, `NumberPicker`…) | Solo React/RN | `features`, `persistence` |
| `src/app` | Rutas de expo-router. Arman pantallas con features + ui | `features`, `ui`, repos | Drizzle, `db/client`, `db/schema` |

Regla práctica: **si una regla del PRD tiene números, va en `domain` con una prueba**. Así se pueden ajustar (p. ej. el mínimo de 3 series) sin tocar pantallas.

## Flujo de datos

- **SQLite es la fuente de verdad.** Las pantallas leen con repos al ganar foco (`useHomeData` usa `useFocusEffect`).
- **Zustand solo para la sesión en curso** (`features/session/store.ts`). Cada cambio (marcar serie, cambiar peso, agregar ejercicio) guarda la sesión completa en SQLite con `saveSession`. Si el sistema mata la app a mitad de entreno, al abrirla `getActiveSession` la recupera y el inicio muestra "Tienes un entreno en curso".
- **Encuesta:** borrador en `features/onboarding/store.ts`; se guarda al tocar "Terminar". `done` en ese store decide qué rutas existen (`Stack.Protected` en `src/app/_layout.tsx`).
- **Arranque** (`src/app/_layout.tsx`): carga fuentes Figtree → `useDatabase` abre SQLite y corre migraciones → lee el perfil y una sesión pendiente → oculta el splash.

```mermaid
sequenceDiagram
  participant UI as Pantalla de sesión
  participant S as useSession (Zustand)
  participant R as sessionRepo
  participant DB as SQLite
  UI->>S: toggleSet(i)
  S->>S: marca la serie y arranca descanso
  S->>R: saveSession(snapshot)
  R->>DB: transacción: reemplaza ejercicios y series
  S-->>UI: nuevo estado
  S->>S: programa notificación local al fin del descanso
```

## Modelo de datos

```mermaid
erDiagram
  profile ||--o{ body_weight : "historial de peso"
  session ||--o{ session_exercise : tiene
  session_exercise ||--o{ workout_set : tiene
  routine ||--o{ routine_exercise : tiene
  routine ||--o{ session : "se entrena en"
  profile {
    int id PK "siempre 1"
    text goal
    text experience
    int weekly_goal "2 a 6"
    text sex "male o female"
    int age
    text unit "kg o lb, solo visual; se guarda en kg"
    json reminder "hora, días y aviso previo; null sin aviso"
  }
  body_weight {
    int id PK
    real kg
    int recorded_at
  }
  session {
    int id PK
    text name
    int started_at "epoch ms"
    int ended_at "null = en curso"
    text source "free o repeat"
  }
  session_exercise {
    int id PK
    int session_id FK
    text exercise_id "id del dataset"
    int position
    int rest_sec "descanso por defecto de ese ejercicio"
  }
  workout_set {
    int id PK
    int session_exercise_id FK
    int position
    real weight_kg
    int reps
    int done_at "null = no marcada"
  }
```

- Fechas en **epoch ms**; la semana se calcula en hora del teléfono (`domain/week.ts`).
- "Entreno válido" no se guarda: se deriva (`isValidWorkout`), así cambiar el mínimo no requiere migrar datos.
- El descanso por defecto de un ejercicio es el `rest_sec` de su última vez.
- **Fotos de ejercicios:** `exercise-media.json` (nuestro id → carpeta de free-exercise-db) y miniaturas WebP empaquetadas en `assets/exercises/` con un mapa de `require` generado (`exerciseThumbs.ts`); las fotos grandes se cargan de la red y quedan en caché ([ADR 0009](adr/0009-fotos-dominio-publico.md)).
- **Biblioteca de ejercicios:** no está en SQLite. Es `src/persistence/exercises.es.json` (≈ 900 KB, 1.319 ejercicios), generado por `scripts/build-exercises.mts` desde [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset). Solo texto MIT; nada de imágenes ni GIF (© Gym visual). Ver [ADR 0005](adr/0005-dataset-sin-media.md).
- `routine` / `routine_exercise`: rutinas ilimitadas con días planeados y series × reps × peso.
- `custom_exercise`: ejercicios propios (ids `c:<n>`), mezclados con la biblioteca en `exerciseRepo`.
- `llama_event`: libro de llama. Se paga al cerrar cada entreno (`features/rewards/finish.ts`) y nunca se recalcula, así editar historial no quita llama (PRD).
- `kv`: estado pequeño (historial de frases para no repetir, sesiones ya liquidadas, niveles de músculo pagados, fechas de último respaldo/peso, métricas de prueba).
- Récords, rachas, medallas, tendencia y mapa **no se guardan**: se derivan del historial con las funciones de `src/domain`.

### Migraciones

1. Cambiar `src/persistence/db/schema.ts`.
2. `npm run db:generate` (drizzle-kit escribe el `.sql` y actualiza `migrations.js`).
3. Al abrir la app, `useDatabase` aplica lo pendiente. Nunca editar una migración ya publicada.

## Carpetas

```
src/
  app/                 rutas expo-router
    _layout.tsx        fuentes, base de datos, gate de encuesta
    onboarding/        portada + 5 pasos
    (tabs)/            Inicio, Rutinas, Progreso, Perfil
    session/           active, summary
    rewards/           complete (7a), level (7b)
    routines/          [id] (5b), edit (5c)
    exercise/          pick (5d), [id] (5e), new (ejercicio propio)
    progress/          map (4c), muscle/[id] (4d), exercise/[id] (4b)
    profile/           edit, reminder, data (respaldo e importación), about, stats (oculta)
    history.tsx (2c), achievements.tsx (7c)
  domain/              types, workout, week, rewards (récords, rachas, llama, niveles),
                       phrases, progress (tendencia), strength (mapa), medals, csvImport + pruebas
  features/
    onboarding/        store, StepLayout, OptionList
    home/              useHomeData, WeekDots
    session/           store (sesión en curso, pausa, reacción de Brio), SetTable, restAlarm
    rewards/           finish (liquida llama, nivel, músculos)
    brio/              say (frases sin repetir)
    routines/          draft (editor), templates (plantillas)
    progress/          format, useStrength
    profile/           reminders (avisos locales), importCsv, labels
  persistence/
    db/                schema, client, useDatabase, migrations/
    repos/             profileRepo, sessionRepo, exerciseRepo
    exercises.es.json  generado
  ui/                  tokens.ts, useNow.ts, components/
scripts/               build-exercises.mts
docs/                  PRD, arquitectura, design system, ADRs
```

## Plataforma

- **Expo Go** como objetivo de prueba: solo módulos incluidos en Expo Go (`expo-sqlite`, `expo-notifications` locales, `expo-haptics`, `react-native-svg`).
- **Descanso:** al marcar una serie se programa una notificación local para el final del descanso (vibra con la app en segundo plano). En primer plano vibra con `expo-haptics` y la notificación no se muestra (`setNotificationHandler`).
- **Web** solo sirve para desarrollar: expo-sqlite en web necesita `SharedArrayBuffer`, o sea headers COOP/COEP. Están en el plugin de expo-router (`app.json`) para hosting; el dev server en este entorno no los aplica, así que para probar en navegador hace falta un proxy que los agregue.

## Calidad

| Comando | Qué revisa |
|---|---|
| `npm run typecheck` | TypeScript estricto |
| `npm run lint` | Reglas de Expo + reglas de capas |
| `npm test` | Reglas de dominio (Jest) |
| `npx expo export --platform android` | Que el bundle compile (SQL, JSON, rutas) |

## Avisos y archivos

- `features/profile/reminders.ts` reprograma las notificaciones locales al abrir la app, al terminar un entreno y al cambiar ajustes: aviso del gym solo los días elegidos mientras la semana no esté cumplida (máx. 1 al día), recordatorio mensual de exportar y de actualizar el peso. La alarma del descanso se respeta.
- Respaldo: `backupRepo.exportAll/importAll` (JSON con todas las tablas, en una transacción). Importación de Hevy/Strong: `domain/csvImport` lee el CSV; `features/profile/importCsv` empareja nombres (alias + nombre en inglés del dataset), crea propios los desconocidos y salta duplicados (misma fecha y ejercicios).

## Fases

Las cuatro fases del plan (registro, rutinas, recompensas, progreso) están construidas con las 24 pantallas de Figma. Pendiente: probar en teléfono con los 5 testers.
