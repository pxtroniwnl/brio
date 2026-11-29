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

### Diferencias conscientes con Figma

- **Encuesta:** "Saltar" solo en el paso de recordatorio; sin "Prefiero no decir" (sexo, edad y peso son obligatorios para el mapa de fuerza, decisión del 29 nov).
- **Inicio vacío:** se agrega "Entrenar ahora" (historia 2 del PRD); la plantilla recomendada llega con Rutinas (fase 2).
- **Inicio:** saludo sin nombre (la encuesta no lo pide). Tarjeta de récord y "Próximo entreno" llegan en fases 3 y 2.
- **Sesión:** la reacción de Brio y el botón de pausa llegan con las frases (fase 3). "Sigue" se convierte en "+ Ejercicio" en el último ejercicio.
- **Resumen:** récords, llama y "Compartir" llegan en fase 3.
- Los textos de Figma venían cortados en los nombres de capa; los completé con el mismo tono. Revisar contra el diseño.
