import { confirmar } from "./ui.js";
import { enmascararCuenta, formatearMoneda } from "./formatters.js";

export function confirmarOperacion(plan) {
  const { tipo, origen, destino, monto } = plan;
  const textos = [
    `Monto: ${formatearMoneda(monto)}.`,
    `${tipo === "deposito" ? "Cuenta a abonar" : "Cuenta de origen"}: ${enmascararCuenta(origen.numero)}.`
  ];
  if (destino) textos.push(`Cuenta de destino: ${enmascararCuenta(destino.numero)}.`);
  const titulos = { deposito: "Confirmar depósito", retiro: "Confirmar retiro", transferencia: "Confirmar transferencia" };
  return confirmar(textos.join(" "), titulos[tipo], "Sí, confirmar");
}
