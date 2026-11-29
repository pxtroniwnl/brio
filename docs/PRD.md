# PRD: MVP de Brio

29 nov 2026 · Alejandro Patron Montero

## Resumen

El MVP de Brio es una app móvil gratuita, para iOS y Android, que logra que la gente siga anotando sus entrenos después de la primera semana. Funciona sin internet, sin cuentas y sin costo de servidores ni IA.

- **Problema:** quien va al gym deja de registrar a los pocos días porque anotar es lento y aburrido, y las apps cobran cuando pasas de 3 rutinas.
- **Propuesta:** registrar una serie con un toque, una mascota (Brio, una llama) que reacciona a lo que haces, racha semanal que respeta el descanso, más una racha diaria para quien quiere el reto y un mapa de fuerza que muestra tu progreso por músculo.
- **Para quién:** principiantes y personas con experiencia; una encuesta inicial adapta la app a cada uno.
- **Objetivo del MVP:** que al menos 3 de 5 testers sigan registrando en la semana 4. Si eso pasa, la idea vale la pena seguir construyéndola.

Fuentes: validación, recompensas y animaciones y el diseño en Figma. Los supuestos van marcados con [S].

## Alcance del MVP

El MVP cubre los tres flujos del prototipo (Primer uso, Día a día, Progreso) y nada más. "Debe" bloquea el lanzamiento a testers; "Debería" entra si cabe sin retrasar; "Fuera" espera a una versión posterior.

| Área | Debe (MVP) | Debería | Fuera del MVP |
|---|---|---|---|
| Primer uso | Portada y encuesta de 4 pasos: objetivo, experiencia, días por semana (2 a 6), sexo, edad y peso | Hora habitual de gym en la encuesta | Crear cuenta o iniciar sesión |
| Entrenar | Sesión en curso, "repetir última sesión", serie igual a la anterior con un toque, temporizador de descanso, resumen al terminar | Notas por serie, editar una sesión pasada | Superseries, calentamiento automático |
| Rutinas | Rutinas ilimitadas: crear, editar, ordenar, borrar | Duplicar rutina | Rutinas generadas por IA, planes de pago |
| Ejercicios | Biblioteca con nombre, músculos y pasos en español (dataset con licencia MIT), ejercicios propios ilimitados | Buscar por músculo o equipo | Animaciones GIF de Gym visual, hasta tener licencia |
| Progreso | Historial, progreso por ejercicio (mejor marca, 1RM estimado, volumen, tendencia), mapa de fuerza y detalle de músculo | Resumen semanal de Brio | Gráficas de medidas corporales, fotos |
| Recompensas | Llama (XP), 6 niveles de Brio, racha semanal con comodín, racha diaria de días entrenados, récords, medallas, celebraciones | Logros secretos | Accesorios de pago, tienda |
| Brio | 4 estados animados, frases por reglas (20 a 30 por situación), notificación local a la hora de gym | Aprender la hora sola a partir del historial | Chat con IA, coach generativo |
| Datos | Todo en el teléfono, exportar e importar respaldo en un archivo, importar historial CSV de Hevy o Strong | Aviso de sesiones duplicadas al importar | Nube, sincronización entre teléfonos |
| Social | Nada | Compartir imagen del resumen | Amigos, ranking, comparación pública |
| Apariencia | Estilo oscuro, fuente Figtree, sonido apagado por defecto | Reducir movimiento según el sistema | Modo claro, reloj inteligente |

## Historias de usuario

Son 13 historias, agrupadas por flujo. Cada una tiene los criterios que debe cumplir para darse por terminada.

### Primer uso

1. Como persona nueva, quiero responder una encuesta corta para que la app se ajuste a mí.
   - La encuesta tiene 4 pasos y se completa en menos de 90 segundos.
   - Guarda objetivo, experiencia, meta de días por semana (2 a 6), sexo, edad y peso.
   - Sexo, edad y peso son obligatorios porque el mapa de fuerza los necesita. La pantalla explica para qué se piden y que nunca salen del teléfono.
   - Todo se puede cambiar después en Perfil.
