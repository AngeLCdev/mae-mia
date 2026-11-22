# Decisión de stack — mae-mia

Herramientas personales/familiares en el móvil. El primer uso real: **sustituir la máquina de bolas del bingo** (los cartones son físicos). Más adelante: sorteos y otras utilidades. Tú la usas; no hace falta cuentas ni salas online.

## Decisión

**App web estática (PWA), 100 % en el cliente.** Sin base de datos, sin login y sin tiempo real.

| Capa | Elección | Por qué |
| --- | --- | --- |
| Framework | **SvelteKit + Svelte 5 + TypeScript** (`adapter-static`) | UI reactiva ligera, rutas para ir añadiendo juegos, se publica como estático |
| Estilos | **Tailwind CSS** | Pantallas táctiles rápidas en móvil |
| Instalable | **PWA** (`@vite-pwa/sveltekit`) | Abrir desde el inicio del móvil, offline |
| Estado | **Memoria + `localStorage`** | Partida actual; nada que sincronizar |
| Datos / Auth / Live | **No** | No hay servidores de partida ni usuarios |
| Despliegue | **Estático** (Cloudflare Pages, GitHub Pages o Vercel) | Un enlace o PWA instalada |

## Mini-apps

### Bingo (`/bingo`)

1. Sacas bolas al azar **1–90** sin repetición.
2. Ves las **últimas 3** bolas y el **tablero** (salidas vs pendientes).
3. La voz dice el número en español y sus dígitos (`25` → «veinticinco, dos, cinco»).
4. Opcional en configuración: rimas familiares (`25` → «Navidad, veinticinco, dos, cinco»).
4. Deshacer / reiniciar / configurar. Persistencia en `localStorage`.

### Sorteo (`/sorteo`)

1. Configuras N ganadores, número mínimo y máximo.
2. Sorteas ganadores únicos del rango.
3. Persistencia en `localStorage`.

### Americanos de pádel (`/americanos`) — por parejas

1. Añades parejas (par o impar; si es impar, una descansa por jornada).
2. Defines tiempo total; se muestra la duración de cada partido (tiempo ÷ jornadas).
3. Calendario todos contra todos, jornadas de una en una; resultados por juegos.
4. Configuración pasa al engranaje tras generar; clasificación oculta hasta revelar.

## Por qué no otras opciones

| Opción | Motivo de descarte (ahora) |
| --- | --- |
| Backend, DB, Auth, WebSockets | No hay multijugador online ni cuentas |
| React Native / Flutter | Overkill para un cantor de bolas en el móvil |
| Next.js | Más peso del necesario para una app estática |

## Criterios para ampliar más adelante

- Si un día hace falta compartir pantalla en varios móviles a la vez → valorar proyección / enlace de solo lectura.
- Si amigo invisible necesita listas persistentes entre dispositivos → entonces sí un backend mínimo.
- Si quieres la app fuera del navegador con más integración del sistema → Capacitor encima de la misma web.
