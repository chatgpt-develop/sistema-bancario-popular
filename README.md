# sistema-bancario-popular

Prototipo académico de banca digital desarrollado con HTML5, Tailwind CSS, JavaScript y JSON Server.

## Identidad visual

Banco Raíz se inspira en la página de Banco Popular de Colombia. El azul petróleo (`#104F61`) identifica el encabezado y su variante oscura (`#0B3540`) se usa para el texto principal y el panel de saldo. El verde vivo (`#2BD600`) destaca el monograma y el saldo. El naranja (`#FF9B32`) marca la navegación activa. Las tarjetas blancas se apoyan sobre un fondo gris claro (`#F4F8F8`).

La interfaz usa Inter cuando está instalada y recurre a la fuente del sistema en los demás casos. La marca del proyecto combina una «R» y el nombre Banco Raíz. La paleta y la tipografía se comparten desde [css/styles.css](css/styles.css). Consulta la [guía de marca](docs/guia-marca.md) para aplicar los colores, el foco de teclado y el monograma en otras pantallas.

## Dashboard e historial

En una terminal de PowerShell, ejecuta `npm.cmd ci` si faltan dependencias y luego `npm.cmd run server`. En otra terminal, ejecuta `npm.cmd run dev`.

- Abre el [dashboard con datos de prueba](http://localhost:5173/pages/dashboard.html?demo=1).
- Abre el [historial con datos de prueba](http://localhost:5173/pages/historial.html?demo=1).
- Usa `demo=2` para ver una cuenta bloqueada o `demo=sin-cuentas` para ver el estado vacío.

El modo de prueba usa los datos ficticios de JSON Server y solo está disponible en el servidor de desarrollo. Fuera del modo de prueba, estas páginas esperan la sesión provisional `usuarioActivo` con `id` y `nombre`. La integración final depende del módulo de autenticación. Los accesos de operaciones y detalle se habilitan cuando se incorporan sus páginas.
