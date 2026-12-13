import { obtenerUsuarioPorId } from "./api.js";
import { enmascararCuenta, formatearFecha, presentarMonto, tiposMovimiento } from "./formatters.js";

const rutasEquipo = import.meta.glob([
  "../pages/detalle-cuenta.html",
  "../pages/depositar.html",
  "../pages/retirar.html",
  "../pages/transferir.html"
], { query: "?url", import: "default" });

export const elemento = (id) => document.getElementById(id);

export function crearElemento(etiqueta, texto, clase) {
  const nodo = document.createElement(etiqueta);
  if (texto) nodo.textContent = texto;
  if (clase) nodo.className = clase;
  return nodo;
}

export function habilitarRuta(enlace) {
  const ruta = enlace.getAttribute("href");
  const archivo = ruta.split("?")[0].replace("./", "../pages/");
  if (Object.hasOwn(rutasEquipo, archivo)) return;
  enlace.removeAttribute("href");
  enlace.setAttribute("role", "link");
  enlace.setAttribute("aria-disabled", "true");
  enlace.append(crearElemento("small", "Próximamente"));
}

function usuarioDeSesion() {
  // Contrato provisional hasta integrar el módulo de sesión de ROA.
  for (const almacenamiento of [sessionStorage, localStorage]) {
    try {
      const usuario = JSON.parse(almacenamiento.getItem("usuarioActivo"));
      if (Number.isInteger(Number(usuario?.id)) && Number(usuario.id) > 0) return usuario;
    } catch {
      // Una sesión dañada se trata como inexistente.
    }
  }
  return null;
}

export async function iniciarVista(estado, cargar) {
  try {
    const url = new URL(location.href);
    const demo = import.meta.env.DEV ? url.searchParams.get("demo") : null;
    let usuario = usuarioDeSesion();
    if (demo && ["1", "2", "3", "sin-cuentas"].includes(demo)) {
      usuario = demo === "sin-cuentas"
        ? { id: 9999, nombre: "Persona de prueba" }
        : await obtenerUsuarioPorId(demo);
      elemento("demo").hidden = false;
      document.querySelectorAll("[data-mantener-demo]").forEach((enlace) => {
        const destino = new URL(enlace.href);
        destino.searchParams.set("demo", demo);
        enlace.href = destino.href;
      });
    }
    if (!usuario) {
      location.replace("./login.html");
      return;
    }
    await cargar(usuario);
  } catch (error) {
    console.error(error);
    estado.textContent = "No se pudo cargar la información. Comprueba la conexión e inténtalo de nuevo.";
    estado.setAttribute("role", "alert");
    elemento("reintentar").hidden = false;
    elemento("reintentar").addEventListener("click", () => location.reload());
  }
}

export function filaMovimiento(movimiento) {
  const fila = crearElemento("tr");
  const cuenta = enmascararCuenta(movimiento.cuenta.numero);
  const tipo = crearElemento("td", tiposMovimiento[movimiento.tipo] ?? movimiento.tipo);
  if (movimiento.descripcion) {
    tipo.append(crearElemento("small", movimiento.descripcion, "fin-secundario"));
  }
  const monto = presentarMonto(movimiento);
  const importe = crearElemento("td", monto.valor, "fin-importe " + monto.clase);
  if (monto.texto) importe.append(crearElemento("small", monto.texto));
  fila.append(crearElemento("td", formatearFecha(movimiento.fecha)), tipo, crearElemento("td", cuenta), importe);
  return fila;
}
