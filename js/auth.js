import { crearUsuario, obtenerUsuarios } from "./api.js";
import { alerta, confirmar, mostrarError, mostrarExito } from "./ui.js";

export const SESSION_KEY = "banco_raiz_sesion";

const PAGINAS_PUBLICAS = new Set(["login.html", "register.html"]);
const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]{2,60}$/;
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEFONO = /^\d{7,10}$/;
const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

/** Elimina datos sensibles antes de almacenar la sesión en el navegador (BANK-11). */
export function sanitizarUsuario(usuario) {
  const { password, ...datosPublicos } = usuario;
  return {
    ...datosPublicos,
    inicioSesion: new Date().toISOString()
  };
}

/** Guarda la sesión en localStorage (recordar=true) o sessionStorage (recordar=false) (BANK-11). */
export function guardarSesion(usuario, recordar = true) {
  eliminarSesion();
  const sesion = sanitizarUsuario(usuario);
  const almacenamiento = recordar ? window.localStorage : window.sessionStorage;
  almacenamiento.setItem(SESSION_KEY, JSON.stringify(sesion));
  return sesion;
}

/** Obtiene la sesión activa desde localStorage o sessionStorage (BANK-11). */
export function obtenerSesion() {
  if (typeof window === "undefined") return null;

  const crudo =
    window.localStorage.getItem(SESSION_KEY) ??
    window.sessionStorage.getItem(SESSION_KEY);

  if (!crudo) return null;

  try {
    const sesion = JSON.parse(crudo);
    if (!sesion || typeof sesion !== "object" || !sesion.id || !sesion.email) {
      eliminarSesion();
      return null;
    }
    return sesion;
  } catch {
    eliminarSesion();
    return null;
  }
}

export function estaAutenticado() {
  return Boolean(obtenerSesion());
}

/** Elimina la sesión almacenada en ambos storages (BANK-11). */
export function eliminarSesion() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
}

function obtenerNombrePagina(pathname = window.location.pathname) {
  const segmento = pathname.split("/").filter(Boolean).pop() ?? "";
  return segmento.toLowerCase();
}

function resolverRutaPagina(archivo) {
  const enCarpetaPages = window.location.pathname.includes("/pages/");
  return enCarpetaPages ? `./${archivo}` : `./pages/${archivo}`;
}

/** Impide el acceso a páginas internas cuando no existe una sesión activa (BANK-12). */
export function protegerRuta(rutaLogin = resolverRutaPagina("login.html")) {
  const sesion = obtenerSesion();
  if (!sesion) {
    window.location.replace(rutaLogin);
    return null;
  }
  return sesion;
}

/** Redirige al dashboard si ya existe una sesión activa en login o registro (BANK-12). */
export function redirigirSiAutenticado(rutaDestino = resolverRutaPagina("dashboard.html")) {
  const sesion = obtenerSesion();
  if (sesion) {
    window.location.replace(rutaDestino);
    return true;
  }
  return false;
}

/** Solicita confirmación, elimina la sesión y redirige al login (BANK-13). */
export async function cerrarSesion({
  rutaLogin = resolverRutaPagina("login.html"),
  pedirConfirmacion = confirmar,
  notificarCierre = mostrarExito
} = {}) {
  const aceptado = await pedirConfirmacion(
    "Se cerrará tu sesión actual en Banco Raíz.",
    "¿Cerrar sesión?",
    "Sí, cerrar sesión"
  );

  if (!aceptado) return false;

  eliminarSesion();
  await notificarCierre("Tu sesión se ha cerrado correctamente.", "Sesión cerrada");
  window.location.replace(rutaLogin);
  return true;
}

/**
 * Calcula la edad considerando año, mes y día sin problemas de zona horaria (BANK-9).
 * @param {string} fechaNacimiento Formato "AAAA-MM-DD"
 * @param {Date} [fechaReferencia]
 */
export function calcularEdad(fechaNacimiento, fechaReferencia = new Date()) {
  if (typeof fechaNacimiento !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimiento.trim())) {
    return { valida: false, esFutura: false, edad: null };
  }

  const [anio, mes, dia] = fechaNacimiento.trim().split("-").map(Number);
  const fechaObj = new Date(anio, mes - 1, dia);
  const esCalendarioValido =
    fechaObj.getFullYear() === anio &&
    fechaObj.getMonth() === mes - 1 &&
    fechaObj.getDate() === dia;

  if (!esCalendarioValido) {
    return { valida: false, esFutura: false, edad: null };
  }

  const hoyAnio = fechaReferencia.getFullYear();
  const hoyMes = fechaReferencia.getMonth() + 1;
  const hoyDia = fechaReferencia.getDate();

  const esFutura =
    anio > hoyAnio ||
    (anio === hoyAnio && (mes > hoyMes || (mes === hoyMes && dia > hoyDia)));

  if (esFutura) {
    return { valida: false, esFutura: true, edad: null };
  }

  let edad = hoyAnio - anio;
  if (hoyMes < mes || (hoyMes === mes && hoyDia < dia)) {
    edad -= 1;
  }

  return { valida: true, esFutura: false, edad };
}

