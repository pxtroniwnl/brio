# 0001 · Expo + expo-router

- **Estado:** aceptada (29 nov 2026)
- **Contexto:** una sola persona construye para iOS y Android, sin pagar la cuenta de Apple para probar. El PRD ya eligió React Native + Expo.
- **Decisión:** Expo SDK 58 con TypeScript estricto y expo-router (rutas por archivo en `src/app`). Solo módulos incluidos en Expo Go, para probar con la app Expo Go sin builds nativos.
- **Consecuencias:** navegación declarativa y `Stack.Protected` para separar encuesta y app. Si se necesita un módulo nativo fuera de Expo Go habrá que pasar a development builds (EAS); se documentará en un ADR nuevo.
