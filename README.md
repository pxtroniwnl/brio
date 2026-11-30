<p align="center">
  <img src="docs/brand/logo.png" alt="Brio: tu compañero para no soltar el gym" width="600" />
</p>

<p align="center">
  App gratuita de tracking de gym con <b>Brio</b>, una llamita que celebra lo que haces en el gym.<br/>
  Sin cuentas, sin internet y sin costo de servidores: todo vive en tu teléfono.
</p>

<p align="center">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-121212?logo=expo&logoColor=FFE391" />
  <img alt="React Native" src="https://img.shields.io/badge/React%20Native-0.88-121212?logo=react&logoColor=B7DDF2" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-121212?logo=typescript&logoColor=B7DDF2" />
  <img alt="SQLite" src="https://img.shields.io/badge/datos-SQLite%20local-121212?logo=sqlite&logoColor=FFE391" />
  <img alt="Estado" src="https://img.shields.io/badge/estado-MVP%20para%20testers-FF5E5C" />
</p>

---

## Por qué Brio

Quien va al gym suele dejar de registrar a los pocos días: anotar es lento y aburrido, y las apps cobran cuando pasas de tres rutinas. Brio apuesta por lo contrario:

- **Anotar una serie en un toque.** Cada serie viene precargada con lo de la vez pasada; el check la guarda tal cual. Cambiar el peso son dos toques.
- **Una mascota que reacciona.** Brio celebra tus récords, te recibe cuando vuelves y nunca regaña.
- **Una racha que respeta el descanso.** La racha es semanal: cumples tu meta de días y sube. Si fallas un día, no pasa nada.
- **Un mapa de fuerza.** Ves por músculo si vas en Principiante, Intermedio, Avanzado o Élite, comparado con personas de tu sexo, edad y peso.
- **Gratis de verdad.** Rutinas y ejercicios ilimitados, sin cuentas ni IA de pago.

El objetivo del MVP es que al menos 3 de 5 testers sigan registrando en la semana 4. Detalles en el [PRD](docs/PRD.md).

## Capturas

<p align="center">
  <img src="docs/screenshots/0-portada.png" width="190" alt="Portada" />
  <img src="docs/screenshots/2-inicio.png" width="190" alt="Inicio" />
  <img src="docs/screenshots/3-sesion-en-curso.png" width="190" alt="Sesión en curso" />
  <img src="docs/screenshots/7a-entreno-completo.png" width="190" alt="Entreno completo" />
</p>
<p align="center">
  <img src="docs/screenshots/5-rutinas.png" width="190" alt="Rutinas" />
  <img src="docs/screenshots/4-progreso.png" width="190" alt="Progreso" />
  <img src="docs/screenshots/4c-mapa-de-fuerza.png" width="190" alt="Mapa de fuerza" />
  <img src="docs/screenshots/7c-logros.png" width="190" alt="Logros" />
</p>
<p align="center">
  <img src="docs/screenshots/8-composicion-corporal.png" width="190" alt="Composición corporal" />
</p>

El diseño viene de Figma (estilo oscuro, fuente Figtree, amarillo `#FFE391`, cielo `#B7DDF2`, coral `#FF5E5C`). Cada pantalla está mapeada a su frame en el [sistema de diseño](docs/design-system.md).

## Qué hace

| Flujo | Funciones |
|---|---|
| **Primer uso** | Portada y encuesta de 5 pasos: experiencia, días por semana, objetivo, recordatorio y tu cuerpo (sexo, edad, altura, peso). Cada número se puede escribir con el teclado o ajustar con − / +. |
| **Entrenar** | Repetir la última sesión o la rutina de hoy, sesión libre, series precargadas, check de un toque, "+ Serie igual", temporizador de descanso que vibra aunque la app esté en segundo plano, pausa, récords marcados en vivo y reacciones de Brio. |
| **Rutinas** | Rutinas ilimitadas con días planeados, editar y arrastrar para ordenar, plantillas para empezar, biblioteca de 1.319 ejercicios con pasos en español y ejercicios propios. |
| **Cómo se hace** | Vista previa de cada ejercicio en todas las pantallas (tocarla abre los pasos) y animación con la foto de inicio y la de final; si no hay foto, la figura del músculo que trabaja. |
| **Recompensas** | Llama (XP), 6 niveles de Brio (Chispa → Sol), racha semanal con comodín, racha diaria, récords, 5 familias de medallas y celebraciones con confeti. |
| **Composición corporal** | Registra peso y % de grasa desde el Inicio. La app calcula tu IMC y estima tu % de grasa con la ecuación CUN-BAE y su rango del 95 %; gráficas de peso, IMC y grasa, e historial. |
| **Progreso** | Historial con calendario, fuerza estimada (1RM) por ejercicio con gráfica y tendencia, resumen del mes, mapa de fuerza por músculo y detalle de músculo. |
| **Tus datos** | Exportar e importar una copia completa (JSON), importar historial CSV de Hevy o Strong, recordatorios locales y la pantalla oculta "Estadísticas de prueba". |

## Empezar

Requisitos: Node 22 o superior y la app **Expo Go** en tu teléfono (iOS o Android).

```bash
git clone https://github.com/pxtroniwnl/brio.git
cd brio
npm install
npx expo start --tunnel   # en WSL usa --tunnel; escanea el QR con Expo Go
```