2. Como persona nueva, quiero empezar a entrenar sin crear una rutina primero.
   - Desde el inicio vacío hay un botón "Entrenar ahora" que abre una sesión libre.
   - Al terminar, la app ofrece guardar esa sesión como rutina.

### Día a día

3. Como persona que entrena, quiero repetir mi última sesión con un toque.
   - El inicio muestra "Repetir: Pierna (martes)" con los ejercicios y pesos de la vez anterior.
   - Cada serie viene precargada con el peso y las reps anteriores.
4. Como persona que entrena, quiero anotar una serie en un toque.
   - Tocar el check guarda la serie tal como está precargada.
   - Cambiar peso o reps toma 2 toques como máximo con el selector numérico.
   - Funciona sin internet y con la pantalla en modo oscuro.
5. Como persona que entrena, quiero un temporizador de descanso que arranque solo.
   - Arranca al marcar una serie, con un tiempo por defecto por ejercicio que se puede cambiar.
   - Vibra al llegar a 0 aunque la app esté en segundo plano.
6. Como persona que entrena, quiero ver un resumen al terminar.
   - Muestra duración, series, volumen total, récords y llama ganada.
   - Brio muestra 2 o 3 frases elegidas por reglas y una sugerencia para la próxima vez.
7. Como persona que entrena, quiero que Brio me recuerde ir al gym.
   - Una notificación local llega a la hora elegida, solo los días que faltan para la meta semanal.
   - Máximo 1 por día; se puede apagar.

### Rutinas y ejercicios

8. Como persona con varias rutinas, quiero crear todas las que necesite sin pagar.
   - No hay límite de rutinas ni de ejercicios propios.
9. Como principiante, quiero ver cómo se hace un ejercicio.
   - El detalle muestra músculos trabajados, equipo y pasos en español.
   - Donde iría la animación hay una ilustración estática del músculo hasta tener licencia.

### Progreso

10. Como persona que entrena, quiero saber si voy subiendo, estancado o bajando en un ejercicio.
    - El detalle de ejercicio muestra mejor marca, 1RM estimado, volumen por semana y una etiqueta de tendencia (reglas en la sección del mapa de fuerza).
11. Como persona que entrena, quiero ver mi fuerza por músculo en un mapa del cuerpo.
    - Frente y espalda, cada músculo coloreado por nivel; tocar uno abre su detalle.
12. Como persona que entrena, quiero no perder mis datos si cambio de teléfono.
    - Exportar crea un archivo con todo el historial; importar lo restaura completo.
    - La app recuerda exportar una vez al mes.
13. Como persona que viene de Hevy o Strong, quiero traer mi historial para no empezar de cero.
    - Importar acepta el CSV que exportan Hevy y Strong y muestra cuántas sesiones y ejercicios se van a traer antes de confirmar.
    - Los ejercicios con nombre conocido se emparejan con la biblioteca; los demás se crean como ejercicios propios.
    - El historial importado calcula récords y mapa de fuerza, pero no da llama ni cuenta para rachas pasadas.
    - Si una sesión ya existe (misma fecha y ejercicios), se avisa y no se duplica.

## Reglas de recompensas

Brio premia lo que pasa en el gym, nunca el tiempo en la app, y perder una racha no quita nada. Los valores salen del documento de recompensas; aquí quedan como reglas que el código debe cumplir.

### Definiciones

- **Entreno válido:** una sesión terminada con al menos 3 series marcadas [S]. Las sesiones con menos no suman llama ni cuentan para la racha, pero sí se guardan.
- **Semana:** de lunes 00:00 a domingo 23:59, en la hora del teléfono.
- **Día de entreno:** un día con al menos un entreno válido. Dos entrenos el mismo día cuentan como uno para la meta.

### Llama (XP)

| Acción | Llama | Límite |
|---|---|---|
| Terminar un entreno válido | 50 | 1 por día |
| Cada serie marcada | 2 | 40 por entreno |
| Cumplir la meta de la semana | 150 | 1 por semana |
| Récord personal | 75 | 3 por entreno |
| Un músculo sube de nivel en el mapa | 100 | Sin límite |
| Volver tras 14 días o más sin entrenar | 60 | 1 por regreso |

