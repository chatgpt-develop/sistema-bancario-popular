import Swal from "sweetalert2";
import { ApiError, CODIGOS_ERROR } from "./api.js";

// Mismos colores que @theme en css/styles.css.
const COLORES = {
  primario: "#0b5394",
  error: "#dc2626"
};

const animacionEntrada = { popup: "animate__animated animate__fadeInDown animate__faster" };
const animacionSalida = { popup: "animate__animated animate__fadeOutUp animate__faster" };

/** Ventana modal con el estilo del proyecto. */
export const alerta = Swal.mixin({
  confirmButtonText: "Aceptar",
  cancelButtonText: "Cancelar",
  confirmButtonColor: COLORES.primario,
  cancelButtonColor: "#64748b",
  showClass: animacionEntrada,
  hideClass: animacionSalida
});

/** Aviso pequeño en la esquina que se cierra solo. */
export const toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  showClass: { popup: "animate__animated animate__fadeInRight animate__faster" },
  hideClass: { popup: "animate__animated animate__fadeOutRight animate__faster" }
});

export function mostrarExito(mensaje, titulo = "¡Listo!") {
  return alerta.fire({ icon: "success", title: titulo, text: mensaje });
}

export function notificar(mensaje, icono = "success") {
  return toast.fire({ icon: icono, title: mensaje });
}

/**
 * Muestra cualquier error. Si viene de api.js (ApiError) usa su mensaje;
 * si no, muestra un mensaje genérico y deja el detalle en la consola.
 */
export function mostrarError(error, titulo = "Algo salió mal") {
  console.error(error);
  let texto = "Ocurrió un error inesperado. Intenta de nuevo.";
  if (error instanceof ApiError) {
    texto = error.message;
    if (error.codigo === CODIGOS_ERROR.RED) titulo = "Sin conexión";
  } else if (typeof error === "string") {
    texto = error;
  }
  return alerta.fire({ icon: "error", title: titulo, text: texto, confirmButtonColor: COLORES.error });
}

/** Pide confirmación. Devuelve true si el usuario acepta. */
export async function confirmar(mensaje, titulo = "¿Estás seguro?", textoConfirmar = "Sí, continuar") {
  const { isConfirmed } = await alerta.fire({
    icon: "question",
    title: titulo,
    text: mensaje,
    showCancelButton: true,
    confirmButtonText: textoConfirmar,
    reverseButtons: true
  });
  return isConfirmed;
}
