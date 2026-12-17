import { obtenerCuentaPorId, actualizarCuenta } from "./api.js";
import { exigir, montoEnCentavos, validarOrigen, validarDestino, calcularSaldo } from "./validaciones-operaciones.js";

export async function prepararOperacion({ tipo, usuarioId, origenId, destinoId, monto, modalidad, destinoNumero }) {
  exigir(["deposito", "retiro", "transferencia"].includes(tipo), "Operación no válida.");
  exigir(origenId, "Selecciona una cuenta.");
  const centavos = montoEnCentavos(monto);
  const origen = validarOrigen(await obtenerCuentaPorId(origenId), usuarioId);
  const cambios = [{ cuenta: origen, saldo: calcularSaldo(origen, tipo === "deposito" ? centavos : -centavos) }];
  let destino = null;
  if (tipo === "transferencia") {
    exigir(["propia", "tercero"].includes(modalidad) && destinoId, "Selecciona una cuenta de destino.");
    destino = validarDestino(origen, await obtenerCuentaPorId(destinoId), usuarioId, modalidad);
    if (modalidad === "tercero") exigir(destino.numero === destinoNumero, "La cuenta de destino cambió. Búscala de nuevo.");
    cambios.push({ cuenta: destino, saldo: calcularSaldo(destino, centavos) });
  }
  return { tipo, origen, destino, monto: centavos / 100, cambios };
}

// Si algún dato cambió mientras el usuario confirmaba, no escribir: debe revisar y confirmar de nuevo.
export function comprobarPlanVigente(anterior, actual) {
  exigir(anterior.cambios.length === actual.cambios.length && anterior.cambios.every((cambio, i) => {
    const nueva = actual.cambios[i].cuenta;
    return String(cambio.cuenta.id) === String(nueva.id) && cambio.cuenta.numero === nueva.numero &&
      String(cambio.cuenta.usuarioId) === String(nueva.usuarioId) && cambio.cuenta.saldo === nueva.saldo;
  }), "Los datos de las cuentas cambiaron. Revisa los saldos y confirma nuevamente.");
}

export async function aplicarSaldos(plan, avance) {
  for (const { cuenta, saldo } of plan.cambios) {
    avance.intento = `actualizar saldo de cuenta ${cuenta.id}`;
    const actualizada = await actualizarCuenta(cuenta.id, { saldo });
    exigir(actualizada?.saldo === saldo, "La API no confirmó el saldo esperado.");
    avance.saldos.push(cuenta.id);
  }
}
