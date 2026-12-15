# Operaciones: recuperación ante fallos parciales (BANK-49)

JSON Server no tiene transacciones atómicas. El módulo actualiza saldos y después registra los movimientos. Una transferencia genera dos movimientos con la misma referencia. Si falla una escritura, incluso la primera, la respuesta puede ser incierta: el servidor pudo haber aplicado el cambio antes de perderse la conexión. No se anuncia éxito, no se reenvía automáticamente y se muestra una referencia para revisión. La pantalla bloquea nuevos envíos hasta que se recargue tras revisar los datos.

## Procedimiento de recuperación (solo datos ficticios)

1. Detener las operaciones de los usuarios de prueba afectados y anotar la referencia, tipo, monto y cuentas del intento. Conservar la copia previa de `db.json` si existe.
2. Daniel debe consultar la API y comparar los saldos actuales con los previos y buscar los movimientos por referencia (`/movimientos?referencia=...`). La ausencia de un movimiento no demuestra que el saldo no cambió.
3. Con los datos confirmados, decidir junto con el equipo si se completa únicamente la parte faltante o se restaura el estado previo. No volver a ejecutar la operación completa ni ajustar un saldo si existen escrituras concurrentes no conciliadas. En el entorno académico aislado también se puede restaurar una copia de la base de prueba.
4. Verificar que los saldos y movimientos sean coherentes antes de reanudar las operaciones. Si no puede determinarse el estado previo, conservar la evidencia y reportar la inconsistencia.

No se garantiza atomicidad, idempotencia persistente, bloqueo entre clientes ni seguridad bancaria. La protección de sesión y la validación del propietario son controles del frontend; no sustituyen autorización del servidor. No utilizar dinero ni datos personales reales. Los importes se manejan con dos decimales, y las fechas mantienen el formato civil local de la API existente.
