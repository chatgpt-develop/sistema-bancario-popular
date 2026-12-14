import { ESTADOS_CUENTA } from "./api.js";
import { cargarCuentas, cargarMovimientos, saldoConsolidado } from "./consulta-financiera.js";
import { enmascararCuenta, formatearMoneda, tiposCuenta } from "./formatters.js";
import { crearElemento, elemento, filaMovimiento, habilitarRuta, iniciarVista } from "./finanzas-ui.js";

const estado = elemento("estado");
const estadoMovimientos = elemento("estado-movimientos");
const reintentarMovimientos = elemento("reintentar-movimientos");
const limiteRecientes = 5;

function tarjetaCuenta(cuenta, esDemo) {
  const tarjeta = crearElemento("li", null, "fin-panel fin-cuenta fin-tarjeta-resumen");
  const tipo = tiposCuenta[cuenta.tipo] ?? "Cuenta bancaria";
  const numero = enmascararCuenta(cuenta.numero);
  const bloqueada = cuenta.estado === ESTADOS_CUENTA.BLOQUEADA;
  const estadoCuenta = crearElemento(
    "span", bloqueada ? "Bloqueada" : "Activa", bloqueada ? "fin-etiqueta bloqueada" : "fin-etiqueta"
  );

  const enlace = crearElemento("a", null, "fin-tarjeta-enlace");
  enlace.href = esDemo ? "./login.html" : "./detalle-cuenta.html?id=" + encodeURIComponent(cuenta.id);
  const accion = esDemo ? "Inicia sesión para ver el detalle" : "Ver detalle";
  const textoAccion = crearElemento("span", accion, "fin-tarjeta-accion");
  enlace.append(
    crearElemento("h3", tipo),
    crearElemento("p", numero, "fin-secundario"),
    crearElemento("p", formatearMoneda(cuenta.saldo), "fin-cuenta-saldo"),
    estadoCuenta,
    textoAccion
  );
  tarjeta.append(enlace);
  return tarjeta;
}

async function mostrarMovimientos(cuentas) {
  estadoMovimientos.textContent = "Cargando movimientos…";
  estadoMovimientos.setAttribute("role", "status");
  reintentarMovimientos.hidden = true;
  try {
    const movimientos = (await cargarMovimientos(cuentas, limiteRecientes)).slice(0, limiteRecientes);
    elemento("movimientos").replaceChildren(...movimientos.map(filaMovimiento));
    elemento("tabla").hidden = movimientos.length === 0;
    estadoMovimientos.textContent = movimientos.length ? "" : "Aún no tienes movimientos.";
  } catch (error) {
    console.error(error);
    estadoMovimientos.setAttribute("role", "alert");
    estadoMovimientos.textContent = "No se pudieron cargar los movimientos recientes.";
    reintentarMovimientos.hidden = false;
  }
}

void iniciarVista(estado, async (usuario, { esDemo }) => {
  elemento("saludo").textContent = usuario.nombre ? "Hola, " + usuario.nombre : "Hola";
  const cuentas = await cargarCuentas(usuario.id);
  elemento("saldo").textContent = formatearMoneda(saldoConsolidado(cuentas));
  elemento("sin-cuentas").hidden = cuentas.length > 0;
  elemento("cuentas").replaceChildren(...cuentas.map((cuenta) => tarjetaCuenta(cuenta, esDemo)));
  document.querySelectorAll("[data-ruta-equipo]").forEach(habilitarRuta);
  elemento("resumen").hidden = false;
  estado.textContent = "";
  reintentarMovimientos.addEventListener("click", () => mostrarMovimientos(cuentas));
  await mostrarMovimientos(cuentas);
});
