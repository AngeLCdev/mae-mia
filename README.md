# mae-mia

Herramientas personales en el móvil. Empieza como **cantor de bolas del bingo** (cartones físicos); luego sorteos y más.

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

## Bingo (v1)

- Bolsa **1–90**
- Últimas 3 bolas a la vista
- Tablero de salidas / pendientes
- Voz en español: nombre + dígitos (p. ej. 25 → «veinticinco, dos, cinco»)
- Deshacer, reiniciar, voz on/off
- La partida se guarda en `localStorage`
