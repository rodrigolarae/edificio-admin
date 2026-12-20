# Vecinoo (edificio-admin)

Plataforma de administración de comunidades. Sitio estático + funciones en `api/` (Vercel) + Supabase.

## Dónde está cada cosa
| Archivo | Qué contiene |
|---|---|
| `index.html` | Solo la estructura de la página y la carga de los archivos de abajo |
| `styles.css` | Todos los estilos |
| `js/02-portada-ingreso.js` | **Portada pública y pantalla de ingreso (aquí se editan precios y textos)** |
| `js/01-base-y-nucleo.js` | Configuración, utilidades, estado y dibujado de la app |
| `js/03…04-plataforma-*.js` | Administrador de plataforma (superadmin) |
| `js/05-app-estructura.js` | Estructura de la app, deuda, unidades, residentes, pagos, emisión de GC |
| `js/06-finanzas-informes.js` | Liquidaciones, gastos, multas, trabajadores, banco, informes |
| `js/07-cuenta-modales-eventos.js` | Mi cuenta, mis pagos, ventanas modales y eventos |
| `js/08-asistente-ingreso-csv.js` | Asistente de comunidad, importación CSV, ingreso y sesión |
| `js/09…12-*.js` | Conserje, pagos con Flow, actas, correos, reservas, mantenciones, auditoría y arranque |
| `vendor/` | Librerías de terceros (Supabase, Excel) copiadas aquí por seguridad |
| `sw.js` | Service worker: la app siempre pide primero la versión nueva a internet |
| `api/` | Funciones del servidor (crear usuarios, pagos Flow, keep-alive) |
| `tests/` | Pruebas automáticas (ver `tests/README.md`) |

Los archivos de `js/` se cargan **en orden** desde `index.html`; no cambies su orden ni sus nombres.
