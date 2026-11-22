# Decisión de stack — mae-mia

Herramientas personales/familiares en el móvil. El primer uso real: **sustituir la máquina de bolas del bingo** (los cartones son físicos). Más adelante: sorteos y otras utilidades. Tú la usas; no hace falta cuentas ni salas online.

## Decisión

**App web estática (PWA), 100 % en el cliente.** Sin base de datos, sin login y sin tiempo real.

| Capa | Elección | Por qué |
| --- | --- | --- |
| Framework | **SvelteKit 2 + Svelte 5 + TypeScript** (`adapter-static`) | UI reactiva ligera, rutas para ir añadiendo juegos, se publica como estático |
| Estilos | **Tailwind CSS** | Pantallas táctiles rápidas en móvil |
| Instalable | **PWA** (`@vite-pwa/sveltekit`) | Abrir desde el inicio del móvil, offline |
| Estado | **Memoria + `localStorage`** | Partida actual y última bola; nada que sincronizar |
| Datos / Auth / Live | **No** | No hay servidores de partida ni usuarios |
| Despliegue | **Estático** (Cloudflare Pages, GitHub Pages o Vercel) | Un enlace o PWA instalada |

## Qué hace el bingo (v1)

1. Sacas bolas al azar (1–90 o el rango que elijas).
2. Ves la bola actual, el historial y el tablero de números salidos.
3. Puedes deshacer / reiniciar.
4. Los cartones siguen siendo los de papel.

## Por qué no otras opciones

| Opción | Motivo de descarte (ahora) |
| --- | --- |
| Backend, DB, Auth, WebSockets | No hay multijugador online ni cuentas |
| React Native / Flutter | Overkill para un cantor de bolas en el móvil |
| Next.js | Más peso del necesario para una app estática |
| SPA Vite sin Kit | Válida; Kit + `adapter-static` facilita más pantallas (sorteo, etc.) sin cambiar el modelo |

## Criterios para ampliar más adelante

- Si un día hace falta compartir pantalla en varios móviles a la vez → valorar proyección / enlace de solo lectura, no “salas” de juego.
- Si amigo invisible necesita listas persistentes entre dispositivos → entonces sí un backend mínimo.
- Si quieres la app fuera del navegador con más integración del sistema → Capacitor encima de la misma web.
