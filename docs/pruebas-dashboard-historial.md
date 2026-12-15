# Pruebas de dashboard e historial

Instala las dependencias con `npm.cmd ci`. Ejecuta `npm.cmd run server` en una terminal y `npm.cmd run dev` en otra. Abre `http://localhost:5173/pages/dashboard.html?demo=1`. El modo de prueba solo se habilita en Vite de desarrollo. `demo=2` muestra una cuenta bloqueada, `demo=3` muestra la cuenta juvenil y `demo=sin-cuentas` permite comprobar el caso vacío.

Ejecuta las pruebas automatizadas con `node --test tests/dashboard-historial.test.mjs`. Los casos se apoyan en los datos de `db.json` y en respuestas simuladas de la API. Ejecuta `npm.cmd run build` para comprobar que Vite incluye ambas páginas.

| Caso | Resultado esperado |
| --- | --- |
| Dashboard de Luz Marina | Saldo de 6.680.000 COP, dos cuentas propias y cinco movimientos en orden descendente |
| Usuario sin cuentas | Saldo de 0 COP y mensajes de ausencia de cuentas y movimientos |
| Historial de Luz Marina | Siete registros. Al elegir la cuenta terminada en 0001, seleccionar «Transferencia recibida» y usar 25/11/2026 en ambas fechas, se muestra un ingreso de 500.000 COP |
| Filtros vacíos o fechas inválidas | Una búsqueda sin coincidencias muestra un mensaje. Un rango invertido muestra un error junto a los filtros |
| Paginación | Con al menos 11 registros del mismo usuario, la primera página muestra diez. Cambiar un filtro vuelve a la página uno |
| Móvil y teclado | A 360 px, la tabla se desplaza dentro de su región y el resto de la página se adapta. El foco de teclado es visible |
| Fallo de la API | Al detener JSON Server, la pantalla muestra un error y la opción de reintentar |
| Sin sesión | Una visita sin el parámetro de prueba ni sesión redirige a `login.html` |
