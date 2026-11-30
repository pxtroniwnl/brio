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

| Componente | Frame o componente en Figma | Notas |
|---|---|---|
| `Text` | Estilos de texto | `variant` = estilo de Figma |
| `Screen` | Marco 390×844, fondo, botón inferior fijo | `footer` para "Continuar", "Terminar…" |
| `Button` | Componente "Botón" | Píldora; `primary` amarillo, `outline` borde gris, `accent` borde amarillo; alto 56 (46–48 dentro de tarjetas) |
| `Card` | Tarjetas | Color configurable (superficie, destacado, amarillo, cielo, coral); `bordered` = borde `#303030` |
| `Chip` | Componente "Chip" | Píldora, o cuadrado/círculo fijo con `size` (días 2–6, L–D) |
| `Badge` | Componente "Insignia" | "Hoy", "Récord", "Nivel 3", "+2,5 kg", contador "2 de 4" |
| `Segments` | "Progreso" (encuesta) y "Avance" (sesión) | Segmentos de 6 px |
| `Stepper` / `StepButton` | Componente "Selector numérico" | Botones – / + (cuadrados, o círculos en la hora) |
| `NumberPicker` | "Cambiar peso" | Hoja inferior; los atajos ±2,5 aplican y cierran (≤ 2 toques) |
| `Header` / `IconButton` | Encabezados de pantallas internas | Botón circular con borde (volver, cerrar, pausar, editar) |
| `ListRow` / `Tile` | Componente "Fila de lista" | Fila con borde, cuadro de color a la izquierda (iniciales, número, fecha) y chevron |
| `BrioTip` | Tarjeta cielo con Brio | Consejos y reacciones de Brio |
| `BrioAvatar` | Componente "Brio" | 4 estados recortados del Figma (`assets/brio/`) |
| `LevelBar` | Componente "Barra de nivel" | "Fogata · nivel 3 · 1.820 / 3.500" |
| `AreaChart` | Gráficas de Progreso y Detalle de ejercicio | SVG con relleno, 3 guías y punto final |
| `BodyMap` / `SingleFigure` | Figura de "Mapa de fuerza" | Frente y espalda, un área tocable por músculo |
| `DraggableList` | "arrastra para ordenar" | Reordenar rutinas y ejercicios |
| `Confetti` | Confeti de 7a y 7b | Animación propia (no hay Lottie en el diseño) |

Componentes de flujo (fuera de `ui` porque no se reutilizan): `features/onboarding/OptionList` (opciones de la encuesta), `features/onboarding/StepLayout` (encabezado y tarjeta de Brio de la encuesta), `features/session/SetTable` (tabla Serie/Peso/Reps/Listo con estados hecha / siguiente / pendiente), `features/home/WeekDots` (semana L–D).

## Marca

`npm run brand` (`scripts/build_brand.py`) genera desde `assets/brio/` el logo del README, el ícono de la app, el ícono adaptativo de Android (fondo `#121212`, primer plano y monocromo), el splash y el favicon.

## Cómo se leyó el diseño

El MCP de Figma (plan Starter) se quedó sin cuota, así que el diseño se capturó desde la vista pública del archivo: cada frame en modo prototipo a 2x (`design/*.png`, fuera de git, se regenera) y el componente Brio desde la página "Sistema de diseño" a 3x, recortado con fondo transparente en `assets/brio/` (feliz, con ganas, orgulloso, te extraña).

## Pantallas (todas las de Figma)

| Frame Figma | Ruta |
|---|---|
| 0 · Portada | `src/app/onboarding/index.tsx` |
| 1a–1e · Encuesta | `src/app/onboarding/{experience,days,goal,reminder,body}.tsx` |
| 2 · Inicio / 2b · Inicio vacío | `src/app/(tabs)/index.tsx` |
| 2c · Historial | `src/app/history.tsx` |
| 3 · Sesión en curso | `src/app/session/active.tsx` |
| 3b · Resumen de sesión | `src/app/session/summary.tsx` |
| 4 · Progreso | `src/app/(tabs)/progress.tsx` |
| 4b · Detalle de ejercicio | `src/app/progress/exercise/[id].tsx` |
| 4c · Mapa de fuerza | `src/app/progress/map.tsx` |
| 4d · Detalle de músculo | `src/app/progress/muscle/[id].tsx` |
| 5 · Rutinas | `src/app/(tabs)/routines.tsx` |
| 5b · Detalle de rutina | `src/app/routines/[id].tsx` |
| 5c · Editar rutina | `src/app/routines/edit.tsx` |
| 5d · Agregar ejercicio | `src/app/exercise/pick.tsx` |
| 5e · Cómo se hace | `src/app/exercise/[id].tsx` |
| 6 · Perfil y ajustes | `src/app/(tabs)/profile.tsx` |
| 7a · Entreno completo | `src/app/rewards/complete.tsx` |
| 7b · Subiste de nivel | `src/app/rewards/level.tsx` |
| 7c · Logros | `src/app/achievements.tsx` |

