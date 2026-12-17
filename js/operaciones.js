import { crearMovimiento, TIPOS_MOVIMIENTO, ApiError } from "./api.js";
import { prepararOperacion, comprobarPlanVigente, aplicarSaldos } from "./saldos-operaciones.js";
import { exigir } from "./validaciones-operaciones.js";

function fechaLocal() {
  const ahora = new Date();
  return new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
}

export function movimientosDe(plan, referencia, fecha = fechaLocal()) {
  const tipos = TIPOS_MOVIMIENTO;
  const base = { monto: plan.monto, fecha, referencia };
  const [origen, destino] = plan.cambios;
  if (plan.tipo !== "transferencia") return [{ ...base, cuentaId: origen.cuenta.id,
    tipo: plan.tipo === "deposito" ? tipos.DEPOSITO : tipos.RETIRO,
    saldoPosterior: origen.saldo, descripcion: plan.tipo === "deposito" ? "Depósito en cuenta" : "Retiro de cuenta" }];
  return [
    { ...base, cuentaId: origen.cuenta.id, cuentaContraparteId: destino.cuenta.id,
      tipo: tipos.TRANSFERENCIA_ENVIADA, saldoPosterior: origen.saldo, descripcion: "Transferencia enviada" },
    { ...base, cuentaId: destino.cuenta.id, cuentaContraparteId: origen.cuenta.id,
      tipo: tipos.TRANSFERENCIA_RECIBIDA, saldoPosterior: destino.saldo, descripcion: "Transferencia recibida" }
  ];
}

export class OperacionParcialError extends ApiError {
  constructor(referencia, avance, causa) {
    super(`No se pudo confirmar la operación completa. No repitas el envío. Informa al equipo la referencia ${referencia} para revisar saldos y movimientos.`,
      { detalle: { referencia, avance, causa } });
    this.name = "OperacionParcialError";
    this.referencia = referencia;
  }
}

// Impide dobles envíos en esta instancia del módulo, no en otras pestañas o clientes.
let ejecutando = false;
export async function ejecutarOperacion(datos, pedirConfirmacion) {
  exigir(!ejecutando, "Ya hay una operación en curso.");
  ejecutando = true;
  try {
    const inicial = await prepararOperacion(datos);
    if (!await pedirConfirmacion(inicial)) return null;
    const plan = await prepararOperacion(datos);
    comprobarPlanVigente(inicial, plan);
    const referencia = `OP-${crypto.randomUUID()}`;
    const movimientos = movimientosDe(plan, referencia);
    const avance = { intento: null, saldos: [], movimientos: [] };
    try {
      await aplicarSaldos(plan, avance);
      for (const movimiento of movimientos) {
        avance.intento = `registrar movimiento en cuenta ${movimiento.cuentaId}`;
        const guardado = await crearMovimiento(movimiento);
        exigir(guardado?.id != null && guardado.referencia === referencia, "La API no confirmó el movimiento.");
        avance.movimientos.push(guardado.id);
      }
    } catch (causa) {
      // Un fallo de red puede ocurrir después de que el servidor haya escrito.
      // No revertir ni reintentar automáticamente sin saber el estado real.
      throw new OperacionParcialError(referencia, avance, causa);
    }
    return { ...plan, referencia };
  } finally {
    ejecutando = false;
  }
}
