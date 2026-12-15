import { cargarCuentas, cargarMovimientos, filtrarMovimientos, paginarMovimientos } from "./consulta-financiera.js";
import { enmascararCuenta, tiposCuenta, tiposMovimiento } from "./formatters.js";
import { elemento, filaMovimiento, iniciarVista } from "./finanzas-ui.js";

const formulario = elemento("filtros");
const anterior = elemento("anterior");
const siguiente = elemento("siguiente");
const errorFechas = elemento("error-fechas");

void iniciarVista(elemento("estado"), async (usuario) => {
  const cuentas = await cargarCuentas(usuario.id);
  const movimientos = await cargarMovimientos(cuentas);
  let pagina = 1;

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
    const { filas, paginaActual, totalPaginas } = paginarMovimientos(filtrados, pagina);
    pagina = paginaActual;
    elemento("movimientos").replaceChildren(...filas.map(filaMovimiento));
    elemento("tabla").hidden = filas.length === 0;
    elemento("paginacion").hidden = totalPaginas === 1;
    elemento("pagina").textContent = "Página " + pagina + " de " + totalPaginas;
    anterior.disabled = pagina === 1;
    siguiente.disabled = pagina === totalPaginas;
    const resumen = filtrados.length === 1 ? "1 movimiento" : filtrados.length + " movimientos";
    elemento("resultados").textContent = fechasInvalidas ? ""
      : filtrados.length ? resumen + (totalPaginas > 1 ? ". " + elemento("pagina").textContent : "")
        : cuentas.length === 0 ? "Aún no tienes cuentas para consultar."
          : "No hay movimientos para los filtros seleccionados.";
  }

  function reiniciarPagina() {
    pagina = 1;
    mostrarResultados();
  }

  formulario.addEventListener("submit", (evento) => evento.preventDefault());
  formulario.addEventListener("change", reiniciarPagina);
  formulario.addEventListener("reset", (evento) => {
    evento.preventDefault();
    for (const nombre of ["cuenta", "tipo", "desde", "hasta"]) {
      formulario.elements[nombre].value = "";
    }
    reiniciarPagina();
  });
  anterior.addEventListener("click", () => {
    pagina -= 1;
    mostrarResultados();
  });
  siguiente.addEventListener("click", () => {
    pagina += 1;
    mostrarResultados();
  });
  elemento("estado").textContent = "";
  elemento("historial").hidden = false;
  mostrarResultados();
});
