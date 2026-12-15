import "animate.css";
import Swal from "sweetalert2";
import { ApiError, CODIGOS_ERROR } from "./api.js";

const COLORES = {
  primario: "#0b5394",
  error: "#dc2626"
};

const animacionEntrada = { popup: "animate__animated animate__fadeInDown animate__faster" };
const animacionSalida = { popup: "animate__animated animate__fadeOutUp animate__faster" };

export const alerta = Swal.mixin({
  confirmButtonText: "Aceptar",
  cancelButtonText: "Cancelar",
  confirmButtonColor: COLORES.primario,
  cancelButtonColor: "#64748b",
  showClass: animacionEntrada,
  hideClass: animacionSalida
});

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

export function animarElemento(elemento, animacion = "animate__headShake") {
  if (!elemento || typeof elemento.classList === "undefined") return;
  const clases = ["animate__animated", animacion, "animate__faster"];
  elemento.classList.remove(...clases);
  void elemento.offsetWidth;
  elemento.classList.add(...clases);
  elemento.addEventListener(
    "animationend",
    () => elemento.classList.remove(...clases),
    { once: true }
  );
}
