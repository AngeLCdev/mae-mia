# Decisión de stack — mae-mia

App personal/familiar (juegos sencillos tipo bingo, sorteos, amigo invisible). Uso principal en móvil. Se irá ampliando con el tiempo.

## Decisión

**Web app móvil-first (PWA) con SvelteKit**, no app nativa.

| Capa | Elección | Por qué |
| --- | --- | --- |
| Framework | **SvelteKit 2 + Svelte 5 + TypeScript** | UI reactiva ligera, buen DX, menos JS en el móvil, rutas y formularios incluidos |
| Estilos | **Tailwind CSS** | Layout táctil rápido, responsive sin diseño system pesado |
| Instalable | **PWA** (`@vite-pwa/sveltekit`) | “Añadir a inicio” en el móvil, sin App Store |
| Datos | **Drizzle ORM + SQLite (Turso/libSQL en prod)** | Esquema tipado, barato, suficiente para salas y partidas |
| Auth | **Better Auth** (magic link / código de invitación) | Familia y amigos sin OAuth complejo al inicio |
| Tiempo real | **WebSockets / SSE en salas** (p. ej. PartyKit o Durable Objects) | Bingo y sorteos en vivo sin polling |
| Despliegue | **Cloudflare** (Pages + Workers) o **Vercel** | Gratis/barato, HTTPS, dominio compartible por enlace |

## Por qué no otras opciones

| Opción | Motivo de descarte (ahora) |
| --- | --- |
| React Native / Flutter | Overhead de stores, builds y dos plataformas para juegos web sencillos |
| Next.js | Más ecosistema, pero más peso; SvelteKit encaja mejor en UI interactiva ligera |
| Solo SPA (Vite sin Kit) | Pierdes SSR, formularios y API en el mismo proyecto |
| Supabase “todo en uno” | Válido como alternativa; preferimos control del esquema y no atarnos aún al BaaS |

## Forma de la app

1. Enlace o código de sala → entrar desde el móvil.
2. Cada “actividad” (bingo, sorteo, amigo invisible) es un módulo.
3. Estado de partida compartido en tiempo real entre participantes.
4. PWA para volver a abrir sin teclear la URL.

## Primeros entregables sugeridos

1. Scaffold SvelteKit + TypeScript + Tailwind + PWA.
2. Modelo de datos: usuarios/invitados, salas, actividades.
3. Primera actividad: bingo (sala + cartones + cantor).
4. Auth mínima por invitación.
5. Despliegue a un entorno preview.

## Criterios para cambiar de decisión

- Si hace falta app nativa (notificaciones push avanzadas, offline total de partidas): valorar Capacitor encima de la misma web.
- Si el tiempo real se complica en el host elegido: PartyKit o Durable Objects como capa dedicada de salas.
- Si la familia prefiere login con Google/Apple: añadir providers en Better Auth sin cambiar el resto.