/** Valida que la fecha de nacimiento no sea futura y corresponda a un mayor de 18 años (BANK-9). */
export function validarMayoriaEdad(fechaNacimiento, fechaReferencia = new Date()) {
  if (!fechaNacimiento || !String(fechaNacimiento).trim()) {
    return {
      valido: false,
      codigo: "REQUERIDA",
      edad: null,
      mensaje: "La fecha de nacimiento es obligatoria."
    };
  }

  const resultado = calcularEdad(fechaNacimiento, fechaReferencia);

  if (resultado.esFutura) {
    return {
      valido: false,
      codigo: "FECHA_FUTURA",
      edad: null,
      mensaje: "La fecha de nacimiento no puede ser una fecha futura."
    };
  }

  if (!resultado.valida || resultado.edad > 120) {
    return {
      valido: false,
      codigo: "FECHA_INVALIDA",
      edad: null,
      mensaje: "Ingresa una fecha de nacimiento válida."
    };
  }

  if (resultado.edad < 18) {
    return {
      valido: false,
      codigo: "MENOR_DE_EDAD",
      edad: resultado.edad,
      mensaje:
        "No puedes registrarte en línea siendo menor de 18 años. Por favor, acude a la oficina más cercana de Banco Raíz con tu representante legal."
    };
  }

  return { valido: true, codigo: "OK", edad: resultado.edad, mensaje: "" };
}

/** Valida campos obligatorios y formatos del formulario de registro (BANK-8 y BANK-9). */
export function validarCamposRegistro(datos, fechaReferencia = new Date()) {
  const nombre = String(datos.nombre ?? "").trim();
  const apellido = String(datos.apellido ?? "").trim();
  const tipoDocumento = String(datos.tipoDocumento ?? "").trim();
  const numeroDocumento = String(datos.numeroDocumento ?? "").trim();
  const fechaNacimiento = String(datos.fechaNacimiento ?? "").trim();
  const email = String(datos.email ?? "").trim().toLowerCase();
  const telefono = String(datos.telefono ?? "").trim();
  const password = String(datos.password ?? "");

  if (!nombre || !REGEX_NOMBRE.test(nombre)) {
    return { valido: false, error: "Ingresa un nombre válido (solo letras, mínimo 2 caracteres)." };
  }

  if (!apellido || !REGEX_NOMBRE.test(apellido)) {
    return { valido: false, error: "Ingresa un apellido válido (solo letras, mínimo 2 caracteres)." };
  }

  if (!["CC", "CE", "PPT"].includes(tipoDocumento)) {
    return { valido: false, error: "Selecciona un tipo de documento válido." };
  }

  const formatoDocValido =
    tipoDocumento === "PPT"
      ? /^[A-Za-z0-9]{6,15}$/.test(numeroDocumento)
      : /^\d{6,15}$/.test(numeroDocumento);

  if (!numeroDocumento || !formatoDocValido) {
    return { valido: false, error: "Ingresa un número de documento válido (entre 6 y 15 caracteres)." };
  }

  const validacionEdad = validarMayoriaEdad(fechaNacimiento, fechaReferencia);
  if (!validacionEdad.valido) {
    return { valido: false, codigo: validacionEdad.codigo, error: validacionEdad.mensaje };
  }

  if (!email || !REGEX_EMAIL.test(email)) {
    return { valido: false, error: "Ingresa un correo electrónico válido." };
  }

  if (!telefono || !REGEX_TELEFONO.test(telefono)) {
    return { valido: false, error: "Ingresa un teléfono numérico de 7 a 10 dígitos." };
  }

  if (!password || !REGEX_PASSWORD.test(password)) {
    return {
      valido: false,
      error: "La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número."
    };
  }

  return {
    valido: true,
    datosLimpios: {
      nombre,
      apellido,
      tipoDocumento,
      numeroDocumento,
      fechaNacimiento,
      email,
      telefono,
      password
    }
  };
}

