# mae-mia

Herramientas personales en el móvil: **bingo**, **sorteos** y **americanos de pádel**.

## Stack

Decisión en [`docs/STACK.md`](docs/STACK.md).

- **SvelteKit + Svelte 5 + TypeScript** (estático)
- **Tailwind CSS**
- **PWA** instalable / offline
- Estado en el dispositivo (`localStorage`)
- **Sin** base de datos, auth ni tiempo real

## Desarrollo

```sh
npm install
npm run dev
```

Build estático:

```sh
npm run build
npm run preview
```

La carpeta de salida es **`build`** (no `public`). En Vercel ya está definido en [`vercel.json`](vercel.json). Si el proyecto se creó a mano, en Settings → Build & Development pon **Output Directory** = `build` (o Framework Preset = Other y deja que lea el `vercel.json`).

## Mini-apps

- **Bingo** (`/bingo`): bolsa 1–90, últimas 3 bolas, tablero, voz en español
- **Sorteo** (`/sorteo`): N ganadores entre un mínimo y un máximo
- **Americanos** (`/americanos`): pádel por parejas, calendario, resultados, clasificación oculta y PDF al final
