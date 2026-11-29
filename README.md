# Brio

App gratuita de tracking de gym con Brio, una llamita que celebra lo que haces en el gym. Funciona sin internet, sin cuentas y sin servidores: todo queda en tu teléfono.

- Producto: [docs/PRD.md](docs/PRD.md)
- Arquitectura: [docs/architecture.md](docs/architecture.md) y [decisiones (ADR)](docs/adr/)
- Design system: [docs/design-system.md](docs/design-system.md) · diseño en Figma

## Correr la app

Requisitos: Node 22+ y la app **Expo Go** en el teléfono.

```bash
npm install
npx expo start --tunnel   # en WSL usa --tunnel; escanea el QR con Expo Go
```

## Comandos

| Comando | Para qué |
|---|---|
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint (incluye reglas de capas) |
| `npm test` | Pruebas de las reglas de dominio |
| `npm run db:generate` | Generar migración tras cambiar `src/persistence/db/schema.ts` |
| `npm run build:exercises -- <exercises.json>` | Regenerar la biblioteca de ejercicios desde el dataset |

## Licencias de terceros

Textos de ejercicios: [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) (MIT). La app no incluye imágenes ni animaciones de ese dataset (© Gym visual).