- La llama nunca baja. Editar o borrar una sesión pasada recalcula récords y mapa, pero no resta llama ya ganada [S], para no castigar correcciones.

### Niveles de Brio

| Nivel | Nombre | Llama total | Desbloquea |
|---|---|---|---|
| 1 | Chispa | 0 | Brio básico |
| 2 | Fosforito | 500 | Banda en la frente |
| 3 | Fogata | 1.500 | Brio levanta mancuerna en la sesión |
| 4 | Hoguera | 3.500 | Sombrero vueltiao dorado |
| 5 | Volcán | 7.000 | Fondo de celebración propio |
| 6 | Sol | 12.000 | Aura y frases de entrenador |

Con 3 entrenos por semana se llega a Fogata en unas 5 semanas y a Sol en unos 7 meses.

### Racha semanal y comodín

1. La meta es la que eligió la persona (2 a 6 días). Cambiarla aplica desde la semana siguiente.
2. Al cerrar la semana: si llegó a la meta, la racha suma 1. Si no, se usa un comodín si hay; si no hay, la racha vuelve a 0.
3. Se gana 1 comodín por cada 8 semanas cumplidas, con un máximo de 2 guardados [S]. Se usa solo y Brio lo avisa: "Te guardé la racha con el comodín".
4. Hitos con celebración: 4, 8, 12, 26 y 52 semanas.
5. Racha rota: Brio pasa a "Te extraña" y ofrece volver. No se pierde llama, nivel ni medallas.

### Racha diaria

La racha diaria cuenta días seguidos con al menos un entreno válido. Es un reto extra para quien lo quiera; la racha semanal sigue siendo la principal.

1. Suma 1 cada día con un entreno válido. Un día sin entreno la rompe.
2. El comodín no protege la racha diaria [S].
3. Hitos con celebración de intensidad "logro": 7, 30, 100 y 365 días; suman 50 de llama cada uno [S].
4. Brio nunca avisa "vas a perder tu racha diaria" ni manda notificaciones por ella; solo la celebra. Así no empuja a entrenar cansado o lesionado.
5. Racha rota: no se pierde nada, y la mejor racha diaria queda guardada como récord personal.

El inicio muestra la racha semanal con el anillo de la semana, y la diaria en pequeño al lado.

### Récords

- Hay récord cuando una serie supera el mejor peso hecho con esas mismas reps, o el mejor 1RM estimado del ejercicio.
- 1RM estimado (Epley): peso × (1 + reps / 30). Solo se calcula con series de 1 a 12 reps [S], porque con más reps la fórmula exagera.
- La primera vez que se hace un ejercicio marca la base y no cuenta como récord.
- El récord se marca en la serie al instante (insignia coral) y se celebra al terminar la sesión.

### Medallas

| Familia | Mide | Bronce / Plata / Oro |
|---|---|---|
| Constancia | Semanas seguidas cumplidas | 4 / 12 / 52 |
| Fuerza | Sentadilla, peso muerto o press de banca respecto a tu peso | 0,75× / 1× / 1,5× |
| Explorador | Ejercicios distintos hechos | 10 / 25 / 50 |
| Equilibrio | Músculos en Intermedio o más | 5 / 10 / 15 |
| Volumen | Toneladas totales levantadas | 10 / 100 / 500 t |

### Estados de Brio y frases

| Estado | Cuándo aparece |
|---|---|
| Feliz | Inicio normal, semana en curso |
| Con ganas | Día de entreno y durante la sesión |
| Orgulloso | Récord, fin de entreno, meta cumplida, subida de nivel |
| Te extraña | 8 días o más sin entrenar |

- Las frases salen de un banco por situación (récord, racha, estancamiento, regreso, fin de sesión, meta cumplida), con 20 a 30 variantes cada una.
- No se repite una frase hasta haber usado al menos 10 de su grupo.
- Tono: segunda persona, frases cortas, cálido con un guiño colombiano sutil. Nunca regaña ni culpa.
- Celebración proporcional: solo los hitos (fin de entreno, meta semanal, subida de nivel, medalla) llevan confeti.

