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
  CREDITO: "credito", // suma al saldo
  DEBITO: "debito" // resta al saldo
});

// Cada tipo de movimiento tiene una sola naturaleza posible.
export const NATURALEZA_POR_TIPO = Object.freeze({
  [TIPOS_MOVIMIENTO.DEPOSITO]: NATURALEZAS.CREDITO,
  [TIPOS_MOVIMIENTO.TRANSFERENCIA_RECIBIDA]: NATURALEZAS.CREDITO,
  [TIPOS_MOVIMIENTO.RETIRO]: NATURALEZAS.DEBITO,
  [TIPOS_MOVIMIENTO.PAGO]: NATURALEZAS.DEBITO,
  [TIPOS_MOVIMIENTO.TRANSFERENCIA_ENVIADA]: NATURALEZAS.DEBITO
});

/**
 * @typedef {Object} Usuario
 * @property {number} id
 * @property {string} nombre
 * @property {string} apellido
 * @property {"CC"|"TI"} tipoDocumento
 * @property {string} numeroDocumento
 * @property {string} fechaNacimiento   Formato "AAAA-MM-DD"
 * @property {string} email
 * @property {string} telefono
 * @property {string} password
 * @property {"cliente"} rol
 * @property {boolean} esMenor
 * @property {number|null} tutorId      id del usuario adulto responsable (solo menores)
 * @property {string} fechaRegistro     Formato "AAAA-MM-DD"
 */

/**
 * @typedef {Object} Cuenta
 * @property {number} id
 * @property {number} usuarioId         Titular de la cuenta
 * @property {string} numero            Ej. "4001-0000-0001"
 * @property {"ahorros"|"corriente"|"ahorros_juvenil"} tipo
 * @property {"COP"} moneda
 * @property {number} saldo
 * @property {"activa"|"bloqueada"} estado
 * @property {string} [motivoBloqueo]
 * @property {string} [fechaBloqueo]
 * @property {string} fechaApertura     Formato "AAAA-MM-DD"
 * @property {number} limiteRetiroDiario
 */

/**
 * @typedef {Object} Movimiento
 * @property {number} id
 * @property {number} cuentaId
 * @property {string} fecha             Formato "AAAA-MM-DDTHH:mm:ss"
 * @property {"deposito"|"retiro"|"pago"|"transferencia_enviada"|"transferencia_recibida"} tipo
 * @property {"credito"|"debito"} naturaleza
 * @property {number} monto             Siempre positivo; la naturaleza indica si suma o resta
 * @property {number} saldoPosterior    Saldo de la cuenta después del movimiento
 * @property {string} descripcion
 * @property {string} referencia        Ej. "TRF-0001" (las dos partes de una transferencia comparten referencia)
 * @property {number} [cuentaContraparteId] Solo en transferencias
 */

/**
 * @typedef {Object} EstadoCuenta
 * @property {number} id
 * @property {number} cuentaId
 * @property {string} periodo           Formato "AAAA-MM"
 * @property {string} fechaCorte
 * @property {number} saldoInicial
 * @property {number} totalCreditos
 * @property {number} totalDebitos
 * @property {number} saldoFinal
 * @property {number} cantidadMovimientos
 */

/* ==========================================================================
   MANEJO DE ERRORES
   Todas las funciones de este archivo lanzan ApiError cuando algo falla.
   Uso:
     try { ... } catch (error) {
       if (error instanceof ApiError) mostrarMensaje(error.message);
     }
   ========================================================================== */

export const CODIGOS_ERROR = Object.freeze({
  RED: "RED", // el servidor no responde (¿npm run server está corriendo?)
  NO_ENCONTRADO: "NO_ENCONTRADO", // 404
  VALIDACION: "VALIDACION", // datos inválidos, detectado antes de enviar
  HTTP: "HTTP", // cualquier otra respuesta con error del servidor
  DUPLICADO: "DUPLICADO",
  CUENTA_BLOQUEADA: "CUENTA_BLOQUEADA"
});

export class ApiError extends Error {
  /**
   * @param {string} message  Mensaje apto para mostrar al usuario
   * @param {Object} [info]
   * @param {string} [info.codigo] Uno de CODIGOS_ERROR
   * @param {number} [info.status] Código HTTP (0 si no hubo respuesta)
   * @param {string} [info.url]
   * @param {*} [info.detalle]     Datos extra para depurar
   */
  constructor(message, { codigo = CODIGOS_ERROR.HTTP, status = 0, url = "", detalle = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.codigo = codigo;
    this.status = status;
    this.url = url;
    this.detalle = detalle;
  }
}

/* ==========================================================================
   CLIENTE HTTP BASE
   ========================================================================== */

/**
 * Hace la petición, convierte la respuesta a JSON y traduce los fallos a ApiError.
 * @param {string} url
 * @param {RequestInit} [opciones]
 */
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

/** Arma "?clave=valor&..." ignorando los valores vacíos. */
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
  validar(Number.isInteger(Number(id)) && Number(id) > 0, `El ${nombre} no es válido.`);
}

/** Evita que un PATCH cambie el id del registro. */
function sinId(cambios = {}) {
  const { id, ...resto } = cambios;
  return resto;
}