La primera vez, `--tunnel` pide instalar `@expo/ngrok`: acepta. Sin WSL puedes usar `npx expo start` y la misma red Wi-Fi.

### Comandos

| Comando | Para qué |
|---|---|
| `npm start` | Servidor de desarrollo de Expo |
| `npm run typecheck` | TypeScript estricto |
| `npm run lint` | ESLint de Expo + reglas de capas |
| `npm test` | Pruebas de las reglas (Jest) |
| `npm run e2e` | Una semana de uso simulada en la web (Playwright) |
| `npm run db:generate` | Migración nueva tras cambiar `src/persistence/db/schema.ts` |
| `npm run build:exercises -- <exercises.json>` | Regenerar la biblioteca de ejercicios desde el dataset |
| `npm run build:media -- <free-exercise-db.json>` y `npm run build:thumbs` | Emparejar fotos de ejercicios y regenerar miniaturas |
| `npm run brand` | Regenerar logo, íconos, splash y capturas del README |

Más detalle (web, pruebas manuales, migraciones, capturas de Figma) en la [guía de desarrollo](docs/development.md).

## Cómo está hecho

```mermaid
flowchart LR
  app["src/app<br/>pantallas (expo-router)"] --> features["src/features<br/>flujos y casos de uso"]
  app --> ui["src/ui<br/>design system"]
  features --> domain["src/domain<br/>reglas puras + pruebas"]
  features --> persistence["src/persistence<br/>SQLite + repos"]
  features --> ui
  persistence --> domain
```

- **Expo + React Native + TypeScript**, con rutas por archivo (expo-router). Todo corre en Expo Go, sin builds nativos.
- **SQLite en el teléfono** con Drizzle ORM y migraciones versionadas. La UI nunca toca la base: pasa por repos.
- **Reglas en funciones puras** (`src/domain`): llama, rachas, récords (Epley), tendencia, mapa de fuerza, medallas y frases. Cada número del PRD vive en una sola constante con su prueba.
- **Zustand** solo para la sesión en curso y los borradores; cada cambio de la sesión se guarda al instante, así que matar la app no pierde nada.
- **Notificaciones locales** para el descanso y los recordatorios; nada sale del teléfono.

Arquitectura completa, modelo de datos y flujos en [docs/architecture.md](docs/architecture.md).

```
src/
  app/          pantallas (una por ruta)
  domain/       reglas del PRD, sin React ni base de datos
  features/     onboarding, home, session, routines, rewards, progress, profile, brio
  persistence/  esquema, migraciones, repos y biblioteca de ejercicios
  ui/           tokens de Figma y componentes base
assets/brio/    Brio en sus 4 estados (feliz, con ganas, orgulloso, te extraña)
docs/           PRD, arquitectura, design system, reglas, ADRs
scripts/        biblioteca de ejercicios y marca
```

## Documentación

| Documento | Contenido |
|---|---|
| [PRD](docs/PRD.md) | Alcance, historias de usuario, reglas de recompensas y del mapa, métricas |
| [Arquitectura](docs/architecture.md) | Capas, flujo de datos, modelo de datos, plataforma |
| [Reglas de negocio](docs/domain-rules.md) | Cada regla del PRD y la función que la implementa |
| [Design system](docs/design-system.md) | Tokens, componentes y mapa frame de Figma → pantalla |
| [Guía de desarrollo](docs/development.md) | Setup, pruebas, prueba de una semana (e2e), migraciones, web, marca |
| [Publicar para testers](docs/release.md) | EAS Build, APK de Android, TestFlight, Sentry, checklist en el teléfono |
| [Decisiones (ADR)](docs/adr/) | Por qué Expo, SQLite, Zustand, reglas puras, dataset, estándares, llama, diseño |

## Privacidad

Brio no tiene cuentas ni analítica, y tus datos (entrenos, sexo, edad, peso, grasa) nunca salen del teléfono. Lo único que se envía, y solo en las builds de prueba con Sentry configurado, es un reporte técnico anónimo cuando la app falla: el error, el modelo de teléfono y la pantalla, sin nombre, sin texto escrito y sin capturas ([ADR 0012](docs/adr/0012-sentry-reporte-de-errores.md)). La única forma de sacar tus datos es la copia que tú exportas.

## Créditos y licencias

- **Ejercicios:** textos de [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) (MIT). Las imágenes y animaciones de ese dataset son © [Gym visual](https://gymvisual.com/) y **no** se incluyen.
- **Fotos de ejercicios:** [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db) (dominio público, Unlicense) para 426 ejercicios ([ADR 0009](docs/adr/0009-fotos-dominio-publico.md)).
- **Estándares de fuerza:** tablas comunitarias de [Strength Level](https://strengthlevel.com/strength-standards), verificadas el 29 nov 2026 ([ADR 0006](docs/adr/0006-estandares-strength-level.md)).
- **Tipografía:** [Figtree](https://fonts.google.com/specimen/Figtree) (SIL Open Font License).
- **Brio y el diseño:** © Alejandro Patron Montero.

## Estado

MVP completo para la prueba con 5 testers. Siguiente paso: probar en teléfonos reales (descanso en segundo plano, avisos, importación de CSV reales) y medir la retención en la semana 4 con la pantalla de "Estadísticas de prueba".
