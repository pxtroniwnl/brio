# 0008 · Diseño leído desde la vista pública de Figma

- **Estado:** aceptada (29 nov 2026)
- **Contexto:** el MCP de Figma (plan Starter) agotó su cuota tras pocas llamadas y el diseño debía replicarse igual.
- **Decisión:** capturar los 24 frames en modo prototipo a 2x y el componente Brio a 3x desde la vista pública del archivo; recortar los 4 estados de Brio quitando el fondo #121212 por relleno desde los bordes (los contornos #1A1A1A se conservan). Las capturas quedan en `design/` (ignorado en git) como referencia.
- **Consecuencias:** Brio es PNG (no vector) a ~500 px de ancho, suficiente para el tamaño máximo en pantalla (224 pt). Si el plan de Figma sube, conviene exportar el SVG original y la figura del mapa.
