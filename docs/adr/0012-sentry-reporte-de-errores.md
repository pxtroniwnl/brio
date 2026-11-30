# 0012 · Reporte de errores con Sentry en las builds de prueba

- **Estado:** aceptada (30 nov 2026).
- **Contexto:** antes de la prueba con 5 testers (iPhone por TestFlight, Android por APK), hay que enterarse de los fallos sin depender de que cada tester los cuente. Hasta ahora la regla era "nada sale del teléfono".
- **Decisión:**
  - `@sentry/react-native` (plan gratis) solo para errores. Se activa únicamente en builds de release que tengan `EXPO_PUBLIC_SENTRY_DSN`; en desarrollo y en la web no hace nada (`features/monitoring/sentry.ts`).
  - Sin datos personales:
    - `sendDefaultPii: false`;
    - sin capturas, sin jerarquía de vistas, sin replays y sin trazas de rendimiento;
    - las migas de pan se limitan a navegación y ciclo de vida, para que no viaje texto escrito.
  - Un `ErrorBoundary` global muestra a Brio con "Reintentar" en vez de una pantalla en blanco, y reporta el error.
  - Los source maps se suben en EAS Build con `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` y `SENTRY_PROJECT` como variables de EAS ([docs/release.md](../release.md)).
- **Consecuencias:**
  - Los entrenos, el cuerpo y el perfil siguen sin salir del teléfono. Solo sale el reporte técnico del error. La pantalla "Sobre Brio" y el README lo dicen.
  - El bundle crece ~2 MB.
  - Si algún día hay analítica de uso, será otra decisión: esta ADR cubre solo errores.
