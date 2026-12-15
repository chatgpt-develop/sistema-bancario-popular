import { obtenerCuentasPorUsuario, obtenerMovimientosPorCuenta } from "./api.js";

export async function cargarCuentas(usuarioId) {
  const cuentas = await obtenerCuentasPorUsuario(usuarioId);
  return cuentas.filter((cuenta) => String(cuenta.usuarioId) === String(usuarioId));
}

export async function cargarMovimientos(cuentas, limite) {
  const grupos = await Promise.all(cuentas.map(async (cuenta) => {
    const movimientos = await obtenerMovimientosPorCuenta(cuenta.id, { limite });
    return movimientos
      .filter((movimiento) => String(movimiento.cuentaId) === String(cuenta.id))
      .map((movimiento) => ({ ...movimiento, cuenta }));
  }));
  return grupos.flat().sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export function saldoConsolidado(cuentas) {
  // Sumar centavos evita acumular residuos de punto flotante en el total.
  return cuentas.reduce((total, cuenta) => total + Math.round(cuenta.saldo * 100), 0) / 100;
}

export function filtrarMovimientos(movimientos, { cuenta, tipo, desde, hasta }) {
  return movimientos.filter((movimiento) => {
    const dia = movimiento.fecha.slice(0, 10);
    return (!cuenta || String(movimiento.cuentaId) === cuenta)
      && (!tipo || movimiento.tipo === tipo)
      && (!desde || dia >= desde)
      && (!hasta || dia <= hasta);
  });
}

export const MOVIMIENTOS_POR_PAGINA = 10;

export function paginarMovimientos(movimientos, pagina) {
  const totalPaginas = Math.max(1, Math.ceil(movimientos.length / MOVIMIENTOS_POR_PAGINA));
  const paginaActual = Math.max(1, Math.min(pagina, totalPaginas));
  const inicio = (paginaActual - 1) * MOVIMIENTOS_POR_PAGINA;
  return {
    filas: movimientos.slice(inicio, inicio + MOVIMIENTOS_POR_PAGINA),
    paginaActual,
    totalPaginas
  };
}
