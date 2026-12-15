# Módulo de Autenticación, Sesión y Perfil (M1 y M6)

Documentación de los módulos de acceso, manejo de sesión y perfil del cliente desarrollados para **Banco Raíz**, siguiendo la identidad visual inspirada en **Banco Popular de Colombia**.

> **Uso académico:** todos los datos, cuentas y credenciales son ficticios.

---

## 1. Alcance implementado

### M1. Autenticación y sesión (`BANK-7` a `BANK-13`)
- **Portada de inicio ([index.html](../index.html)):** pantalla de bienvenida institucional estilo Banco Popular de Colombia con accesos directos a inicio de sesión y registro (y acceso directo a resumen/perfil cuando ya existe sesión activa).
- **Registro de usuario ([pages/registro.html](../pages/registro.html), [js/auth.js](../js/auth.js)):**
  - Campos obligatorios: nombre, apellido, tipo de documento (`CC`, `CE`, `PPT`), número de documento, fecha de nacimiento, correo electrónico, teléfono y contraseña.
  - **Validación de mayoría de edad (`BANK-9`):** cálculo exacto considerando año, mes y día sin desfase de zona horaria. Rechaza fechas futuras, fechas inválidas o mayores a 120 años. Si la persona es menor de 18 años (incluso si cumple 18 mañana), **no se crea el registro** y se muestra un aviso con SweetAlert2 indicando que debe acudir a la oficina más cercana con su representante legal.
  - **Validación de unicidad:** impide registrar correos electrónicos o números de documento duplicados.
  - **Requisitos de contraseña en vivo:** mínimo 8 caracteres, una mayúscula, una minúscula y un número, con indicador visual en tiempo real y botón para mostrar/ocultar contraseña.
- **Inicio de sesión ([pages/login.html](../pages/login.html), [js/auth.js](../js/auth.js)):**
  - Permite ingresar con **correo electrónico o número de documento** y contraseña (comparada mediante hash SHA-256 contra JSON Server).
  - Muestra errores claros con SweetAlert2 cuando faltan campos o las credenciales son incorrectas.
- **Gestión de sesión y protección de rutas ([js/session.js](../js/session.js)):**
  - Almacena la sesión sanitizada (**sin `password`**) en `localStorage` (si marca *Recordar sesión*) o `sessionStorage`.
  - Redirige a `pages/login.html` cuando se intenta acceder a una página interna sin sesión activa (`protegerRuta`), y redirige a `pages/dashboard.html` si ya existe sesión al abrir `login.html` o `registro.html` (`redirigirSiAutenticado`).
  - **Cierre de sesión (`BANK-13`):** solicita confirmación con SweetAlert2, elimina la sesión de ambos almacenamientos y redirige al login.

### M6. Perfil y seguridad ([pages/perfil.html](../pages/perfil.html), [js/perfil.js](../js/perfil.js))
- **Visualización de datos (`BANK-16`):** tarjeta resumen institucional con iniciales, nombre completo, rol, documento, teléfono, fecha de nacimiento y fecha de registro.
- **Edición de datos personales (`BANK-17`):** permite editar nombre, apellido, fecha de nacimiento, correo y teléfono manteniendo **tipo y número de documento en solo lectura**. Valida formatos, detecta si hubo cambios, evita correos duplicados contra otros usuarios y sincroniza la sesión local al guardar.
- **Cambio de contraseña (`BANK-18`):** exige validar la contraseña actual contra el servidor (SHA-256), valida fortaleza y confirmación de la nueva contraseña, impide reutilizar la misma clave y limpia el formulario tras guardar.

---

## 2. Diseño inspirado en Banco Popular de Colombia

Todas las vistas de autenticación, perfil y la navegación común de las páginas internas siguen la paleta y el tono definidos en [css/styles.css](../css/styles.css) y [docs/guia-marca.md](guia-marca.md):

- **Azul petróleo (`#104F61`) y variante oscura (`#0B3540`):** franja superior institucional de seguridad, encabezado, hero de perfil y pie de página.
- **Verde vivo (`#2BD600`):** monograma «R», borde inferior del encabezado (`border-acento`), indicadores de cumplimiento y botones principales.
- **Naranja (`#FF9B32`):** indicador de pestaña/navegación activa y acentos informativos.
- **Superficies claras (`#F4F8F8` y `#FFFFFF`):** tarjetas redondeadas con jerarquía clara y diseño responsive desde móvil (≥360 px) hasta escritorio.

