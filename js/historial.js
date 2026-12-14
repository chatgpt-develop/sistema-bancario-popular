import { cargarCuentas, cargarMovimientos } from "./consulta-financiera.js";
import { elemento, filaMovimiento, iniciarVista } from "./finanzas-ui.js";

const estado = elemento("estado");

void iniciarVista(estado, async (usuario) => {
  const cuentas = await cargarCuentas(usuario.id);
  const movimientos = await cargarMovimientos(cuentas);

  if (movimientos.length === 0) {
    estado.textContent = cuentas.length === 0
      ? "Aún no tienes cuentas para consultar."
      : "Aún no tienes movimientos.";
    return;
  }

  elemento("movimientos").replaceChildren(...movimientos.map(filaMovimiento));
  elemento("tabla").hidden = false;
  estado.textContent = "";
});
