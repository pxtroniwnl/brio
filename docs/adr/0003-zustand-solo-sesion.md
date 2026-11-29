# 0003 · Zustand solo para estado de flujo

- **Estado:** aceptada (29 nov 2026)
- **Contexto:** la sesión en curso cambia muchas veces por minuto y la comparten varias pantallas (sesión, buscador de ejercicios, inicio). El resto de datos ya está en SQLite.
- **Decisión:** Zustand para la sesión en curso y el borrador de la encuesta. Todo lo demás se lee de los repos al enfocar la pantalla. El store de sesión guarda una foto completa en SQLite tras cada cambio.
- **Consecuencias:** no hay caché global que invalidar. Guardar la sesión completa (borrar e insertar ejercicios y series) es O(series), trivial para un entreno; si algún día pesa, se cambia a actualizaciones por fila dentro de `sessionRepo` sin tocar la UI.
