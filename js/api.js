import { ENDPOINTS } from "./config.js";

export const TIPOS_CUENTA = Object.freeze({
  AHORROS: "ahorros",
  CORRIENTE: "corriente",
  AHORROS_JUVENIL: "ahorros_juvenil"
});

export const ESTADOS_CUENTA = Object.freeze({
  ACTIVA: "activa",
  BLOQUEADA: "bloqueada"
});

export const TIPOS_MOVIMIENTO = Object.freeze({
  DEPOSITO: "deposito",
  RETIRO: "retiro",
  PAGO: "pago",
  TRANSFERENCIA_ENVIADA: "transferencia_enviada",
  TRANSFERENCIA_RECIBIDA: "transferencia_recibida"
});

export const NATURALEZAS = Object.freeze({
  CREDITO: "credito",
  DEBITO: "debito"
});

export const NATURALEZA_POR_TIPO = Object.freeze({
  [TIPOS_MOVIMIENTO.DEPOSITO]: NATURALEZAS.CREDITO,
  [TIPOS_MOVIMIENTO.TRANSFERENCIA_RECIBIDA]: NATURALEZAS.CREDITO,
  [TIPOS_MOVIMIENTO.RETIRO]: NATURALEZAS.DEBITO,
  [TIPOS_MOVIMIENTO.PAGO]: NATURALEZAS.DEBITO,
  [TIPOS_MOVIMIENTO.TRANSFERENCIA_ENVIADA]: NATURALEZAS.DEBITO
});

export const CODIGOS_ERROR = Object.freeze({
  RED: "RED",
  NO_ENCONTRADO: "NO_ENCONTRADO",
  VALIDACION: "VALIDACION",
  HTTP: "HTTP",
  DUPLICADO: "DUPLICADO",
  CUENTA_BLOQUEADA: "CUENTA_BLOQUEADA"
});

export class ApiError extends Error {
  constructor(message, { codigo = CODIGOS_ERROR.HTTP, status = 0, url = "", detalle = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.codigo = codigo;
    this.status = status;
    this.url = url;
    this.detalle = detalle;
  }
}

async function request(url, opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(url, {
      ...opciones,
      headers: { "Content-Type": "application/json", ...opciones.headers }
    });
  } catch (error) {
    throw new ApiError("No se pudo conectar con el servidor. Verifica que JSON Server esté corriendo.", {
      codigo: CODIGOS_ERROR.RED,
      url,
      detalle: error
    });
  }

  if (respuesta.status === 404) {
    throw new ApiError("El recurso solicitado no existe.", {
      codigo: CODIGOS_ERROR.NO_ENCONTRADO,
      status: 404,
      url
    });
  }

  if (!respuesta.ok) {
    throw new ApiError(`El servidor respondió con un error (${respuesta.status}).`, {
      codigo: CODIGOS_ERROR.HTTP,
      status: respuesta.status,
      url,
      detalle: await respuesta.text().catch(() => null)
    });
  }

  if (respuesta.status === 204) return null;
  return respuesta.json();
}

const get = (url) => request(url);
const post = (url, datos) => request(url, { method: "POST", body: JSON.stringify(datos) });
const patch = (url, cambios) => request(url, { method: "PATCH", body: JSON.stringify(cambios) });
const eliminar = (url) => request(url, { method: "DELETE" });

function query(parametros = {}) {
  const params = new URLSearchParams();
  for (const [clave, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== null && valor !== "") params.append(clave, valor);
  }
  const texto = params.toString();
  return texto ? `?${texto}` : "";
}

function validar(condicion, mensaje) {
  if (!condicion) throw new ApiError(mensaje, { codigo: CODIGOS_ERROR.VALIDACION });
}

function validarId(id, nombre = "id") {
  const esTexto = typeof id === "number" || typeof id === "string";
  validar(esTexto && /^[1-9]\d*$/.test(String(id)), `El ${nombre} no es válido.`);
}

function sinId(cambios = {}) {
  const { id, ...resto } = cambios;
  return resto;
}

function fechaActual() {
  const ahora = new Date();
  const desfase = ahora.getTimezoneOffset() * 60000;
  return new Date(ahora - desfase).toISOString().slice(0, 19);
}

export function obtenerUsuarios() {
  return get(ENDPOINTS.usuarios);
}

export function obtenerUsuarioPorId(id) {
  validarId(id, "id de usuario");
  return get(`${ENDPOINTS.usuarios}/${id}`);
}

export async function obtenerUsuarioPorEmail(email) {
  validar(typeof email === "string" && email.includes("@"), "El correo no es válido.");
  const usuarios = await get(`${ENDPOINTS.usuarios}${query({ email: email.trim().toLowerCase() })}`);
  return usuarios[0] ?? null;
}

export function obtenerMenoresACargo(tutorId) {
  validarId(tutorId, "id del tutor");
  return get(`${ENDPOINTS.usuarios}${query({ tutorId })}`);
}