---

## 3. Interacciones con SweetAlert2 y Animate.css

1. **Modales (`SweetAlert2`):** entrada `animate__fadeInDown` y salida `animate__fadeOutUp` para confirmaciones (cierre de sesión, bloqueo, operaciones), errores, alertas de menor de edad y mensajes de éxito ([js/ui.js](../js/ui.js)).
2. **Notificaciones tipo toast:** entrada `animate__fadeInRight` y salida `animate__fadeOutRight` para avisos no bloqueantes ([js/ui.js](../js/ui.js)).
3. **Aparición de vistas y tarjetas principales:** `animate__fadeInUp` en el acceso raíz, tarjetas de inicio de sesión, registro y encabezado de perfil ([index.html](../index.html), [pages/login.html](../pages/login.html), [pages/registro.html](../pages/registro.html), [pages/perfil.html](../pages/perfil.html)).
4. **Feedback en formularios y confirmación visual:** `animate__headShake` al fallar validaciones o credenciales en [js/auth.js](../js/auth.js) y [js/perfil.js](../js/perfil.js), y `animate__pulse` en el encabezado de perfil al actualizar datos correctamente.

---

## 4. Usuarios de prueba (autenticación y perfil)

Las contraseñas en [db.json](../db.json) se almacenan como hash **SHA-256**. Usa las siguientes credenciales en claro para probar el acceso:

| Usuario | Tipo / Documento | Correo electrónico | Contraseña | Caso de prueba |
|---|---|---|---|---|
| Luz Marina Restrepo Ospina | `CC` `1020304050` | `luzmarina.restrepo@demo.com` | `Demo1234` | Cliente adulto con cuentas activas |
| Jhon Fredy Cardona Arango | `CC` `79856321` | `jhonfredy.cardona@demo.com` | `Demo1234` | Cliente adulto con una cuenta bloqueada |
| Valentina Restrepo Zuluaga | `TI` `1098765432` | `valentina.restrepo@demo.com` | `Demo1234` | Cliente menor de edad (cuenta juvenil vinculada en oficina con tutora) |

- **Probar bloqueo de registro para menor de edad:** en `pages/registro.html`, ingresa una fecha de nacimiento con menos de 18 años (por ejemplo, `2011-05-20` o la fecha de mañana hace 18 años) para verificar que el sistema bloquea el registro y muestra la alerta indicando acudir a la oficina más cercana.

---

## 5. Pruebas manuales verificadas (`BANK-56`)

- Registro válido con correo y documento nuevos → guarda usuario (contraseña en SHA-256) y redirige a `pages/login.html`.
- Registro con menor de 18 años (incluyendo caso límite que cumple 18 mañana) → bloqueado con alerta de oficina, sin escritura en `db.json`.
- Registro con fecha futura, correo duplicado o documento duplicado → rechazado con feedback visual (`animate__headShake` + SweetAlert2).
- Login con credenciales incorrectas → error con SweetAlert2 sin crear sesión.
- Login por correo o por documento con credenciales válidas → guarda sesión sanitizada (sin `password`) y redirige a `pages/dashboard.html`.
- Acceso a páginas internas sin sesión → redirige a `pages/login.html`; cierre de sesión → limpia `localStorage`/`sessionStorage` y redirige al login.
- Edición de perfil y cambio de contraseña en `pages/perfil.html` → documento inmutable, validación de correo único, validación de contraseña actual en SHA-256 y actualización inmediata de la sesión.

---

## 6. Cambiar de backend

La URL del backend está centralizada en un único archivo ([js/config.js](../js/config.js)) y todas las peticiones HTTP se realizan exclusivamente desde [js/api.js](../js/api.js).

```js
// js/config.js
export const API_PORT = 3000;
export const API_URL = `http://localhost:${API_PORT}`;
```

Para cambiar el puerto de JSON Server o conectar otro backend REST, modifica únicamente `API_PORT` o `API_URL` en [js/config.js](../js/config.js) (y, si usas JSON Server local, el `--port` en `package.json`). La versión de JSON Server queda fijada en **`0.17.4`** en [package.json](../package.json).
