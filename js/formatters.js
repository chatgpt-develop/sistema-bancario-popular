import { NATURALEZAS, NATURALEZA_POR_TIPO, TIPOS_CUENTA, TIPOS_MOVIMIENTO } from "./api.js";

const monedaCOP = new Intl.NumberFormat("es-CO", {
  style: "currency", currency: "COP", currencyDisplay: "code",
  minimumFractionDigits: 0, maximumFractionDigits: 2
});
const fechaColombia = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit", month: "short", year: "numeric", timeZone: "UTC"
});

export const tiposCuenta = {
  [TIPOS_CUENTA.AHORROS]: "Cuenta de ahorros",
  [TIPOS_CUENTA.CORRIENTE]: "Cuenta corriente",
  [TIPOS_CUENTA.AHORROS_JUVENIL]: "Cuenta de ahorros juvenil"
};

export const tiposMovimiento = {
  [TIPOS_MOVIMIENTO.DEPOSITO]: "Depósito",
  [TIPOS_MOVIMIENTO.RETIRO]: "Retiro",
  [TIPOS_MOVIMIENTO.PAGO]: "Pago",
  [TIPOS_MOVIMIENTO.TRANSFERENCIA_ENVIADA]: "Transferencia enviada",
  [TIPOS_MOVIMIENTO.TRANSFERENCIA_RECIBIDA]: "Transferencia recibida"
};

export function formatearMoneda(monto) {
  return monedaCOP.format(monto);
}

export function formatearFecha(fecha) {
  // La API entrega una fecha civil local. Su día no depende del huso del navegador.
  return fechaColombia.format(new Date(fecha.slice(0, 10) + "T00:00:00Z"));
}

export function enmascararCuenta(numero) {
  const digitos = String(numero ?? "").replace(/\D/g, "");
  return digitos.length > 4 ? "•••• " + digitos.slice(-4) : "••••";
}

export function presentarMonto(movimiento) {
  const naturaleza = movimiento.naturaleza ?? NATURALEZA_POR_TIPO[movimiento.tipo];
  if (naturaleza === NATURALEZAS.CREDITO) {
    return { valor: "+" + formatearMoneda(movimiento.monto), texto: "Ingreso", clase: "ingreso" };
  }
  if (naturaleza === NATURALEZAS.DEBITO) {
    return { valor: "−" + formatearMoneda(movimiento.monto), texto: "Egreso", clase: "egreso" };
  }
  return { valor: formatearMoneda(movimiento.monto), texto: "", clase: "" };
}