## Reglas del mapa de fuerza

Cada músculo toma el nivel de su mejor ejercicio, medido como 1RM estimado dividido por tu peso corporal y comparado con estándares de tu sexo, ajustados por edad. Todo se calcula en el teléfono, sin IA.

### Cálculo paso a paso

1. **1RM por ejercicio:** el mejor 1RM estimado (Epley) de las últimas 6 semanas, con series de 1 a 12 reps. En ejercicios con peso corporal (dominadas, fondos) se usa peso corporal + lastre.
2. **Fuerza relativa:** 1RM dividido por el peso corporal registrado más reciente.
3. **Ajuste por edad:** la fuerza relativa se multiplica por un factor de edad. Propuesta: 1,0 entre 18 y 39 años, y 1% más por cada año desde los 40 [S].
4. **Nivel del ejercicio:** se compara con la tabla de estándares de abajo.
5. **Nivel del músculo:** el mejor entre sus ejercicios. Si el músculo es primario cuenta el nivel completo; si es secundario, cuenta la mitad de los puntos (escala de 1 a 4, ver fórmula).

$$\text{puntos}_{músculo} = \max_{e}\left( w_{e} \cdot \text{puntos}_{e} \right), \quad w_{e} = 1 \text{ (primario)},\ 0{,}5 \text{ (secundario)}$$

Puntos: Principiante 1, Intermedio 2, Avanzado 3, Élite 4, con valores intermedios según qué tan cerca está del siguiente umbral. El color del músculo es el del nivel entero alcanzado.

### Estándares iniciales (veces tu peso corporal)

**Verificado el 29 nov 2026:** la app usa las tablas de Strength Level (comunidad completa, ~7 M levantamientos), que reemplazan los valores aproximados de abajo. Fuente y tabla completa de 22 ejercicios en `src/domain/strength.ts` y [ADR 0006](adr/0006-estandares-strength-level.md). Debajo del umbral de Intermedio el nivel es Principiante.

| Ejercicio | Hombres: Intermedio / Avanzado / Élite | Mujeres: Intermedio / Avanzado / Élite |
|---|---|---|
| Sentadilla (antes, de memoria) | 1,25 / 1,75 / 2,5 | 0,9 / 1,25 / 1,75 |
| Sentadilla (Strength Level) | 1,75 / 2,25 / 2,75 | 1,25 / 1,75 / 2,25 |
| Peso muerto | 1,5 / 2,0 / 2,75 | 1,1 / 1,6 / 2,2 |
| Press de banca | 1,0 / 1,5 / 2,0 | 0,6 / 0,9 / 1,25 |
| Press militar | 0,65 / 0,9 / 1,2 | 0,4 / 0,6 / 0,8 |

El MVP trae estándares para unos 25 ejercicios básicos [S]. Los demás ejercicios muestran progreso y tendencia en su detalle, pero no colorean el mapa.

### Colores y estados

| Estado | Color | Regla |
|---|---|---|
| Sin datos | Gris #333333 | Nunca entrenado con un ejercicio que tenga estándar |
| Principiante | Cielo #B7DDF2 | Debajo de Intermedio |
| Intermedio | Amarillo #FFE391 | Umbral 1 |
| Avanzado | Naranja #FF9F5A | Umbral 2 |
| Élite | Coral #FF5E5C | Umbral 3 |
| Atenuado | Mismo color al 40% | 4 semanas o más sin entrenar ese músculo; conserva su último nivel |

### Reglas adicionales

- **Subida de nivel:** suma 100 de llama y anima el músculo. Se premia una sola vez por nivel y músculo, aunque baje y vuelva a subir [S].
- **Peso al día:** sexo, edad y peso son obligatorios en la encuesta. Al registrar un peso nuevo en Perfil, el mapa se recalcula; la app pide actualizarlo una vez al mes.
- **Privado:** el nivel solo lo ve la persona; nunca hay comparación con otros usuarios.

### Tendencia por ejercicio

