# 0007 · Llama como libro contable, el resto derivado

- **Estado:** aceptada (29 nov 2026)
- **Contexto:** el PRD dice que la llama nunca baja aunque se editen o borren sesiones, pero récords, rachas y mapa sí se recalculan.
- **Decisión:** cada pago de llama se guarda en `llama_event` al cerrar el entreno (una sola vez por sesión, marcado en `kv`). Récords, rachas, comodines, medallas, tendencia y mapa se calculan al vuelo desde el historial con funciones puras. Importar de Hevy/Strong marca esas sesiones como liquidadas y los niveles de músculo actuales como pagados, para que no generen llama.
- **Consecuencias:** cambiar una regla (p. ej. el mínimo de series) cambia rachas y récords al instante sin migrar datos; la llama ya ganada queda intacta.
