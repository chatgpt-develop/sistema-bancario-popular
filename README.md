# Banco Raíz — Sistema Bancario Web

Prototipo académico de banca digital inspirado en Banco Popular de Colombia. Permite consultar cuentas y movimientos, realizar operaciones simuladas y administrar el perfil de un cliente desde una interfaz web. El proyecto busca aplicar fundamentos de desarrollo web, consumo de una API REST y organización ágil del trabajo.

> **Uso académico:** Banco Raíz no es un servicio oficial de Banco Popular ni se conecta a un sistema bancario real. Todos los datos y montos deben ser ficticios. No se deben ingresar datos personales ni credenciales reales.

## 1. Banco elegido e identidad visual

- **Banco de referencia:** [Banco Popular de Colombia](https://www.bancopopular.com.co/).
- **Identidad del prototipo:** Banco Raíz.
- **Paleta:** azul petróleo, verde vivo, naranja y superficies claras.
- **Tipografía:** Inter, con fuentes del sistema como alternativa.
- **Logotipo:** [recurso de marca del proyecto](assets/img/icono-nav-bar.png).

Consulta la [guía de marca](docs/guia-marca.md) para conocer los valores hexadecimales y su aplicación en Tailwind CSS.

## 2. Integrantes y responsabilidades

| Integrante | Responsabilidad | Rama de trabajo |
| --- | --- | --- |
| ROA | M1 Autenticación y M6 Perfil: formularios de registro, inicio de sesión y perfil, validaciones, sesión y protección de rutas. | `feature/auth-perfil` |
| Daniel | Infraestructura, base de datos simulada, API centralizada, hash de contraseñas SHA-256 y M3 Cuentas. | `feature/cuentas-api` |
| Pineda | M2 Dashboard, M5 Historial, identidad visual, formato monetario, filtros y paginación. | `feature/dashboard-historial` |
| Juan Pablo | M4 Operaciones: lógica de depósitos, retiros, transferencias, validaciones, actualización de saldos, registro de movimientos y coordinación de GitHub, Jira y documentación. | `feature/operaciones` |

El trabajo se integra en `develop` mediante Pull Requests y revisión de código. El historial de aportes puede consultarse en [GitHub](https://github.com/chatgpt-develop/sistema-bancario-popular).

## 3. Tecnologías utilizadas

| Tecnología | Versión o estándar | Uso |
| --- | --- | --- |
| HTML | HTML5 | Estructura semántica de las vistas y formularios. |
| CSS | CSS3 | Estilos personalizados, identidad visual y responsividad. |
| Tailwind CSS | 4.3.5 | Clases de utilidad y tema centralizado. |
| JavaScript | ES6+ / ES Modules | Lógica, validaciones, sesión, consumo de API y actualización de interfaces. |
| JSON Server | 0.17.4 | API REST simulada a partir de `db.json`. |
| SweetAlert2 | 11.26.26 | Confirmaciones, mensajes de error, éxito y comprobantes. |
| Animate.css | 4.1.1 | Animaciones de vistas, alertas y formularios. |
| Vite | 8.4.2 | Servidor de desarrollo y compilación de las páginas. |
| Git, GitHub y Jira | — | Versionamiento, revisiones y gestión de tareas y sprints. |

No se utilizan frameworks JavaScript como React, Vue o Angular. Las versiones se encuentran fijadas en [package.json](package.json) y [package-lock.json](package-lock.json).

## 4. Funcionalidades

| Módulo | Alcance |
| --- | --- |
| M1 — Autenticación | Registro, validación de campos y mayoría de edad, inicio y cierre de sesión, persistencia de sesión y protección de rutas. |
| M2 — Dashboard | Saludo del cliente, saldo consolidado, tarjetas de cuentas, últimos cinco movimientos y accesos rápidos. |
| M3 — Cuentas | Listado, apertura de cuenta de ahorros o corriente, número único, consulta de movimientos, bloqueo y desbloqueo. |
| M4 — Operaciones | Depósitos, retiros, transferencias entre cuentas propias y a terceros, búsqueda de cuenta destino, confirmaciones, comprobantes y validaciones de montos, saldo y estado. |
| M5 — Historial | Movimientos del usuario, filtros por cuenta, tipo y fechas, paginación de hasta diez registros y moneda COP. |
| M6 — Perfil | Consulta y edición de datos personales, documento protegido y cambio de contraseña verificando la clave actual. |

Documentación complementaria:

- [Autenticación, sesión y perfil](docs/autenticacion-y-perfil.md).
- [Pruebas de dashboard e historial](docs/pruebas-dashboard-historial.md).
- [Recuperación ante fallos parciales de operaciones](docs/operaciones-recuperacion.md).

## 5. Instalación y ejecución

### Requisitos previos

- Git.
- Node.js (usar 22.12 o superior de la rama 22 LTS, o una versión posterior compatible con Vite).
- npm.

Clonar el repositorio:

```bash
git clone --branch develop https://github.com/chatgpt-develop/sistema-bancario-popular.git
cd sistema-bancario-popular
npm ci
```

La rama `develop` contiene la versión integrada de trabajo. Cuando la entrega final se fusione a `main`, también se podrá clonar esa rama.

Levantar JSON Server en una primera terminal:

```bash
npm run server
```

En otra terminal, iniciar Vite:

```bash
npm run dev
```

Abrir [http://localhost:5173/](http://localhost:5173/) en el navegador. La API escucha en [http://localhost:3000](http://localhost:3000). Mantener ambas terminales abiertas durante las pruebas.

No abrir las páginas mediante `file://`, ya que utilizan módulos JavaScript y peticiones HTTP. Si se usa PowerShell y existe una restricción de ejecución de scripts, pueden utilizarse `npm.cmd ci`, `npm.cmd run server` y `npm.cmd run dev`.

### Compilación

```bash
npm run build
npm run preview
```

La compilación genera `dist/`. Mantener JSON Server activo para que la aplicación pueda consultar los datos.

## 6. Estructura del proyecto

```text
sistema-bancario-popular/
├── assets/
│   ├── icon/                    # Iconografía
│   └── img/                     # Recursos de marca
├── css/
│   └── styles.css               # Tema de Tailwind y estilos personalizados
├── docs/
│   ├── autenticacion-y-perfil.md
│   ├── guia-marca.md
│   ├── operaciones-recuperacion.md
│   ├── pruebas-dashboard-historial.md
│   ├── retrospectiva.md
│   ├── capturas/                 # Nuevas imágenes del sistema
│   ├── capturas-cuentas/         # Evidencias y pruebas de cuentas existentes
│   └── evidencias/               # Capturas e informes de Jira
├── js/
│   ├── config.js                # Dirección y endpoints de la API
│   ├── api.js                   # Peticiones HTTP y reglas compartidas
│   ├── auth.js, session.js, perfil.js
│   ├── cuentas.js
│   ├── dashboard.js, historial.js
│   ├── consulta-financiera.js, formatters.js, finanzas-ui.js
│   ├── depositos.js, retiros.js, transferencias.js
│   ├── operaciones.js, operaciones-ui.js
│   ├── busqueda-cuenta-destino.js
│   ├── confirmaciones-operaciones.js
│   ├── saldos-operaciones.js, validaciones-operaciones.js
│   └── main.js, mobile-app.js, ui.js
├── pages/                       # Login, registro, dashboard, cuentas,
│                                # detalle, depósito, retiro, transferencia,
│                                # historial y perfil
├── public/                      # Favicon y manifiesto web
├── tests/                       # Pruebas de dashboard e historial
├── db.json                      # Datos semilla de la API
├── index.html                   # Portada del sistema
├── package.json
├── package-lock.json
├── vite.config.mjs
└── README.md
```

## 7. Modelo de datos

La API utiliza los nombres reales de colecciones en español. La copia revisada de [db.json](db.json) contiene 4 usuarios, 6 cuentas, 15 movimientos y 5 estados de cuenta, superando los mínimos de usuarios y cuentas y alcanzando el mínimo de transacciones del enunciado.

| Colección | Campos principales | Propósito |
| --- | --- | --- |
| `usuarios` | `id`, `nombre`, `apellido`, `tipoDocumento`, `numeroDocumento`, `fechaNacimiento`, `email`, `telefono`, `password`, `rol`, `esMenor`, `tutorId`, `fechaRegistro` | Registro, autenticación y perfil. |
| `cuentas` | `id`, `usuarioId`, `numero`, `tipo`, `moneda`, `saldo`, `estado`, `fechaApertura`, `limiteRetiroDiario` | Productos bancarios, saldos y estado de operación. |
| `movimientos` | `id`, `cuentaId`, `fecha`, `tipo`, `naturaleza`, `monto`, `saldoPosterior`, `descripcion`, `referencia`; opcionalmente `cuentaContraparteId` | Depósitos, retiros, transferencias y otros movimientos de semilla. |
| `estadosCuenta` | `id`, `cuentaId`, `periodo`, `fechaCorte`, `saldoInicial`, `totalCreditos`, `totalDebitos`, `saldoFinal`, `cantidadMovimientos` | Resúmenes por cuenta y periodo disponibles en la API. |

Relaciones:

- Un usuario puede tener varias cuentas: `cuentas.usuarioId → usuarios.id`.
- Una cuenta puede tener varios movimientos: `movimientos.cuentaId → cuentas.id`.
- Una cuenta puede tener varios estados de cuenta: `estadosCuenta.cuentaId → cuentas.id`.
- Una transferencia vincula los movimientos de origen y destino mediante una referencia común.
- En el caso juvenil de prueba, `tutorId` relaciona al menor con su tutora.

### Endpoints principales

| Ruta | Métodos utilizados |
| --- | --- |
| `/usuarios` | GET, POST, PATCH |
| `/cuentas` | GET, POST, PATCH; DELETE para la eliminación de una cuenta sin saldo cuando corresponda |
| `/movimientos` | GET, POST |
| `/estadosCuenta` | GET |

Las cuentas tienen estados `activa` y `bloqueada`. Los montos son numéricos en COP; la naturaleza del movimiento distingue crédito y débito.

## 8. Usuarios de prueba

Las siguientes credenciales ficticias corresponden a datos semilla del proyecto. Las tres contraseñas indicadas coinciden con los hashes almacenados en la copia revisada de `db.json`.

| Usuario | Documento | Correo | Contraseña | Caso |
| --- | --- | --- | --- | --- |
| Luz Marina Restrepo Ospina | CC 1020304050 | luzmarina.restrepo@demo.com | `Demo1234` | Cliente adulto con dos cuentas activas. |
| Jhon Fredy Cardona Arango | CC 79856321 | jhonfredy.cardona@demo.com | `Demo1234` | Cliente adulto con una cuenta bloqueada. |
| Valentina Restrepo Zuluaga | TI 1098765432 | valentina.restrepo@demo.com | `Demo1234` | Menor de edad, cuenta juvenil preexistente vinculada a tutora. |

Para comprobar el rechazo de un nuevo registro de un menor, completa el formulario con datos ficticios y una fecha de nacimiento como `2011-05-20`. El sistema debe mostrar el aviso de acudir a una oficina y no guardar ese registro. El usuario juvenil existente es un dato semilla y no implica que el registro web de menores esté habilitado.

### Pruebas rápidas

- Inicia sesión con Luz Marina; comprueba saldo consolidado, cuentas y últimos movimientos.
- Realiza un depósito o retiro con un importe válido y revisa el comprobante y saldo.
- Prueba una transferencia propia y una a terceros (por ejemplo, cuenta de Jhon Fredy `4001-0000-0003`).
- Intenta retirar más del saldo o transferir a una cuenta inexistente o bloqueada; verifica que se rechace.
- Comprueba filtros, paginación y edición del perfil.
- Cierra la sesión e intenta acceder directamente a una vista protegida.

Los modos de demostración de dashboard e historial están disponibles únicamente en desarrollo: [dashboard demo](http://localhost:5173/pages/dashboard.html?demo=1) e [historial demo](http://localhost:5173/pages/historial.html?demo=1). Usa `demo=2` para cuenta bloqueada y `demo=sin-cuentas` para el estado vacío.

### Pruebas automatizadas

```bash
node --test tests/dashboard-historial.test.mjs
```

Resultado de la revisión de la copia del 16 de diciembre de 2026: 4 pruebas automatizadas aprobadas y compilación de Vite exitosa. Las pruebas automatizadas cubren aislamiento de datos, saldos y movimientos recientes, filtros, paginación y formatos; no sustituyen las pruebas manuales completas de todos los módulos.

## 9. Decisiones técnicas

- **Separación de responsabilidades:** HTML y CSS para vistas y estilos; ES Modules de JavaScript separados por funcionalidad.
- **Consumo centralizado de la API:** `js/api.js` concentra las llamadas con `fetch`, manejo de respuestas HTTP y errores. Las vistas utilizan las funciones exportadas con `async/await`.
- **Sesión y credenciales:** se guarda una sesión sin contraseña en `localStorage` o `sessionStorage`. Las contraseñas se comparan mediante SHA-256; no es un mecanismo de seguridad apto para producción bancaria.
- **Validación de operaciones:** los cálculos monetarios se realizan en centavos enteros; se comprueba propiedad, estado, fondos suficientes, origen y destino distintos y confirmación previa.
- **Transferencias y fallos parciales:** JSON Server no ofrece transacciones atómicas. Se validan las cuentas antes y después de confirmar, se actualizan saldos mediante PATCH y se registran dos movimientos mediante POST, vinculados por una referencia. Si una petición falla, el sistema evita anunciar éxito o reenviar automáticamente, entrega una referencia para conciliación y bloquea nuevos envíos hasta revisar el estado. No se garantiza reversión automática ni atomicidad. Véase [procedimiento de recuperación](docs/operaciones-recuperacion.md).
- **Experiencia de usuario:** SweetAlert2 para alertas, confirmaciones y comprobantes; Animate.css para entrada y salida de modales, aparición de vistas, notificaciones y feedback de formularios. Tailwind CSS proporciona el tema visual y estilos adaptables a móvil, tablet y escritorio.

## 10. Cambiar de backend

JSON Server está fijado en la versión **0.17.4**. El punto único de configuración de la API se encuentra en [js/config.js](js/config.js):

```js
export const API_PORT = 3000;
export const API_URL = `http://localhost:${API_PORT}`;
```

Para utilizar otro backend REST compatible, cambia el valor de `API_URL` en ese archivo. Sus endpoints se construyen a partir de la misma constante. Si solo cambias el puerto local, modifica `API_PORT` y ejecuta JSON Server en el puerto correspondiente (ajustando el script `server` de `package.json` o iniciándolo con ese puerto). No es necesario buscar URLs en cada pantalla.

## 11. Gestión del proyecto en Jira

- [Proyecto Sistema Bancario Web (BANK) en Jira](https://chatgpt-developer.atlassian.net/jira/software/projects/BANK/summary). Si Jira redirige o el enlace cambia, accede al [espacio del equipo](https://chatgpt-developer.atlassian.net/) y selecciona el proyecto BANK.
- [Repositorio de GitHub](https://github.com/chatgpt-develop/sistema-bancario-popular).

Se organizó un proyecto Scrum con seis épicas correspondientes a los módulos M1–M6. Las tareas se asignaron por responsable y se gestionan en las columnas Por hacer, En curso y Listo.

| Sprint | Objetivo |
| --- | --- |
| Sprint 1 | Configuración, identidad visual, datos semilla y autenticación. |
| Sprint 2 | Dashboard, cuentas y operaciones bancarias. |
| Sprint 3 | Historial, perfil, integración, pruebas y documentación. |

Consulta [evidencias de Jira](docs/evidencias/README.md). Allí se indica la ubicación de las tres capturas y del informe recuperado del Sprint 2.

## 12. Capturas del sistema

Las imágenes de la aplicación se organizan en [docs/capturas/](docs/capturas/README.md). Las capturas originales de cuentas del equipo se conservan en [docs/capturas-cuentas/](docs/capturas-cuentas/).

### Inicio de sesión

![Inicio de sesión de Banco Raíz](docs/capturas-cuentas/01-login.png)

### Listado de cuentas

![Listado de cuentas](docs/capturas-cuentas/02-listado-cuentas.png)

Las capturas adicionales se podrán incorporar a la galería indicada sin cambiar el código de la aplicación.

## 13. Video demostrativo

**Duración requerida:** 5 a 8 minutos. El video debe mostrar los flujos principales del sistema y un recorrido breve por Jira.

Enlace del video: por incorporar cuando el equipo termine de grabarlo y comparta su URL con acceso para el docente.

<!-- Reemplazar la línea anterior por: [Ver video demostrativo](URL_DEL_VIDEO) -->

## 14. Retrospectiva

Consulta la [retrospectiva del proyecto](docs/retrospectiva.md) con los aciertos, dificultades y oportunidades de mejora del equipo.

## 15. Enunciado del proyecto

[Proyecto: Sistema Bancario Web — instrucciones y entregables](https://gist.github.com/Janner-GP/6d7c1f1aeb840681c319d685b6f4dcb3).
