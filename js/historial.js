import { cargarCuentas, cargarMovimientos, filtrarMovimientos } from "./consulta-financiera.js";
import { enmascararCuenta, tiposCuenta, tiposMovimiento } from "./formatters.js";
import { elemento, filaMovimiento, iniciarVista } from "./finanzas-ui.js";

const formulario = elemento("filtros");
const errorFechas = elemento("error-fechas");

void iniciarVista(elemento("estado"), async (usuario) => {
  const cuentas = await cargarCuentas(usuario.id);
  const movimientos = await cargarMovimientos(cuentas);

  for (const cuenta of cuentas) {
    const tipo = tiposCuenta[cuenta.tipo] ?? "Cuenta";
    formulario.elements.cuenta.add(new Option(tipo + " " + enmascararCuenta(cuenta.numero), cuenta.id));
  }
  for (const [tipo, etiqueta] of Object.entries(tiposMovimiento)) {
    formulario.elements.tipo.add(new Option(etiqueta, tipo));
  }

  function mostrarResultados() {
    const filtros = Object.fromEntries(new FormData(formulario));
    const fechasInvalidas = Boolean(filtros.desde && filtros.hasta && filtros.desde > filtros.hasta);
    errorFechas.hidden = !fechasInvalidas;
    errorFechas.textContent = fechasInvalidas ? "La fecha inicial debe ser anterior o igual a la final." : "";
    for (const campo of ["desde", "hasta"]) {
      formulario.elements[campo].setAttribute("aria-invalid", String(fechasInvalidas));
    }

    const filtrados = fechasInvalidas ? [] : filtrarMovimientos(movimientos, filtros);
    elemento("movimientos").replaceChildren(...filtrados.map(filaMovimiento));
    elemento("tabla").hidden = filtrados.length === 0;
    const resumen = filtrados.length === 1 ? "1 movimiento" : filtrados.length + " movimientos";
    elemento("resultados").textContent = fechasInvalidas ? ""
      : filtrados.length ? resumen
        : cuentas.length === 0 ? "Aún no tienes cuentas para consultar."
          : "No hay movimientos para los filtros seleccionados.";
  }

  formulario.addEventListener("submit", (evento) => evento.preventDefault());
  formulario.addEventListener("change", mostrarResultados);
  formulario.addEventListener("reset", (evento) => {
    evento.preventDefault();
    for (const nombre of ["cuenta", "tipo", "desde", "hasta"]) {
      formulario.elements[nombre].value = "";
    }
    mostrarResultados();
  });
  elemento("estado").textContent = "";
  elemento("historial").hidden = false;
  mostrarResultados();
});
