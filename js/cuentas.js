import { obtenerCuentasPorUsuario, ESTADOS_CUENTA, TIPOS_CUENTA } from "./api.js";
import { obtenerSesion } from "./session.js";

const NOMBRES_TIPO = {
  [TIPOS_CUENTA.AHORROS]: "Cuenta de ahorros",
  [TIPOS_CUENTA.CORRIENTE]: "Cuenta corriente",
  [TIPOS_CUENTA.AHORROS_JUVENIL]: "Cuenta de ahorros juvenil"
};

const formatoCOP = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  currencyDisplay: "code",
  maximumFractionDigits: 0
});

/* ==========================================================================
   FUNCIONES PURAS (se pueden probar sin navegador)
   ========================================================================== */

/** "COP 6.000.000" */
export function formatearCOP(valor) {
  return formatoCOP.format(Number(valor) || 0).replace(/\s/g, " ");
}

/** "4001-0000-0001" -> "•••• 0001" */
export function enmascararNumero(numero) {
  const digitos = String(numero ?? "").replace(/\D/g, "");
  return `•••• ${digitos.slice(-4)}`;
}

/**
 * Segunda barrera: aunque la API ya filtra por usuarioId, se descarta
 * cualquier cuenta que no pertenezca al usuario de la sesión.
 */
export function filtrarCuentasDeUsuario(cuentas, usuarioId) {
  if (!Array.isArray(cuentas)) return [];
  return cuentas.filter((cuenta) => Number(cuenta.usuarioId) === Number(usuarioId));
}

export function calcularSaldoTotal(cuentas) {
  return cuentas.reduce((total, cuenta) => total + (Number(cuenta.saldo) || 0), 0);
}

/* ==========================================================================
   RENDERIZADO
   ========================================================================== */

function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function crearTarjetaCuenta(cuenta) {
  const item = crear("li", "fin-cuenta");
  item.dataset.cuentaId = cuenta.id;

  item.append(
    crear("h3", "", NOMBRES_TIPO[cuenta.tipo] ?? "Cuenta"),
    crear("p", "fin-numero", enmascararNumero(cuenta.numero)),
    crear("p", "fin-cuenta-saldo", formatearCOP(cuenta.saldo))
  );

  if (cuenta.estado === ESTADOS_CUENTA.BLOQUEADA) {
    item.classList.add("fin-cuenta-bloqueada");
    item.append(crear("p", "fin-etiqueta-bloqueada", "Bloqueada"));
  }

  return item;
}

function mostrarMensaje(lista, titulo, detalle, clase = "fin-vacio") {
  const item = crear("li", clase);
  item.append(crear("p", "fin-vacio-titulo", titulo), crear("p", "", detalle));
  lista.replaceChildren(item);
}

/** Pinta las tarjetas, o el estado vacío si el usuario no tiene cuentas. */
export function renderizarCuentas(lista, cuentas) {
  if (cuentas.length === 0) {
    mostrarMensaje(
      lista,
      "Aún no tienes cuentas",
      "Cuando abras una cuenta en Banco Raíz, aparecerá aquí con su saldo."
    );
    return;
  }
  lista.replaceChildren(...cuentas.map(crearTarjetaCuenta));
}

/* ==========================================================================
   CARGA DESDE LA API
   ========================================================================== */

export async function cargarCuentasUsuario() {
  const lista = document.getElementById("lista-cuentas");
  const saldo = document.getElementById("saldo-consolidado");
  if (!lista) return;

  const sesion = obtenerSesion();
  if (!sesion) return; // session.js ya está redirigiendo al login

  lista.setAttribute("aria-busy", "true");
  mostrarMensaje(lista, "Cargando tus cuentas…", "Un momento, por favor.");

  try {
    const cuentas = filtrarCuentasDeUsuario(await obtenerCuentasPorUsuario(sesion.id), sesion.id);
    renderizarCuentas(lista, cuentas);
    if (saldo) saldo.textContent = formatearCOP(calcularSaldoTotal(cuentas));
  } catch (error) {
    console.error(error);
    mostrarMensaje(
      lista,
      "No pudimos cargar tus cuentas",
      error?.message ?? "Intenta de nuevo en unos minutos.",
      "fin-vacio fin-vacio-error"
    );
    if (saldo) saldo.textContent = "—";
  } finally {
    lista.removeAttribute("aria-busy");
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", cargarCuentasUsuario, { once: true });
  } else {
    cargarCuentasUsuario();
  }
}
