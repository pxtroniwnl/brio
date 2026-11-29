# Design system

Fuente de verdad: el archivo de Figma **Brio** (`alRnGRJsiBXDkHKIiXX8pp`), páginas *Diseño*, *Sistema de diseño* y *Wireframes*. Este documento mapea lo que hay en Figma con el código en `src/ui`.

## Tokens (`src/ui/tokens.ts`)

Copiados de las variables de Figma. Los nombres se mantienen en español para que coincidan 1 a 1.

| Variable Figma | Token | Valor | Uso |
|---|---|---|---|
| fondo | `colors.fondo` | `#121212` | Fondo de pantalla |
| superficie | `colors.superficie` | `#1E1E1E` | Tarjetas |
| destacado | `colors.destacado` | `#2A2A2A` | Botón secundario, filas de serie |
| borde | `colors.borde` | `#303030` | Bordes, chips sin seleccionar |
| texto | `colors.texto` | `#F5F1E6` | Texto principal |
| texto-secundario | `colors.textoSecundario` | `#B0ACA3` | Etiquetas, ayudas |
| principal / amarillo | `colors.principal` | `#FFE391` | Acción principal, selección, logros |
| sobre-principal | `colors.sobrePrincipal` | `#141414` | Texto sobre amarillo |
| cielo | `colors.cielo` | `#B7DDF2` | Tarjeta de bienvenida; nivel Principiante en el mapa |
| coral / brio-cuerpo | `colors.coral` | `#FF5E5C` | Cuerpo de Brio, récords |
| sobre-acento | `colors.sobreAcento` | `#1A1A1A` | Texto sobre cielo/coral |

### Tipografía (Figtree)

| Estilo Figma | Token | Peso / tamaño / interlineado |
|---|---|---|
| Título XL | `type.tituloXL` | 900 / 30 / 36 |
| Título L | `type.tituloL` | 700 / 22 / 28 |
| Título M | `type.tituloM` | 700 / 17 / 22 |
| Cuerpo fuerte | `type.cuerpoFuerte` | 600 / 15 / 21 |
| Cuerpo | `type.cuerpo` | 500 / 15 / 21 |
| Cifra | `type.cifra` | 900 / 30 / 34 |
| Etiqueta | `type.etiqueta` | 600 / 13 / 17 |
| Pestaña | `type.pestana` | 600 / 12 / 16 |

El letter-spacing de Figma está en % del tamaño; en código va en px (−2 % de 30 = −0,6).

### Espaciado y forma

Márgenes de pantalla 20 (`space.xl`), separación entre bloques 16, radios 12 / 16 / 24 y píldora. Objetivo táctil mínimo 44 (`touch`).

## Componentes (`src/ui/components`)

| Componente | Frame o patrón en Figma | Notas |
|---|---|---|
| `Text` | Estilos de texto | `variant` = estilo de Figma |
| `Screen` | Marco 390×844, fondo, botón inferior fijo | `footer` para "Continuar", "Terminar…" |
| `Button` | "Botón Continuar", "Botón Empezar", "Botón Terminar" | Alto 56; `secondary` = destacado |
| `Card` | Tarjetas de inicio, sesión y resumen | Color configurable (amarillo, cielo, coral) |
| `Chip` | "Chip Hombre/Mujer", "Chip kg/lb", días | Píldora; seleccionado = amarillo |
| `Segments` | "Progreso" (encuesta) y "Avance" (sesión) | Segmentos de 6 px |
| `Stepper` | "Ajustar" con "Botón –" / "Botón +" | 44×44 |
| `NumberPicker` | "Cambiar peso" | Hoja inferior; los atajos ±2,5 aplican y cierran (≤ 2 toques) |
| `BrioAvatar` | Instancia "Brio" | **Provisional**: SVG dibujado a mano. Reemplazar por el asset exportado del frame "Brio" |
| `ComingSoon` | — | Pestañas de fases futuras |

Componentes de flujo (fuera de `ui` porque no se reutilizan): `features/onboarding/OptionList` (opciones de la encuesta), `features/session/SetTable` (tabla Serie/Peso/Reps/Listo), `features/home/WeekDots` (semana L–D).

## Pantallas implementadas

| Frame Figma | Ruta |
|---|---|
| 0 · Portada | `src/app/onboarding/index.tsx` |
| 1a · Encuesta experiencia | `onboarding/experience.tsx` |
| 1b · Encuesta días | `onboarding/days.tsx` |
| 1c · Encuesta objetivo | `onboarding/goal.tsx` |
| 1d · Encuesta recordatorio | `onboarding/reminder.tsx` |
| 1e · Encuesta tu cuerpo | `onboarding/body.tsx` |
| 2 · Inicio / 2b · Inicio vacío | `(tabs)/index.tsx` |
| 3 · Sesión en curso | `session/active.tsx` |
| 3b · Resumen de sesión | `session/summary.tsx` |

### Estado de la réplica

La UI sigue Figma 1 a 1, incluso donde choca con el PRD (p. ej. no hay "Entrenar ahora"; "Crear mi propia rutina" abre una sesión libre hasta que existan rutinas). Lo que falta:

- **Brio:** `BrioAvatar` sigue siendo provisional; hay que reemplazarlo por el asset exportado del componente "Brio".
- **Medidas finas** (radios, paddings, tamaños de Brio) de 0, 1a–1e, 3 y 3b: se tomaron de la estructura del archivo, no de capturas; hay que ajustarlas contra los PNG exportados.
- **"Hola, {nombre}" y el avatar con inicial:** la encuesta de Figma no pide nombre.
- **Sin datos todavía, pero con su lugar en el diseño:** "Último récord", "Récords" y "Nuevo récord" (fase 3), streak en "Esta semana" (fase 3), plantilla "Recomendado para ti" (fase 2).
- **Sesión:** faltan el botón pausar y la tarjeta "Reacción de Brio" (fase 3).