Compara el mejor 1RM estimado de las últimas 3 semanas con el de las 3 anteriores [S].

| Etiqueta | Regla |
|---|---|
| Subiendo | Más de 2,5% arriba |
| Estancado | Entre -2,5% y +2,5% |
| Bajando | Más de 2,5% abajo |
| Pocos datos | Menos de 2 sesiones en alguna de las dos ventanas |

## Métricas de éxito

La métrica que decide es la retención en la semana 4: si 3 de 5 testers siguen registrando, se sigue construyendo. Las demás explican por qué sí o por qué no.

| Métrica | Meta | Cómo se mide |
|---|---|---|
| Siguen registrando en la semana 4 | 3 de 5 testers o más | Al menos 1 entreno válido en la semana 4 |
| Semanas cumplidas | 60% o más de las semanas | Semanas con la meta cumplida ÷ semanas desde la instalación |
| Tiempo para anotar una serie | 3 segundos o menos | Desde que termina el descanso hasta el check, medido en la app |
| Encuesta inicial completada | 5 de 5 | Personas que llegan al inicio después de la encuesta |
| Uso de "repetir última sesión" | 50% o más de las sesiones | Sesiones iniciadas desde ese botón |
| Visitas al mapa de fuerza | 1 o más por semana por tester | Aperturas de la pantalla Progreso |
| Fallos que cierran la app | 0 en la última semana | Reporte de errores o lo que cuenten los testers |

Como no hay servidor, la app guarda estos contadores en el teléfono y los muestra en una pantalla oculta de "Estadísticas de prueba" [S]. Cada tester manda una captura al final de cada semana.

## Plan de prueba del prototipo

Antes de programar, 5 personas del gym usan el prototipo de Figma en el celular, 20 minutos cada una. Buscamos dónde se confunden, no si les gusta.

### Quiénes y cómo

- **Personas:** 2 principiantes (menos de 1 año), 2 intermedias (1 a 3 años) y 1 avanzada. Al menos 2 mujeres, para probar el mapa con los estándares de ambos sexos.
- **Dónde:** en el gym, antes o después de entrenar, con el prototipo abierto en la app de Figma (modo Present).
- **Cómo:** se le pide que piense en voz alta, no se le ayuda y se anota dónde duda. Si algo no responde en Figma (por ejemplo, escribir un peso), se pregunta "¿dónde tocarías?".
- **Cuándo:** apenas se pueda: el prototipo ya está listo en Figma. Los testers son amigos del gym.

### Tareas

| # | Tarea | Éxito si… |
|---|---|---|
| 1 | "Acabas de bajar la app. Configúrala." | Termina la encuesta sin preguntar nada |
| 2 | "Hoy repites lo del martes. Empieza." | Encuentra "Repetir última sesión" en menos de 10 s |
| 3 | "Hiciste la serie igual que la vez pasada. Anótala." | Toca el check sin cambiar nada |
| 4 | "Esta vez subiste 2,5 kg. Anótalo." | Encuentra cómo cambiar el peso en 2 toques |
| 5 | "Termina el entreno. ¿Qué te dice Brio?" | Entiende el resumen y la llama ganada |
| 6 | "¿Cómo vas en press de banca?" | Llega al detalle del ejercicio y lee la tendencia |
| 7 | "¿Cuál es tu músculo más fuerte? ¿Qué significa el color?" | Lo explica con sus palabras |
| 8 | "Nunca has hecho hip thrust. Mira cómo se hace." | Encuentra los pasos del ejercicio |

### Preguntas al final

1. ¿Qué fue lo más confuso?
2. ¿Qué crees que es Brio y qué hace?
3. ¿Te verías anotando con esto dentro de un mes? ¿Por qué?
4. ¿La racha semanal te motiva o te da igual?
5. ¿Qué te haría dejar de usarla?

### Cómo decidir

- Una tarea que fallan 2 de 5 personas o más se rediseña antes de programar.
- Una confusión de 1 sola persona se anota y se revisa en la prueba con la app real.
- Si 3 de 5 o más dicen que no se verían anotando en un mes, se revisa el bucle de enganche antes de seguir.
- Cada sesión se anota en una tabla: persona, tarea, éxito sí o no, segundos y cita textual.

