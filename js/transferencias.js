import { iniciarFormulario, llenarCuentas } from "./operaciones-ui.js";
import { buscarCuentaDestino } from "./busqueda-cuenta-destino.js";
import { enmascararCuenta, tiposCuenta } from "./formatters.js";
import { mostrarError } from "./ui.js";
import { esPropia, exigir } from "./validaciones-operaciones.js";

iniciarFormulario("transferencia", ({ origen, usuarioId, obtenerCuentas }) => {
  const destino = document.getElementById("cuenta-destino");
  const modalidad = document.getElementById("modalidad");
  const numero = document.getElementById("numero-destino");
  const boton = document.getElementById("buscar-destino");
  const resultado = document.getElementById("resultado-destino");
  let cuentaEncontrada = null;
  let version = 0;

  function limpiar() {
    version++;
    cuentaEncontrada = null;
    resultado.textContent = "";
  }

  modalidad.addEventListener("change", () => {
    limpiar();
    const propia = modalidad.value === "propia";
    document.getElementById("destino-propio").hidden = !propia;
    document.getElementById("destino-tercero").hidden = propia;
    destino.disabled = !propia;
    numero.disabled = propia;
  });
  numero.addEventListener("input", limpiar);
  boton.addEventListener("click", async () => {
    limpiar();
    const consulta = version;
    const valor = numero.value.trim();
    boton.disabled = true;
    resultado.textContent = "Buscando cuenta…";
    try {
      const cuenta = await buscarCuentaDestino(valor);
      if (consulta !== version || modalidad.value !== "tercero") return;
      exigir(!esPropia(cuenta, usuarioId), "Esta cuenta es tuya. Usa la opción entre mis cuentas.");
      cuentaEncontrada = cuenta;
      resultado.textContent = `${tiposCuenta[cuenta.tipo] ?? "Cuenta"} · ${enmascararCuenta(cuenta.numero)} · Activa`;
    } catch (error) {
      if (consulta !== version) return;
      resultado.textContent = error.message;
      await mostrarError(error);
    } finally {
      boton.disabled = false;
    }
  });

  return {
    actualizar: () => llenarCuentas(destino, obtenerCuentas(), origen.value),
    datos: () => {
      if (modalidad.value === "propia") return { modalidad: "propia", destinoId: destino.value };
      exigir(cuentaEncontrada && cuentaEncontrada.numero === numero.value.trim(), "Busca y verifica la cuenta de destino primero.");
      return { modalidad: "tercero", destinoId: cuentaEncontrada.id, destinoNumero: cuentaEncontrada.numero };
    },
    limpiar: () => { numero.value = ""; limpiar(); }
  };
});
