# 0005 · Biblioteca de ejercicios: solo texto

- **Estado:** aceptada (29 nov 2026)
- **Contexto:** [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) trae 1.324 ejercicios con pasos en 10 idiomas. Su LICENSE dice que el MIT cubre el texto y la estructura, **no** las imágenes ni los GIF, que son © Gym visual y requieren licencia propia.
- **Decisión:** `scripts/build-exercises.mts` genera `src/persistence/exercises.es.json` con id, nombre, músculo objetivo, secundarios, zona, equipo y pasos en español. No copia `image`, `gif_url`, `media_id` ni `attribution`. Quita duplicados de ángulo de cámara ("back/side pov"). Traduce músculos, zonas y equipo con tablas fijas y da nombre en español a ~40 ejercicios comunes; el resto queda con el nombre en inglés del dataset.
- **Consecuencias:** ≈ 900 KB dentro del bundle, búsqueda instantánea sin red. Pendiente: traducir más nombres y, cuando haya licencia de Gym visual, agregar medios en un ADR nuevo. Para regenerar: descargar `data/exercises.json` y correr `npm run build:exercises -- <ruta>`.
