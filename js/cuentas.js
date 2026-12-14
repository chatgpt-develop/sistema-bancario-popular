import {
  crearCuenta,
  eliminarCuentaSinSaldo,
  obtenerCuentas,
  obtenerCuentasPorUsuario,
  obtenerUsuarioPorId,
  ApiError,
  CODIGOS_ERROR,
  ESTADOS_CUENTA,
  TIPOS_CUENTA
} from "./api.js";
import { obtenerSesion } from "./session.js";
import { mostrarError, notificar } from "./ui.js";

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

export const TIPOS_APERTURA = Object.freeze({
  [TIPOS_CUENTA.AHORROS]: { nombre: "Cuenta de ahorros", prefijo: "4001", limiteRetiroDiario: 2000000 },
  [TIPOS_CUENTA.CORRIENTE]: { nombre: "Cuenta corriente", prefijo: "4002", limiteRetiroDiario: 3000000 }
});

const MAX_INTENTOS_NUMERO = 5;

export function formatearNumeroCuenta(prefijo, consecutivo) {
  return `${prefijo}-0000-${String(consecutivo).padStart(4, "0")}`;
}

export function obtenerConsecutivo(numero) {
  return String(numero ?? "").trim().split("-").pop();
}

export function conservaNumero(cuentaCreada, cuentasExistentes) {
  const consecutivo = obtenerConsecutivo(cuentaCreada.numero);
  return cuentasExistentes
    .filter((cuenta) => obtenerConsecutivo(cuenta.numero) === consecutivo)
    .every((cuenta) => Number(cuenta.id) >= Number(cuentaCreada.id));
}

export function generarNumeroCuenta(tipo, cuentasExistentes) {
  const { prefijo } = TIPOS_APERTURA[tipo];
  const mayor = cuentasExistentes.reduce((max, cuenta) => {
    const ultimo = Number(String(cuenta.numero ?? "").split("-").pop());
    return Number.isInteger(ultimo) ? Math.max(max, ultimo) : max;
  }, 0);
  return formatearNumeroCuenta(prefijo, mayor + 1);
}

export function construirNuevaCuenta({ usuario, tipo, cuentasExistentes, hoy = new Date() }) {
  if (!TIPOS_APERTURA[tipo]) {
    throw new ApiError("Solo puedes abrir cuentas de ahorros o corrientes.", { codigo: CODIGOS_ERROR.VALIDACION });
  }
  if (usuario.esMenor) {
    throw new ApiError(
      "Las cuentas para menores de edad se abren en una oficina de Banco Raíz con su representante legal.",
      { codigo: CODIGOS_ERROR.VALIDACION }
    );
  }

  const fecha = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  return {
    usuarioId: usuario.id,
    numero: generarNumeroCuenta(tipo, cuentasExistentes),
    tipo,
    moneda: "COP",
    saldo: 0,
    estado: ESTADOS_CUENTA.ACTIVA,
    fechaApertura: fecha,
    limiteRetiroDiario: TIPOS_APERTURA[tipo].limiteRetiroDiario
  };
}

export async function abrirCuenta(tipo) {
  const sesion = obtenerSesion();
  if (!sesion) {
    throw new ApiError("Tu sesión expiró. Inicia sesión de nuevo.", { codigo: CODIGOS_ERROR.VALIDACION });
  }

  let usuario;
  try {
    usuario = await obtenerUsuarioPorId(sesion.id);
  } catch (error) {
    if (error instanceof ApiError && error.codigo === CODIGOS_ERROR.NO_ENCONTRADO) {
      throw new ApiError("No encontramos tu usuario. Cierra sesión e ingresa de nuevo.", {
        codigo: CODIGOS_ERROR.NO_ENCONTRADO
      });
    }
    throw error;
  }

  for (let intento = 1; intento <= MAX_INTENTOS_NUMERO; intento++) {
    const nuevaCuenta = construirNuevaCuenta({ usuario, tipo, cuentasExistentes: await obtenerCuentas() });

    let creada;
    try {
      creada = await crearCuenta(nuevaCuenta);
    } catch (error) {
      if (!(error instanceof ApiError) || error.codigo !== CODIGOS_ERROR.DUPLICADO) throw error;
      continue;
    }

    if (conservaNumero(creada, await obtenerCuentas())) return creada;
    await eliminarCuentaSinSaldo(creada.id);
  }

  throw new ApiError("No pudimos asignar un número de cuenta. Intenta de nuevo.", {
    codigo: CODIGOS_ERROR.DUPLICADO
  });
}

export function inicializarFormularioApertura() {
  const formulario = document.getElementById("form-abrir-cuenta");
  if (!formulario) return;

  const sesion = obtenerSesion();
  if (!sesion) return;

  if (sesion.esMenor) {
    formulario.hidden = true;
    const aviso = document.getElementById("aviso-menor");
    if (aviso) aviso.hidden = false;
    return;
  }

  const boton = formulario.querySelector('button[type="submit"]');

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const tipo = new FormData(formulario).get("tipo");
    boton.disabled = true;

    try {
      const cuenta = await abrirCuenta(tipo);
      notificar(`${TIPOS_APERTURA[cuenta.tipo].nombre} ${enmascararNumero(cuenta.numero)} abierta`);
      formulario.reset();
      await cargarCuentasUsuario();
    } catch (error) {
      await mostrarError(error, "No se pudo abrir la cuenta");
    } finally {
      boton.disabled = false;
    }
  });
}

function iniciarPagina() {
  cargarCuentasUsuario();
  inicializarFormularioApertura();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarPagina, { once: true });
  } else {
    iniciarPagina();
  }
}