## Decisión técnica

React Native con Expo y una base SQLite en el teléfono: una sola base de código sirve para iOS y Android, cuesta 0 USD y se prueba en iPhone con Expo Go sin pagar la cuenta de Apple. Confirmado el 29 de noviembre.

| Criterio | React Native + Expo (elegido) | Flutter |
|---|---|---|
| Lenguaje | TypeScript | Dart |
| Probar en iPhone sin pagar Apple | Sí, con Expo Go, si no usas módulos nativos extra | No; necesita una Mac o la cuenta de Apple |
| Animaciones de Brio | Lottie (incluido en Expo Go) | Lottie o Rive |
| Mapa del cuerpo | SVG con react-native-svg | CustomPainter o SVG |
| Rendimiento para esta app | Suficiente | Algo mejor en animaciones pesadas |

### Piezas propuestas

- **Datos:** expo-sqlite con Drizzle ORM. Tablas: perfil, ejercicio, rutina, ejercicio_de_rutina, sesión, serie, récord, logro, estado_de_recompensas.
- **Estado de pantalla:** Zustand.
- **Respaldo:** exportar a un archivo JSON con expo-file-system y expo-sharing; importar lo reemplaza todo tras confirmar. Aparte, un lector de CSV para Hevy y Strong.
- **Avisos:** notificaciones locales con expo-notifications, sin servidor.
- **Animaciones y vibración:** Lottie para Brio y confeti, Reanimated para microinteracciones, expo-haptics para vibraciones.
- **Ejercicios:** un script que toma del dataset solo el texto en español y lo empaqueta en la app. Las animaciones GIF quedan fuera hasta tener licencia.
- **Reglas en código puro:** llama, racha, récords, mapa y tendencia van en funciones sin pantalla, con pruebas automáticas, para poder cambiar los números sin romper nada.
- **Repositorio:** github.com/pxtroniwnl/brio.

### Costos

- Desarrollo y prueba con testers: 0 USD (Expo Go en iPhone, instalación directa del APK en Android).
- Publicar en tiendas, más adelante: unos 25 USD una vez en Google Play y unos 99 USD al año en Apple [S: verificar antes de publicar].

## Riesgos y preguntas abiertas

El mayor riesgo es que el mapa de fuerza dé niveles injustos porque los estándares aún no están verificados. Lo demás se resuelve con la prueba del prototipo.

| Riesgo | Qué pasa si ocurre | Plan |
|---|---|---|
| Estándares de fuerza mal calibrados | Alguien se ve "Principiante" tras años entrenando y se desanima | Verificar con una fuente publicada y probar con los 5 testers |
| Sin animaciones de ejercicios | Los principiantes no entienden cómo hacer un ejercicio | Pasos en texto e ilustración del músculo; pedir precio de licencia a Gym visual |
| Datos solo en el teléfono | Si lo pierde sin respaldo, pierde todo | Recordatorio mensual de exportar |
| Frases repetitivas | Brio se vuelve ruido | 20 a 30 variantes por situación y regla de no repetir |
| Alcance grande para una persona | El MVP tarda meses | Construir por fases: registro, luego recompensas, luego mapa |

### Decisiones del 29 de noviembre

| Tema | Decisión |
|---|---|
| Racha diaria | Solo cuenta días entrenados |
| Stack | React Native + Expo |
| Importar Hevy o Strong | Entra al MVP |
| Comodines guardados | Máximo 2 |
| Sexo, edad y peso | Obligatorios en la encuesta |
| Encuesta | Se siguen los 5 pasos de Figma; "Saltar" solo en recordatorio; sin "Prefiero no decir" |
| Testers | 5 amigos del gym, apenas se pueda |
| Repositorio | github.com/pxtroniwnl/brio |

### Pendiente

- [ ] ¿Un entreno válido es de al menos 3 series, o prefieres otro mínimo? Mientras no digas otra cosa, quedan 3.