Pantallas sin frame en Figma, hechas con los mismos componentes: editar perfil, recordatorio, tus datos (respaldo/importar), sobre Brio, estadísticas de prueba (oculta) y crear ejercicio propio.

### Diferencias que quedan con Figma

- **Entrada al mapa de fuerza:** Figma no muestra desde dónde se abre; Progreso tiene una fila "Mapa de fuerza".
- **Figura del mapa:** SVG propio que imita la silueta de Figma (los vectores originales no se pudieron exportar).
- **Confeti:** animación propia; no hay archivo Lottie en el diseño.
- **1a:** en Figma las opciones se salen por la derecha (el frame de opciones mide 390); aquí respetan el margen como en 1c.
- **Nombre en "Hola, …":** la encuesta no lo pide; se escribe en Perfil.
- **Fotos de ejercicios (pedido explícito, no está en Figma):** en 5e la animación reemplaza el recuadro "GIF © Gym visual · requiere licencia", y hay miniatura del ejercicio en 5b (en lugar del número de color), 5c, 5d, la sesión, el resumen, 7a, Progreso, 4b, 4d y el récord del inicio. Tocarla abre "Cómo se hace". Componentes: `features/exercises/ExerciseThumb`, `ExerciseLink`, `ExerciseAnimation`.
- **Web:** los toques del mapa usan `onPress` de react-native-svg, que en navegador muestra un aviso; en el teléfono funciona.

## Movimiento (`src/ui/motion`)

| Pieza | Uso |
|---|---|
| `Appear` | Entrada en cascada (fade + subida con resorte) de cada sección; `index` da el retraso |
| `PressableScale` | Rebote al tocar más vibración ligera; lo usan `Button`, `Card`, `Chip` y `ListRow` |
| `AnimatedNumber` | Cifras que cuentan hasta su valor (volumen, llama, series) |
| `ProgressRing` / `AnimatedBar` | Anillo y barra que se llenan con resorte (semana, descanso, nivel, medallas) |
| `BrioAlive` | Brio respira y se balancea; salta cuando cambia `cheer` (al elegir en la encuesta, al reaccionar en la sesión, en celebraciones) |
| `ReorderList` | Reordenar arrastrando el agarre ⋮ (rutinas y ejercicios) |
| `toast()` | Confirmación breve arriba ("Rutina guardada") |
| `GlowBackground` | Brillo radial que respira detrás de Brio y avatares |
| `SpeechBubble` | Burbuja de Brio con la frase del día o un consejo |
| `ExercisePhoto` | Foto del ejercicio como fondo de tarjeta, con degradado ("Hoy toca", rutinas) |

Regla de contenido: **solo datos reales**. Nada de "—", ceros ni "próximamente". Una sección sin datos se oculta, y una pantalla vacía usa `EmptyState`.

## Fondos y bordes de scroll

- `ScreenBackground`: manchas muy tenues (opacidad 0,06–0,10) de amarillo, cielo y coral detrás de cada pantalla, que derivan lentamente. Cada pestaña tiene su composición (`Screen background="home|routines|progress|profile"`).
- `EdgeFade`: degradado del color de fondo en el borde superior e inferior del área con scroll (y sobre el botón fijo o la barra de pestañas), para que el contenido se difumine en vez de cortarse. La barra de pestañas usa el mismo color de fondo y no tiene borde superior.

## Campos numéricos

- `NumberField`: todo número editable (edad, altura, peso, series, reps, % de grasa, descanso) se puede escribir con el teclado además de los botones − / + y los chips. Acepta coma o punto, se ajusta a su rango y vuelve al valor anterior si el texto no es un número (`parseNumber` en `ui/components/parse.ts`). En iOS, una barra con "Listo" cierra el teclado numérico.
- `TimeField`: la hora del recordatorio acepta "7:30", "1930" o "6:30 pm" (`parseTime`).
- Los pesos se escriben en la unidad del perfil (kg o lb) y se guardan en kg (`kgToDisplay` / `displayToKg`).