/** Fecha y hora local en el formato de db.json: "AAAA-MM-DDTHH:mm:ss". */
function fechaActual() {
  const ahora = new Date();
  const desfase = ahora.getTimezoneOffset() * 60000;
  return new Date(ahora - desfase).toISOString().slice(0, 19);
}

/* ==========================================================================
   USUARIOS
   ========================================================================== */

/** @returns {Promise<Usuario[]>} */
export function obtenerUsuarios() {
  return get(ENDPOINTS.usuarios);
}

/** @returns {Promise<Usuario>} Lanza ApiError NO_ENCONTRADO si no existe. */
export function obtenerUsuarioPorId(id) {
  validarId(id, "id de usuario");
  return get(`${ENDPOINTS.usuarios}/${id}`);
}

/**
 * Útil para el inicio de sesión.
 * @returns {Promise<Usuario|null>} null si no hay usuario con ese correo.
 */
export async function obtenerUsuarioPorEmail(email) {
  validar(typeof email === "string" && email.includes("@"), "El correo no es válido.");
  const usuarios = await get(`${ENDPOINTS.usuarios}${query({ email: email.trim().toLowerCase() })}`);
  return usuarios[0] ?? null;
}

/** Menores de edad que tienen a este usuario como tutor. @returns {Promise<Usuario[]>} */
export function obtenerMenoresACargo(tutorId) {
  validarId(tutorId, "id del tutor");
  return get(`${ENDPOINTS.usuarios}${query({ tutorId })}`);
}

/**
 * @param {Omit<Usuario, "id">} datos  JSON Server asigna el id.
 * @returns {Promise<Usuario>}
 */
export function crearUsuario(datos) {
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
    email: datos.email.trim().toLowerCase()
  });
}

/**
 * Actualiza solo los campos enviados (ej. teléfono o correo del perfil).
 * @param {number} id
 * @param {Partial<Usuario>} cambios
 * @returns {Promise<Usuario>}
 */
export function actualizarUsuario(id, cambios) {
  validarId(id, "id de usuario");
  return patch(`${ENDPOINTS.usuarios}/${id}`, sinId(cambios));
}

/* ==========================================================================
   CUENTAS
   ========================================================================== */

export function obtenerCuentas() {
  return get(ENDPOINTS.cuentas);
}

/** @returns {Promise<Cuenta[]>} */
export function obtenerCuentasPorUsuario(usuarioId) {
  validarId(usuarioId, "id de usuario");
  return get(`${ENDPOINTS.cuentas}${query({ usuarioId })}`);
}

/** @returns {Promise<Cuenta>} Lanza ApiError NO_ENCONTRADO si no existe. */
export function obtenerCuentaPorId(id) {
  validarId(id, "id de cuenta");
  return get(`${ENDPOINTS.cuentas}/${id}`);
}

/**
 * Útil para transferencias: buscar la cuenta destino por su número.
 * @returns {Promise<Cuenta|null>}
 */
export async function obtenerCuentaPorNumero(numero) {
  validar(typeof numero === "string" && numero.trim(), "El número de cuenta es obligatorio.");
  const cuentas = await get(`${ENDPOINTS.cuentas}${query({ numero: numero.trim() })}`);
  return cuentas[0] ?? null;
}

/**
 * @param {Omit<Cuenta, "id">} datos
 * @returns {Promise<Cuenta>}
 */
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

/**
 * Actualiza solo los campos enviados (ej. saldo tras un movimiento, o estado).
 * @param {number} id
 * @param {Partial<Cuenta>} cambios
 * @returns {Promise<Cuenta>}
 */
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

/* ==========================================================================
   MOVIMIENTOS
   No hay PATCH: un movimiento registrado no se modifica. Para corregir uno,
   se registra otro movimiento que lo compense.
   ========================================================================== */

/**
 * Movimientos de una cuenta, del más reciente al más antiguo.
 * @param {number} cuentaId
 * @param {Object} [filtros]
 * @param {string} [filtros.desde]  "AAAA-MM-DD" inclusive
 * @param {string} [filtros.hasta]  "AAAA-MM-DD" inclusive
 * @param {string} [filtros.tipo]   Uno de TIPOS_MOVIMIENTO
 * @param {number} [filtros.limite] Cantidad máxima de resultados
 * @returns {Promise<Movimiento[]>}
 */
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

/** @returns {Promise<Movimiento>} Lanza ApiError NO_ENCONTRADO si no existe. */
export function obtenerMovimientoPorId(id) {
  validarId(id, "id de movimiento");
  return get(`${ENDPOINTS.movimientos}/${id}`);
}

/**
 * Registra un movimiento. Si no se envían, completa la naturaleza (según el tipo)
 * y la fecha (ahora). No actualiza el saldo de la cuenta: eso se hace con actualizarCuenta.
 * @param {Omit<Movimiento, "id">} datos
 * @returns {Promise<Movimiento>}
 */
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

/* ==========================================================================
   ESTADOS DE CUENTA (solo lectura)
   ========================================================================== */

/** @returns {Promise<EstadoCuenta[]>} Del periodo más reciente al más antiguo. */
export function obtenerEstadosCuentaPorCuenta(cuentaId) {
  validarId(cuentaId, "id de cuenta");
  return get(`${ENDPOINTS.estadosCuenta}${query({ cuentaId, _sort: "periodo", _order: "desc" })}`);
}
