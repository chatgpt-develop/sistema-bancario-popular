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

El modo de prueba usa los datos ficticios de JSON Server y solo está disponible en el servidor de desarrollo. También puedes iniciar sesión desde pages/login.html y navegar al dashboard y al historial con la sesión del proyecto. Los accesos de operaciones y detalle se habilitan cuando se incorporan sus páginas.

## Autenticación, sesión y perfil

- **Inicio de la aplicación:** al abrir [http://localhost:5173/](http://localhost:5173/) (`index.html`), se muestra la portada institucional de Banco Raíz con accesos directos a `pages/login.html` y `pages/registro.html` (o a `pages/dashboard.html` y `pages/perfil.html` si ya hay sesión activa).
- **Vistas del módulo:** `pages/login.html` (inicio de sesión por correo o documento), `pages/registro.html` (validación de campos, unicidad y mayoría de edad con aviso SweetAlert2 de oficina para menores de 18 años) y `pages/perfil.html` (edición de datos personales con documento en solo lectura y cambio de contraseña validando la clave actual).
- **Documentación detallada:** consulta [docs/autenticacion-y-perfil.md](docs/autenticacion-y-perfil.md) para ver reglas de validación, animaciones con Animate.css, diseño institucional estilo Banco Popular de Colombia y pruebas verificadas.

### Usuarios de prueba (autenticación)

Las contraseñas en `db.json` están almacenadas con hash SHA-256. Para probar el inicio de sesión usa estas credenciales ficticias:

| Usuario | Documento | Correo | Contraseña | Notas |
| --- | --- | --- | --- | --- |
| Luz Marina Restrepo Ospina | `CC 1020304050` | `luzmarina.restrepo@demo.com` | `Demo1234` | Cliente adulto |
| Jhon Fredy Cardona Arango | `CC 79856321` | `jhonfredy.cardona@demo.com` | `Demo1234` | Cliente adulto con cuenta bloqueada |
| Valentina Restrepo Zuluaga | `TI 1098765432` | `valentina.restrepo@demo.com` | `Demo1234` | Menor de edad (vinculada con tutora) |

Para probar el bloqueo de registro a menores de edad, intenta registrar en `pages/registro.html` un usuario con fecha de nacimiento menor a 18 años (por ejemplo `2011-05-20`).

## Cambiar de backend

La versión de JSON Server está fijada en `0.17.4` dentro de [package.json](package.json). La dirección del backend aparece en un solo lugar del proyecto: [js/config.js](js/config.js).

```js
// js/config.js
export const API_PORT = 3000;
export const API_URL = `http://localhost:${API_PORT}`;
```

Para apuntar a otro puerto o conectar un backend real, modifica únicamente esa línea en [js/config.js](js/config.js); ninguna pantalla llama a `fetch` directamente (todas consumen [js/api.js](js/api.js)).
