import { iniciarFormulario, llenarCuentas } from "./operaciones-ui.js";

iniciarFormulario("transferencia", ({ origen, obtenerCuentas }) => {
  const destino = document.getElementById("cuenta-destino");
  return {
    actualizar: () => llenarCuentas(destino, obtenerCuentas(), origen.value),
    datos: () => ({ modalidad: "propia", destinoId: destino.value })
  };
});
