# Reglas de negocio → código

Cada regla del [PRD](PRD.md) vive en una función pura de `src/domain`, con pruebas al lado (`*.test.ts`). Para cambiar un número, cambia la constante y su prueba; las pantallas no repiten lógica.

## Entreno y semana

| Regla del PRD | Dónde | Prueba |
|---|---|---|
| Entreno válido: sesión terminada con ≥ 3 series marcadas | `MIN_SETS_FOR_VALID_WORKOUT`, `isValidWorkout` en `workout.ts` | `domain.test.ts` |
| Volumen = Σ peso × reps de series marcadas | `sessionVolume` | `domain.test.ts` |
| 1RM Epley = peso × (1 + reps/30), solo 1–12 reps | `epley1RM` | `domain.test.ts` |
| Repetir última sesión con pesos y reps precargados | `repeatPlan` | `domain.test.ts` |
| Semana de lunes 00:00 a domingo 23:59, hora del teléfono | `weekStart` en `week.ts` | `domain.test.ts` |
| Dos entrenos el mismo día cuentan una vez | `trainedDaysThisWeek` | `domain.test.ts` |
| Resumen: duración, series, volumen y contra la vez pasada | `summarize` | `domain.test.ts` |

## Recompensas (`rewards.ts`)

| Regla del PRD | Dónde |
|---|---|
| Récord: supera el mejor peso con las mismas reps o el mejor 1RM; la primera vez no cuenta | `findRecords` |
| Llama: 50 por entreno válido (1/día), 2 por serie (máx. 40), 150 por meta semanal (1/semana), 75 por récord (máx. 3), 60 por volver tras 14+ días, 50 por hitos de racha diaria | `LLAMA`, `llamaForSession` |
| Subir de nivel un músculo: 100, una vez por nivel y músculo | `features/rewards/finish.ts` (`muscleLevelUps`) |
| La llama nunca baja | libro `llama_event`, [ADR 0007](adr/0007-llama-como-libro.md) |
| 6 niveles: Chispa 0, Fosforito 500, Fogata 1.500, Hoguera 3.500, Volcán 7.000, Sol 12.000 | `LEVELS`, `levelFor` |
| Racha semanal: +1 si cumple la meta; si no, gasta comodín o vuelve a 0 | `weeklyStreak` |
| 1 comodín cada 8 semanas cumplidas, máx. 2 | `WILDCARD_EVERY_WEEKS`, `MAX_WILDCARDS` |
| Hitos de racha semanal: 4, 8, 12, 26, 52 | `WEEK_MILESTONES` |
| Racha diaria: días seguidos con entreno válido; el comodín no la protege | `dailyStreak` |
| Hitos diarios: 7, 30, 100, 365 | `DAILY_MILESTONES` |

## Brio (`phrases.ts`)

| Regla del PRD | Dónde |
|---|---|
| Frases por situación (récord, racha, estancamiento, regreso, fin de sesión, meta cumplida), 20–30 cada una | `PHRASES` |
| No repetir una frase hasta usar 10 de su grupo | `NO_REPEAT_WINDOW`, `pickPhrase`; historial en `kv` vía `features/brio/say.ts` |
| Estados: Feliz, Con ganas, Orgulloso, Te extraña (8+ días sin entrenar) | `moodFor` en `src/app/(tabs)/index.tsx`, arte en `assets/brio/` |

## Progreso (`progress.ts`)

| Regla del PRD | Dónde |
|---|---|
| Tendencia: mejor 1RM de las últimas 3 semanas vs las 3 anteriores; ±2,5 %; "Pocos datos" con < 2 sesiones en alguna ventana | `trend` |
| Mejor marca, serie de 1RM, semanas sin mejorar | `bestMark`, `e1rmSeries`, `weeksWithoutImproving` |
| Sugerencia para la próxima vez | `nextSuggestion` |

## Mapa de fuerza (`strength.ts`)

| Regla del PRD | Dónde |
|---|---|
| Estándares por sexo: umbrales Intermedio / Avanzado / Élite (Strength Level, verificados) | `STANDARDS`, [ADR 0006](adr/0006-estandares-strength-level.md) |
| 1RM de las últimas 6 semanas ÷ peso corporal más reciente | `exerciseStrength` |
| Factor de edad: 1,0 de 18 a 39 años, +1 % por año desde los 40 | `ageFactor` |
| Puntos 1–4 con fracciones según cercanía al siguiente umbral | `points` |
| Músculo = máx(peso × puntos); primario 1, secundario 0,5 | `EXERCISE_MUSCLES`, `muscleStrength` |
| Atenuado al 40 % tras 4+ semanas sin entrenar, conserva el nivel | `muscleStrength` (`dimmed`) |
| Colores: gris, cielo, amarillo, naranja `#FF9F5A`, coral | `LEVEL_COLORS` en `ui/components/BodyMap.tsx` |

## Medallas (`medals.ts`)

| Familia | Bronce / Plata / Oro | Dónde |
|---|---|---|
| Constancia (semanas seguidas) | 4 / 12 / 52 | `bestWeeklyStreak` en `rewards.ts` |
| Fuerza (sentadilla, peso muerto o banca ÷ peso) | 0,75× / 1× / 1,5× | `medalValues` |
| Explorador (ejercicios distintos) | 10 / 25 / 50 | `medalValues` |
| Equilibrio (músculos en Intermedio+) | 5 / 10 / 15 | `medalValues` |
| Volumen (toneladas totales) | 10 / 100 / 500 | `medalValues` |

## Composición corporal (`bodyComposition.ts`, `bodyWeight.ts`)

| Regla | Dónde |
|---|---|
| IMC = kg / m² y categorías de la OMS | `bmi`, `bmiCategory` |
| % de grasa estimado con CUN-BAE e intervalo del 95 % (±1,96 × SEE por sexo) | `estimateBodyFat`, [ADR 0011](adr/0011-composicion-corporal-cun-bae.md) |
| Cambio de peso a 30 días y desde el inicio | `weightTrend` |
| El estimado y el IMC se guardan con cada registro; una medición reciente (30 días) lo reemplaza | `profileRepo.addBodyWeight`, `features/body/BodyCard.currentFat` |

## Importar (`csvImport.ts`)

| Regla del PRD | Dónde |
|---|---|
| Acepta el CSV de Hevy y de Strong; ignora series de calentamiento de Hevy | `parseWorkoutsCsv` |
| Muestra cuántas sesiones y ejercicios antes de confirmar | `previewCsvImport` en `features/profile/importCsv.ts` |
| Nombres conocidos se emparejan; los demás se crean como propios | alias + nombre en inglés del dataset |
| Sesión duplicada (misma fecha y ejercicios) se avisa y no se duplica | firma `minuto|ejercicios` |
| Cuenta para récords y mapa, no da llama ni rachas pasadas | sesiones `source = 'import'` marcadas como liquidadas |

## Supuestos que siguen abiertos

- Cambiar la meta semanal aplica de inmediato a todas las semanas (el PRD dice "desde la semana siguiente"): `weeklyStreak` usa la meta actual.
- Strong exporta en la unidad de su app; se asume kg.
- "Prefiero no decir" usa el promedio de los estándares de hombres y mujeres.
