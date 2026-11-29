# 0004 · Reglas del PRD como funciones puras

- **Estado:** aceptada (29 nov 2026)
- **Contexto:** los números del PRD (mínimo de series, llama, rachas, Epley, umbrales del mapa) son supuestos que se van a ajustar tras probar con testers.
- **Decisión:** toda regla con números vive en `src/domain` como función pura con pruebas Jest. `domain` no importa React, Expo ni otras capas (regla de ESLint). Lo derivable no se guarda: por ejemplo, "entreno válido" se calcula, no es una columna.
- **Consecuencias:** cambiar un número es cambiar una constante y su prueba. Las pantallas no duplican lógica.
