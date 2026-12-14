import {
  actualizarCuenta,
  crearCuenta,
  eliminarCuentaSinSaldo,
  obtenerCuentaPorId,
  obtenerCuentas,
  obtenerCuentasPorUsuario,
  obtenerMovimientosPorCuenta,
  obtenerUsuarioPorId,
  ApiError,
  CODIGOS_ERROR,
  ESTADOS_CUENTA,
  NATURALEZAS,
  TIPOS_CUENTA,
  TIPOS_MOVIMIENTO
} from "./api.js";
import { obtenerSesion } from "./session.js";
import { alerta, confirmar, mostrarError, notificar } from "./ui.js";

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

export function rutaDetalleCuenta(id) {
  return `./detalle-cuenta.html?id=${encodeURIComponent(id)}`;
}

function crearTarjetaCuenta(cuenta) {
  const item = crear("li", "fin-cuenta relative transition-shadow hover:shadow-md");
  item.dataset.cuentaId = cuenta.id;

  const nombre = NOMBRES_TIPO[cuenta.tipo] ?? "Cuenta";
  const enlace = crear("a", "after:absolute after:inset-0 after:rounded-2xl", nombre);
  enlace.href = rutaDetalleCuenta(cuenta.id);
  enlace.setAttribute("aria-label", `${nombre} ${enmascararNumero(cuenta.numero)}, ver detalle`);

  const titulo = crear("h3");
  titulo.append(enlace);

  item.append(
    titulo,
    crear("p", "fin-numero", enmascararNumero(cuenta.numero)),
    crear("p", "fin-cuenta-saldo", formatearCOP(cuenta.saldo)),
    crear("p", "mt-2 text-sm font-semibold text-primario", "Ver detalle →")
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

export function obtenerIdDeUrl(busqueda = window.location.search) {
  const valor = new URLSearchParams(busqueda).get("id");
  if (!valor || !/^\d+$/.test(valor)) return null;
  const id = Number(valor);
  return id > 0 ? id : null;
}

export function esCuentaDelUsuario(cuenta, usuarioId) {
  return Boolean(cuenta) && usuarioId != null && Number(cuenta.usuarioId) === Number(usuarioId);
}

export async function obtenerCuentaDelUsuario(id, usuarioId) {
  if (!id || !usuarioId) return null;
  try {
    const cuenta = await obtenerCuentaPorId(id);
    return esCuentaDelUsuario(cuenta, usuarioId) ? cuenta : null;
  } catch (error) {
    if (error instanceof ApiError && error.codigo === CODIGOS_ERROR.NO_ENCONTRADO) return null;
    throw error;
  }
}

function formatearFecha(fecha) {
  if (!fecha) return "—";
  const [anio, mes, dia] = String(fecha).slice(0, 10).split("-").map(Number);
  return new Date(anio, mes - 1, dia).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function crearDato(etiqueta, valor) {
  const fila = crear("div", "flex flex-col gap-1 border-b border-[#d5e1e3] py-3 sm:flex-row sm:justify-between");
  fila.append(crear("dt", "text-sm text-[#425c65]", etiqueta), crear("dd", "font-semibold", valor));
  return fila;
}

function mostrarAvisoDetalle(contenedor, titulo, detalle, clase = "fin-vacio") {
  const aviso = crear("div", clase);
  aviso.append(crear("p", "fin-vacio-titulo", titulo), crear("p", "", detalle));
  contenedor.replaceChildren(aviso);
}

export function renderizarDetalleCuenta(contenedor, cuenta) {
  const nombre = NOMBRES_TIPO[cuenta.tipo] ?? "Cuenta";
  const bloqueada = cuenta.estado === ESTADOS_CUENTA.BLOQUEADA;

  const resumen = crear("section", "fin-saldo");
  resumen.setAttribute("aria-labelledby", "titulo-detalle");
  const titulo = crear("h2", "", nombre);
  titulo.id = "titulo-detalle";
  resumen.append(titulo, crear("p", "", formatearCOP(cuenta.saldo)));

  const datos = crear("dl", "fin-cuenta mt-6");
  datos.append(
    crearDato("Número de cuenta", cuenta.numero),
    crearDato("Estado", bloqueada ? "Bloqueada" : "Activa"),
    crearDato("Moneda", cuenta.moneda ?? "COP"),
    crearDato("Fecha de apertura", formatearFecha(cuenta.fechaApertura)),
    crearDato("Límite de retiro diario", formatearCOP(cuenta.limiteRetiroDiario))
  );

  if (bloqueada) {
    datos.append(
      crearDato("Motivo del bloqueo", cuenta.motivoBloqueo ?? "—"),
      crearDato("Fecha del bloqueo", formatearFecha(cuenta.fechaBloqueo))
    );
  }

  const acciones = crear("div", "mt-4 flex flex-wrap items-center gap-3");
  const boton = crear(
    "button",
    bloqueada
      ? "rounded-lg bg-primario px-4 py-2 font-semibold text-white transition-colors hover:bg-primario-oscuro disabled:cursor-wait disabled:opacity-60 cursor-pointer"
      : "rounded-lg border border-error px-4 py-2 font-semibold text-error transition-colors hover:bg-error hover:text-white disabled:cursor-wait disabled:opacity-60 cursor-pointer",
    bloqueada ? "Desbloquear cuenta" : "Bloquear cuenta"
  );
  boton.type = "button";
  boton.id = "btn-estado-cuenta";
  boton.dataset.accion = bloqueada ? "desbloquear" : "bloquear";
  acciones.append(boton);

  if (bloqueada) {
    acciones.append(
      crear("p", "text-sm text-error", "Esta cuenta no admite retiros, pagos ni transferencias mientras esté bloqueada.")
    );
  }

  contenedor.replaceChildren(resumen, datos, acciones);
  document.title = `${nombre} ${enmascararNumero(cuenta.numero)} | Banco Raíz`;
}

export const MOTIVOS_BLOQUEO = Object.freeze([
  "Pérdida o robo de tarjeta débito",
  "Sospecha de fraude",
  "Bloqueo preventivo solicitado por el titular"
]);

async function obtenerCuentaPropiaOFallar(id) {
  const sesion = obtenerSesion();
  if (!sesion) {
    throw new ApiError("Tu sesión expiró. Inicia sesión de nuevo.", { codigo: CODIGOS_ERROR.VALIDACION });
  }
  const cuenta = await obtenerCuentaDelUsuario(id, sesion.id);
  if (!cuenta) {
    throw new ApiError("La cuenta no existe o no pertenece a tu usuario.", { codigo: CODIGOS_ERROR.NO_ENCONTRADO });
  }
  return cuenta;
}

export async function bloquearCuenta(id, motivo) {
  if (!MOTIVOS_BLOQUEO.includes(motivo)) {
    throw new ApiError("Selecciona un motivo de bloqueo válido.", { codigo: CODIGOS_ERROR.VALIDACION });
  }
  const cuenta = await obtenerCuentaPropiaOFallar(id);
  if (cuenta.estado === ESTADOS_CUENTA.BLOQUEADA) {
    throw new ApiError("La cuenta ya está bloqueada.", { codigo: CODIGOS_ERROR.VALIDACION });
  }
  const hoy = new Date();
  const fecha = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  return actualizarCuenta(cuenta.id, {
    estado: ESTADOS_CUENTA.BLOQUEADA,
    motivoBloqueo: motivo,
    fechaBloqueo: fecha
  });
}

export async function desbloquearCuenta(id) {
  const cuenta = await obtenerCuentaPropiaOFallar(id);
  if (cuenta.estado !== ESTADOS_CUENTA.BLOQUEADA) {
    throw new ApiError("La cuenta ya está activa.", { codigo: CODIGOS_ERROR.VALIDACION });
  }
  return actualizarCuenta(cuenta.id, {
    estado: ESTADOS_CUENTA.ACTIVA,
    motivoBloqueo: null,
    fechaBloqueo: null
  });
}

async function pedirMotivoBloqueo(cuenta) {
  const { isConfirmed, value } = await alerta.fire({
    icon: "warning",
    title: "¿Bloquear esta cuenta?",
    text: `Mientras la cuenta ${enmascararNumero(cuenta.numero)} esté bloqueada no podrá hacer retiros, pagos ni transferencias, ni recibir dinero.`,
    input: "select",
    inputOptions: Object.fromEntries(MOTIVOS_BLOQUEO.map((motivo) => [motivo, motivo])),
    inputPlaceholder: "Selecciona el motivo",
    inputValidator: (valor) => (!valor ? "Selecciona el motivo del bloqueo." : undefined),
    showCancelButton: true,
    confirmButtonText: "Sí, bloquear",
    confirmButtonColor: "#b91c1c",
    reverseButtons: true
  });
  return isConfirmed ? value : null;
}

async function cambiarEstadoDesdeDetalle(cuenta, boton) {
  const bloquear = cuenta.estado !== ESTADOS_CUENTA.BLOQUEADA;

  let motivo = null;
  if (bloquear) {
    motivo = await pedirMotivoBloqueo(cuenta);
    if (!motivo) return;
  } else {
    const aceptado = await confirmar(
      `La cuenta ${enmascararNumero(cuenta.numero)} volverá a admitir operaciones.`,
      "¿Desbloquear esta cuenta?",
      "Sí, desbloquear"
    );
    if (!aceptado) return;
  }

  boton.disabled = true;
  try {
    if (bloquear) {
      await bloquearCuenta(cuenta.id, motivo);
      notificar("La cuenta quedó bloqueada", "info");
    } else {
      await desbloquearCuenta(cuenta.id);
      notificar("La cuenta quedó activa");
    }
    await cargarDetalleCuenta();
  } catch (error) {
    boton.disabled = false;
    await mostrarError(error, "No se pudo cambiar el estado de la cuenta");
  }
}

const NOMBRES_MOVIMIENTO = {
  [TIPOS_MOVIMIENTO.DEPOSITO]: "Consignación",
  [TIPOS_MOVIMIENTO.RETIRO]: "Retiro",
  [TIPOS_MOVIMIENTO.PAGO]: "Pago",
  [TIPOS_MOVIMIENTO.TRANSFERENCIA_ENVIADA]: "Transferencia enviada",
  [TIPOS_MOVIMIENTO.TRANSFERENCIA_RECIBIDA]: "Transferencia recibida"
};

export function filtrarMovimientosDeCuenta(movimientos, cuentaId) {
  if (!Array.isArray(movimientos)) return [];
  return movimientos
    .filter((movimiento) => Number(movimiento.cuentaId) === Number(cuentaId))
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || Number(b.id) - Number(a.id));
}

export function formatearMontoMovimiento(movimiento) {
  const signo = movimiento.naturaleza === NATURALEZAS.CREDITO ? "+" : "−";
  return `${signo} ${formatearCOP(movimiento.monto)}`;
}

export function formatearFechaHora(fecha) {
  if (!fecha) return "—";
  const [dia, hora = "00:00"] = String(fecha).split("T");
  const [anio, mes, diaMes] = dia.split("-").map(Number);
  const [horas, minutos] = hora.split(":").map(Number);
  return new Date(anio, mes - 1, diaMes, horas, minutos).toLocaleString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function crearFilaMovimiento(movimiento) {
  const esCredito = movimiento.naturaleza === NATURALEZAS.CREDITO;
  const tipo = NOMBRES_MOVIMIENTO[movimiento.tipo] ?? "Movimiento";

  const item = crear("li", "flex flex-col gap-1 border-b border-[#d5e1e3] py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between");
  item.dataset.movimientoId = movimiento.id;

  const info = crear("div", "min-w-0");
  info.append(
    crear("p", "font-semibold", movimiento.descripcion || tipo),
    crear("p", "text-sm text-[#425c65]", `${formatearFechaHora(movimiento.fecha)} · ${tipo}`)
  );

  const valores = crear("div", "sm:text-right");
  valores.append(
    crear("p", `font-bold ${esCredito ? "text-exito" : "text-error"}`, formatearMontoMovimiento(movimiento)),
    crear("p", "text-sm text-[#425c65]", `Saldo: ${formatearCOP(movimiento.saldoPosterior)}`)
  );

  item.append(info, valores);
  return item;
}

function crearSeccionMovimientos() {
  const seccion = crear("section", "fin-seccion");
  seccion.id = "movimientos-cuenta";
  seccion.setAttribute("aria-labelledby", "titulo-movimientos");
  const titulo = crear("h2", "", "Movimientos");
  titulo.id = "titulo-movimientos";
  seccion.append(titulo);
  return seccion;
}

export function renderizarMovimientos(seccion, movimientos) {
  const titulo = seccion.querySelector("h2");

  if (movimientos.length === 0) {
    const vacio = crear("div", "fin-vacio");
    vacio.append(
      crear("p", "fin-vacio-titulo", "Sin movimientos"),
      crear("p", "", "Esta cuenta aún no tiene movimientos.")
    );
    seccion.replaceChildren(titulo, vacio);
    return;
  }

  const lista = crear("ul", "fin-cuenta");
  lista.append(...movimientos.map(crearFilaMovimiento));
  seccion.replaceChildren(titulo, lista);
}

export async function cargarDetalleCuenta() {
  const contenedor = document.getElementById("detalle-cuenta");
  if (!contenedor) return;

  const sesion = obtenerSesion();
  if (!sesion) return;

  contenedor.setAttribute("aria-busy", "true");
  mostrarAvisoDetalle(contenedor, "Cargando la cuenta…", "Un momento, por favor.");

  try {
    const cuenta = await obtenerCuentaDelUsuario(obtenerIdDeUrl(), sesion.id);
    if (!cuenta) {
      mostrarAvisoDetalle(
        contenedor,
        "Cuenta no disponible",
        "La cuenta que buscas no existe o no pertenece a tu usuario."
      );
      return;
    }
    renderizarDetalleCuenta(contenedor, cuenta);

    const botonEstado = contenedor.querySelector("#btn-estado-cuenta");
    botonEstado?.addEventListener("click", () => cambiarEstadoDesdeDetalle(cuenta, botonEstado));

    const seccion = crearSeccionMovimientos();
    seccion.setAttribute("aria-busy", "true");
    seccion.append(crear("p", "fin-vacio", "Cargando movimientos…"));
    contenedor.append(seccion);

    try {
      const movimientos = filtrarMovimientosDeCuenta(await obtenerMovimientosPorCuenta(cuenta.id), cuenta.id);
      renderizarMovimientos(seccion, movimientos);
    } catch (error) {
      console.error(error);
      const aviso = crear("div", "fin-vacio fin-vacio-error");
      aviso.append(
        crear("p", "fin-vacio-titulo", "No pudimos cargar los movimientos"),
        crear("p", "", error?.message ?? "Intenta de nuevo en unos minutos.")
      );
      seccion.replaceChildren(seccion.querySelector("h2"), aviso);
    } finally {
      seccion.removeAttribute("aria-busy");
    }
  } catch (error) {
    console.error(error);
    mostrarAvisoDetalle(
      contenedor,
      "No pudimos cargar la cuenta",
      error?.message ?? "Intenta de nuevo en unos minutos.",
      "fin-vacio fin-vacio-error"
    );
  } finally {
    contenedor.removeAttribute("aria-busy");
  }
}

function iniciarPagina() {
  cargarCuentasUsuario();
  inicializarFormularioApertura();
  cargarDetalleCuenta();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarPagina, { once: true });
  } else {
    iniciarPagina();
  }
}