function inicializarRegistro(form) {
  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const formData = new FormData(form);
    const validacion = validarCamposRegistro({
      nombre: formData.get("nombre"),
      apellido: formData.get("apellido"),
      tipoDocumento: formData.get("tipoDocumento"),
      numeroDocumento: formData.get("numeroDocumento"),
      fechaNacimiento: formData.get("fechaNacimiento"),
      email: formData.get("email"),
      telefono: formData.get("telefono"),
      password: formData.get("password")
    });

    if (!validacion.valido) {
      if (validacion.codigo === "MENOR_DE_EDAD") {
        await alerta.fire({
          icon: "warning",
          title: "Registro exclusivo para mayores de edad",
          text: validacion.error,
          confirmButtonText: "Entendido"
        });
        return;
      }
      await mostrarError(validacion.error, "Datos inválidos");
      return;
    }

    const { datosLimpios } = validacion;

    try {
      const usuarios = await obtenerUsuarios();

      const correoDuplicado = usuarios.some(
        (u) => String(u.email ?? "").trim().toLowerCase() === datosLimpios.email
      );
      if (correoDuplicado) {
        await mostrarError("Ya existe un usuario registrado con ese correo electrónico.", "Correo duplicado");
        return;
      }

      const documentoDuplicado = usuarios.some(
        (u) => String(u.numeroDocumento ?? "").trim() === datosLimpios.numeroDocumento
      );
      if (documentoDuplicado) {
        await mostrarError("Ya existe un usuario registrado con ese número de documento.", "Documento duplicado");
        return;
      }

      await crearUsuario(datosLimpios);
      await mostrarExito("Tu cuenta fue creada correctamente. Ahora puedes iniciar sesión.", "Registro exitoso");
      window.location.href = "./login.html";
    } catch (error) {
      await mostrarError(error, "No se pudo completar el registro");
    }
  });
}

/** Valida credenciales contra la lista de usuarios de JSON Server (BANK-10). */
export function validarCredenciales(identificador, password, usuarios) {
  const idLimpio = String(identificador ?? "").trim();
  const idEmail = idLimpio.toLowerCase();
  const clave = String(password ?? "");

  if (!idLimpio || !clave) return null;

  return (
    usuarios.find((u) => {
      const coincideEmail = String(u.email ?? "").trim().toLowerCase() === idEmail;
      const coincideDocumento = String(u.numeroDocumento ?? "").trim() === idLimpio;
      return (coincideEmail || coincideDocumento) && u.password === clave;
    }) ?? null
  );
}

function inicializarLogin(form) {
  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const formData = new FormData(form);
    const identificador = String(formData.get("identificador") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const recordar = formData.get("recordar") === "on";

    if (!identificador || !password) {
      await mostrarError(
        "Ingresa tu documento o correo electrónico y tu contraseña.",
        "Campos obligatorios"
      );
      return;
    }

    try {
      const usuarios = await obtenerUsuarios();
      const usuario = validarCredenciales(identificador, password, usuarios);

      if (!usuario) {
        await mostrarError(
          "El documento, correo o contraseña son incorrectos.",
          "Credenciales inválidas"
        );
        return;
      }

      guardarSesion(usuario, recordar);
      await mostrarExito(`Bienvenido(a), ${usuario.nombre}.`, "Inicio de sesión exitoso");
      window.location.href = "./dashboard.html";
    } catch (error) {
      await mostrarError(error, "No se pudo iniciar sesión");
    }
  });
}

function inicializarPaginaInterna(sesion) {
  const saludo = document.getElementById("saludo");
  if (saludo && sesion?.nombre) {
    saludo.textContent = `Hola, ${sesion.nombre}`;
  }

  for (const boton of document.querySelectorAll("[data-logout], #btn-logout")) {
    boton.addEventListener("click", (evento) => {
      evento.preventDefault();
      cerrarSesion();
    });
  }
}

function cuandoEsteListo(fn) {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const paginaActual = obtenerNombrePagina();

  if (PAGINAS_PUBLICAS.has(paginaActual)) {
    const yaAutenticado = redirigirSiAutenticado();
    if (!yaAutenticado) {
      cuandoEsteListo(() => {
        const registerForm = document.getElementById("register-form");
        if (registerForm) inicializarRegistro(registerForm);

        const loginForm = document.getElementById("login-form");
        if (loginForm) inicializarLogin(loginForm);
      });
    }
  } else {
    const sesion = protegerRuta();
    if (sesion) {
      cuandoEsteListo(() => {
        inicializarPaginaInterna(sesion);
      });
    }
  }
}