export async function hashearPassword(password) {
  const bytes = new TextEncoder().encode(String(password ?? ""));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function crearUsuario(datos) {
  validar(datos?.nombre && datos?.apellido, "El nombre y el apellido son obligatorios.");
  validar(datos?.email?.includes("@"), "El correo no es válido.");
  validar(datos?.numeroDocumento, "El número de documento es obligatorio.");
  validar(!datos.esMenor || datos.tutorId, "Un usuario menor de edad necesita un tutor.");
  return post(ENDPOINTS.usuarios, {
    rol: "cliente",
    esMenor: false,
    tutorId: null,
    fechaRegistro: fechaActual().slice(0, 10),
    ...sinId(datos),
    email: datos.email.trim().toLowerCase(),
    password: await hashearPassword(datos.password)
  });
}

export async function actualizarUsuario(id, cambios) {
  validarId(id, "id de usuario");
  const datos = sinId(cambios);
  if (datos.password !== undefined) datos.password = await hashearPassword(datos.password);
  return patch(`${ENDPOINTS.usuarios}/${id}`, datos);
}

export function obtenerCuentas() {
  return get(ENDPOINTS.cuentas);
}

export function obtenerCuentasPorUsuario(usuarioId) {
  validarId(usuarioId, "id de usuario");
  return get(`${ENDPOINTS.cuentas}${query({ usuarioId })}`);
}

export function obtenerCuentaPorId(id) {
  validarId(id, "id de cuenta");
  return get(`${ENDPOINTS.cuentas}/${id}`);
}

export async function obtenerCuentaPorNumero(numero) {
  validar(typeof numero === "string" && numero.trim(), "El número de cuenta es obligatorio.");
  const cuentas = await get(`${ENDPOINTS.cuentas}${query({ numero: numero.trim() })}`);
  return cuentas[0] ?? null;
}

export async function crearCuenta(datos) {
  validarId(datos?.usuarioId, "titular de la cuenta");
  validar(Object.values(TIPOS_CUENTA).includes(datos.tipo), "El tipo de cuenta no es válido.");
  validar(typeof datos.numero === "string" && datos.numero.trim(), "El número de cuenta debe ser un texto.");

  const numero = datos.numero.trim();
  if (await obtenerCuentaPorNumero(numero)) {
    throw new ApiError(`El número de cuenta ${numero} ya existe.`, { codigo: CODIGOS_ERROR.DUPLICADO });
  }

  return post(ENDPOINTS.cuentas, {
    moneda: "COP",
    saldo: 0,
    estado: ESTADOS_CUENTA.ACTIVA,
    fechaApertura: fechaActual().slice(0, 10),
    ...sinId(datos),
    numero
  });
}

export async function actualizarCuenta(id, cambios) {
  validarId(id, "id de cuenta");
  if (cambios?.estado !== undefined) {
    validar(Object.values(ESTADOS_CUENTA).includes(cambios.estado), "El estado de cuenta no es válido.");
  }
  if (cambios?.saldo !== undefined) {
    validar(Number.isFinite(cambios.saldo) && cambios.saldo >= 0, "El saldo no puede ser negativo.");
    await verificarCuentasOperables(id);
  }
  return patch(`${ENDPOINTS.cuentas}/${id}`, sinId(cambios));
}

export function validarCuentaOperable(cuenta) {
  if (cuenta?.estado === ESTADOS_CUENTA.BLOQUEADA) {
    throw new ApiError("La cuenta está bloqueada y no admite operaciones.", {
      codigo: CODIGOS_ERROR.CUENTA_BLOQUEADA,
      detalle: { cuentaId: cuenta.id }
    });
  }
  validar(cuenta?.estado === ESTADOS_CUENTA.ACTIVA, "La cuenta no está disponible para operaciones.");
  return cuenta;
}

export async function verificarCuentasOperables(...ids) {
  const cuentas = await Promise.all(ids.filter((id) => id != null).map((id) => obtenerCuentaPorId(id)));
  cuentas.forEach(validarCuentaOperable);
  return cuentas;
}

export async function eliminarCuentaSinSaldo(id) {
  validarId(id, "id de cuenta");
  const cuenta = await get(`${ENDPOINTS.cuentas}/${id}`);
  validar(cuenta.saldo === 0, "Solo se puede eliminar una cuenta con saldo cero.");
  return eliminar(`${ENDPOINTS.cuentas}/${id}`);
}

export function obtenerMovimientosPorCuenta(cuentaId, { desde, hasta, tipo, limite } = {}) {
  validarId(cuentaId, "id de cuenta");
  return get(
    `${ENDPOINTS.movimientos}${query({
      cuentaId,
      tipo,
      fecha_gte: desde,
      fecha_lte: hasta ? `${hasta}T23:59:59` : undefined,
      _sort: "fecha",
      _order: "desc",
      _limit: limite
    })}`
  );
}

export function obtenerMovimientoPorId(id) {
  validarId(id, "id de movimiento");
  return get(`${ENDPOINTS.movimientos}/${id}`);
}

export async function crearMovimiento(datos) {
  validarId(datos?.cuentaId, "id de cuenta");
  validar(Object.values(TIPOS_MOVIMIENTO).includes(datos.tipo), "El tipo de movimiento no es válido.");
  validar(Number.isFinite(datos.monto) && datos.monto > 0, "El monto debe ser mayor que cero.");

  const naturaleza = NATURALEZA_POR_TIPO[datos.tipo];
  validar(!datos.naturaleza || datos.naturaleza === naturaleza, `Un movimiento "${datos.tipo}" debe ser ${naturaleza}.`);

  const esTransferencia = datos.tipo.startsWith("transferencia");
  validar(!esTransferencia || datos.cuentaContraparteId, "Una transferencia necesita la cuenta de contraparte.");

  await verificarCuentasOperables(datos.cuentaId, esTransferencia ? datos.cuentaContraparteId : null);

  return post(ENDPOINTS.movimientos, {
    fecha: fechaActual(),
    descripcion: "",
    ...sinId(datos),
    naturaleza
  });
}

export function obtenerEstadosCuentaPorCuenta(cuentaId) {
  validarId(cuentaId, "id de cuenta");
  return get(`${ENDPOINTS.estadosCuenta}${query({ cuentaId, _sort: "periodo", _order: "desc" })}`);
}
