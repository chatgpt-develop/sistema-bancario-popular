import { ApiError, CODIGOS_ERROR, validarCuentaOperable } from "./api.js";

export function exigir(condicion, mensaje) {
  if (!condicion) throw new ApiError(mensaje, { codigo: CODIGOS_ERROR.VALIDACION });
}

// COP: máximo dos decimales; los cálculos se hacen en centavos enteros.
export function montoEnCentavos(valor) {
  const texto = String(valor ?? "").trim();
  exigir(/^\d+(?:\.\d{1,2})?$/.test(texto), "Ingresa un monto válido con máximo dos decimales.");
  const centavos = Math.round(Number(texto) * 100);
  exigir(Number.isSafeInteger(centavos) && centavos > 0, "El monto debe ser mayor que cero y estar dentro del rango permitido.");
  return centavos;
}

export function saldoEnCentavos(cuenta) {
  const centavos = Math.round(cuenta.saldo * 100);
  exigir(typeof cuenta.saldo === "number" && Number.isSafeInteger(centavos) && centavos >= 0 && centavos / 100 === cuenta.saldo,
    "El saldo de la cuenta no es válido.");
  return centavos;
}

export const esPropia = (cuenta, usuarioId) => String(cuenta.usuarioId) === String(usuarioId);

export function validarOrigen(cuenta, usuarioId) {
  validarCuentaOperable(cuenta);
  exigir(usuarioId != null && esPropia(cuenta, usuarioId), "Selecciona una cuenta que te pertenezca.");
  saldoEnCentavos(cuenta);
  return cuenta;
}

export function validarDestino(origen, destino, usuarioId, modalidad) {
  validarCuentaOperable(destino);
  exigir(String(origen.id) !== String(destino.id), "El origen y el destino deben ser cuentas diferentes.");
  if (modalidad === "propia") exigir(esPropia(destino, usuarioId), "El destino debe ser una cuenta propia.");
  if (modalidad === "tercero") exigir(!esPropia(destino, usuarioId), "Usa la opción entre cuentas propias para ese destino.");
  saldoEnCentavos(destino);
  return destino;
}

export function calcularSaldo(cuenta, variacion) {
  const nuevo = saldoEnCentavos(cuenta) + variacion;
  exigir(nuevo >= 0, "Saldo insuficiente para realizar la operación.");
  exigir(Number.isSafeInteger(nuevo) && Math.round((nuevo / 100) * 100) === nuevo, "El saldo resultante supera el rango permitido.");
  return nuevo / 100;
}
