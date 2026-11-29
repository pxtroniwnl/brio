# 0002 · SQLite local con Drizzle

- **Estado:** aceptada (29 nov 2026)
- **Contexto:** sin backend; los datos viven en el teléfono y deben sobrevivir a que el sistema mate la app. Hay que poder cambiar el esquema en cada fase.
- **Decisión:** `expo-sqlite` con Drizzle ORM. Esquema tipado en `src/persistence/db/schema.ts`, migraciones SQL generadas con drizzle-kit y empaquetadas (Babel inline-import + `sql` en Metro). Se usa la API síncrona en los repos: las consultas son pequeñas y simplifica la UI.
- **Consecuencias:** tipos de filas gratis y migraciones versionadas. Solo los repos tocan Drizzle (regla de ESLint). Si alguna consulta se vuelve lenta (historial grande, mapa de fuerza), se pasa ese repo a la API asíncrona. En web hay que esperar a que cargue el worker de SQLite antes de la primera consulta (`useDatabase`).
