import { obtenerCuentaPorNumero, validarCuentaOperable } from "./api.js";
import { exigir } from "./validaciones-operaciones.js";

export async function buscarCuentaDestino(numero) {
  const texto = String(numero ?? "").trim();
  exigir(texto, "Escribe el número exacto de la cuenta de destino.");
  const cuenta = await obtenerCuentaPorNumero(texto);
  exigir(cuenta && cuenta.numero === texto, "No existe una cuenta con ese número.");
  return validarCuentaOperable(cuenta);
}
