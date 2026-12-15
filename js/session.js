import { confirmar, mostrarExito } from "./ui.js";
import "./mobile-app.js";

export const SESSION_KEY = "banco_raiz_sesion";

const PAGINAS_PUBLICAS = new Set(["", "index.html", "login.html", "registro.html"]);

export function sanitizarUsuario(usuario) {
  const { password, ...datosPublicos } = usuario;
  return {
    ...datosPublicos,
    inicioSesion: new Date().toISOString()
  };
}

export function guardarSesion(usuario, recordar = true) {
  eliminarSesion();
  const sesion = sanitizarUsuario(usuario);
  const almacenamiento = recordar ? window.localStorage : window.sessionStorage;
  almacenamiento.setItem(SESSION_KEY, JSON.stringify(sesion));
  return sesion;
}

export function actualizarSesion(usuario) {
  if (typeof window === "undefined") return sanitizarUsuario(usuario);

  const enLocal = window.localStorage.getItem(SESSION_KEY) !== null;
  const enSession = window.sessionStorage.getItem(SESSION_KEY) !== null;
  const sesionPrevia = obtenerSesion();
  const sesionActualizada = {
    ...sanitizarUsuario(usuario),
    inicioSesion: sesionPrevia?.inicioSesion ?? new Date().toISOString()
  };

  const almacenamiento = !enLocal && enSession ? window.sessionStorage : window.localStorage;
  eliminarSesion();
  almacenamiento.setItem(SESSION_KEY, JSON.stringify(sesionActualizada));
  return sesionActualizada;
}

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

export function eliminarSesion() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
}

export function obtenerNombrePagina(pathname = window.location.pathname) {
  const segmento = pathname.split("/").filter(Boolean).pop() ?? "";
  return segmento.toLowerCase();
}

export function resolverRutaPagina(archivo) {
  const enCarpetaPages = window.location.pathname.includes("/pages/");
  return enCarpetaPages ? `./${archivo}` : `./pages/${archivo}`;
}

export function protegerRuta(rutaLogin = resolverRutaPagina("login.html")) {
  const sesion = obtenerSesion();
  if (!sesion) {
    window.location.replace(rutaLogin);
    return null;
  }
  return sesion;
}

export function redirigirSiAutenticado(rutaDestino = resolverRutaPagina("dashboard.html")) {
  const sesion = obtenerSesion();
  if (sesion) {
    window.location.replace(rutaDestino);
    return true;
  }
  return false;
}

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
