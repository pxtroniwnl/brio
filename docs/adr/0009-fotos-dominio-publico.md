# 0009 · Fotos de ejercicios de dominio público

- **Estado:** aceptada (29 nov 2026). Complementa [0005](0005-dataset-sin-media.md).
- **Contexto:** "Cómo se hace" no mostraba imagen y las listas no tenían vista previa. Los GIF del dataset de textos son © Gym visual y no tienen licencia para esta app.
- **Decisión:**
  - Usar las fotos de [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, 876 ejercicios, foto de inicio y de final).
  - `scripts/build-exercise-media.mts` empareja con `src/domain/mediaMatch.ts`, en este orden:
    1. Alias manuales para los ejercicios comunes y los de las plantillas.
    2. Nombre en inglés normalizado (conjunto de palabras, sinónimos de equipo).
    3. Mismo movimiento con otro equipo, marcado con `~` para que la app lo diga.
  - Resultado: 426 de 1.319 ejercicios.
  - Miniaturas (192 px, WebP, 1,4 MB) empaquetadas: funcionan sin internet.
  - La animación alterna las dos fotos y se carga de GitHub la primera vez; después queda en caché de disco (`expo-image`).
  - Sin foto, se muestra la figura del cuerpo con el músculo principal resaltado.
- **Consecuencias:**
  - ~68 % de los ejercicios (sobre todo variantes raras) muestran la figura del músculo y no una foto.
  - La animación son dos fotos, no video.
  - La primera vista de cada animación necesita internet.
  - free-exercise-db declara dominio público, pero sus fotos vienen de otro proyecto ([wrkout/exercises.json](https://github.com/wrkout/exercises.json)). Si alguien reclama derechos, se retiran regenerando sin esa fuente.
  - Con licencia de Gym visual, `getExerciseMedia` puede apuntar a sus GIF sin tocar las pantallas.
