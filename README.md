# mae-mia

App personal y familiar para juegos sencillos (bingo), sorteos, amigo invisible y más. Pensada para usarse sobre todo en el móvil, compartiendo un enlace.

## Stack

Decisión documentada en [`docs/STACK.md`](docs/STACK.md).

Resumen:

- **SvelteKit 2 + Svelte 5 + TypeScript** — app web completa
- **Tailwind CSS** — UI móvil-first
- **PWA** — instalable desde el navegador
- **Drizzle + SQLite/Turso** — datos
- **Better Auth** — acceso por invitación / magic link
- **WebSockets o SSE** — salas en tiempo real
- **Cloudflare o Vercel** — despliegue

## Estado

Elección de stack hecha. Siguiente paso: scaffold del proyecto y primera actividad (bingo).
