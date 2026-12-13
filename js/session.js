import { confirmar, mostrarExito } from "./ui.js";

export const SESSION_KEY = "banco_raiz_sesion";

const PAGINAS_PUBLICAS = new Set(["login.html", "registro.html"]);

/* ==========================================================================
   ALMACENAMIENTO DE SESIÓN (BANK-11)
   ========================================================================== */

/** Elimina datos sensibles antes de almacenar la sesión en el navegador. */
export function sanitizarUsuario(usuario) {
  const { password, ...datosPublicos } = usuario;
  return {
    ...datosPublicos,
    inicioSesion: new Date().toISOString()
  };
}

/** Guarda la sesión en localStorage (recordar=true) o sessionStorage (recordar=false). */
export function guardarSesion(usuario, recordar = true) {
  eliminarSesion();
  const sesion = sanitizarUsuario(usuario);
  const almacenamiento = recordar ? window.localStorage : window.sessionStorage;
  almacenamiento.setItem(SESSION_KEY, JSON.stringify(sesion));
  return sesion;
}

/** Obtiene la sesión activa desde localStorage o sessionStorage. */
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

/** Elimina la sesión almacenada en localStorage y sessionStorage. */
export function eliminarSesion() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
}

/* ==========================================================================
   PROTECCIÓN DE RUTAS Y CIERRE DE SESIÓN (BANK-12 y BANK-13)
   ========================================================================== */

export function obtenerNombrePagina(pathname = window.location.pathname) {
  const segmento = pathname.split("/").filter(Boolean).pop() ?? "";
  return segmento.toLowerCase();
}

export function resolverRutaPagina(archivo) {
  const enCarpetaPages = window.location.pathname.includes("/pages/");
  return enCarpetaPages ? `./${archivo}` : `./pages/${archivo}`;
}

/** Impide el acceso a páginas internas cuando no existe una sesión activa. */
export function protegerRuta(rutaLogin = resolverRutaPagina("login.html")) {
  const sesion = obtenerSesion();
  if (!sesion) {
    window.location.replace(rutaLogin);
    return null;
  }
  return sesion;
}

/** Redirige al dashboard si ya existe una sesión activa en login o registro. */
export function redirigirSiAutenticado(rutaDestino = resolverRutaPagina("dashboard.html")) {
  const sesion = obtenerSesion();
  if (sesion) {
    window.location.replace(rutaDestino);
    return true;
  }
  return false;
}

/** Solicita confirmación, elimina la sesión y redirige al login. */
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

/** Hidrata saludo y botón de cierre de sesión en páginas internas. */
export function inicializarSesionPagina(sesion) {
  const saludo = document.getElementById("saludo");
  if (saludo && sesion?.nombre) {
    saludo.textContent = `Hola, ${sesion.nombre}`;
  }

  for (const boton of document.querySelectorAll("[data-logout], #btn-logout")) {
    if (boton.dataset.logoutBound === "true") continue;
    boton.dataset.logoutBound = "true";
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
  if (!PAGINAS_PUBLICAS.has(paginaActual)) {
    const sesion = protegerRuta();
    if (sesion) {
      cuandoEsteListo(() => {
        inicializarSesionPagina(sesion);
      });
    }
  }
}
