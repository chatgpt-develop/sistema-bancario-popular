import { actualizarUsuario, hashearPassword, obtenerUsuarioPorId, obtenerUsuarios } from "./api.js";
import {
  REGEX_EMAIL,
  REGEX_NOMBRE,
  REGEX_PASSWORD,
  REGEX_TELEFONO,
  calcularEdad,
  validarMayoriaEdad
} from "./auth.js";
import { actualizarSesion, obtenerNombrePagina, obtenerSesion, protegerRuta } from "./session.js";
import { animarElemento, mostrarError, mostrarExito, notificar } from "./ui.js";

const ETIQUETAS_DOCUMENTO = Object.freeze({
  CC: "Cédula de Ciudadanía (CC)",
  CE: "Cédula de Extranjería (CE)",
  PPT: "Permiso por Protección Temporal (PPT)",
  TI: "Tarjeta de Identidad (TI)"
});

const formatoFechaCorta = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "long",
  year: "numeric"
});

export function formatearFechaSoloDia(valor) {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(valor.trim())) {
    return "No registrada";
  }
  const [anio, mes, dia] = valor.trim().slice(0, 10).split("-").map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  if (
    fecha.getFullYear() !== anio ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) {
    return "No registrada";
  }
  return formatoFechaCorta.format(fecha);
}

export function construirResumenUsuario(usuario) {
  const nombre = String(usuario?.nombre ?? "").trim();
  const apellido = String(usuario?.apellido ?? "").trim();
  const nombreCompleto = `${nombre} ${apellido}`.trim() || "Cliente Banco Raíz";
  const iniciales = `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase() || "BR";
  const tipoDocumento = String(usuario?.tipoDocumento ?? "").trim();
  const numeroDocumento = String(usuario?.numeroDocumento ?? "").trim();

  return {
    nombreCompleto,
    iniciales,
    tipoDocumentoEtiqueta: (ETIQUETAS_DOCUMENTO[tipoDocumento] ?? tipoDocumento) || "No especificado",
    documentoCompleto: [tipoDocumento, numeroDocumento].filter(Boolean).join(" ") || "No registrado",
    fechaNacimientoTexto: formatearFechaSoloDia(usuario?.fechaNacimiento),
    fechaRegistroTexto: formatearFechaSoloDia(usuario?.fechaRegistro),
    rolEtiqueta: usuario?.esMenor ? "Cliente menor de edad" : "Cliente Banco Raíz"
  };
}

export function validarDatosPerfil(datos, { esMenor = false, fechaReferencia = new Date() } = {}) {
  const nombre = String(datos?.nombre ?? "").trim();
  const apellido = String(datos?.apellido ?? "").trim();
  const fechaNacimiento = String(datos?.fechaNacimiento ?? "").trim();
  const email = String(datos?.email ?? "").trim().toLowerCase();
  const telefono = String(datos?.telefono ?? "").trim();

  if (!nombre || !REGEX_NOMBRE.test(nombre)) {
    return { valido: false, error: "Ingresa un nombre válido (solo letras, mínimo 2 caracteres)." };
  }

  if (!apellido || !REGEX_NOMBRE.test(apellido)) {
    return { valido: false, error: "Ingresa un apellido válido (solo letras, mínimo 2 caracteres)." };
  }

  if (esMenor) {
    if (!fechaNacimiento) {
      return { valido: false, error: "La fecha de nacimiento es obligatoria." };
    }
    const edadInfo = calcularEdad(fechaNacimiento, fechaReferencia);
    if (edadInfo.esFutura) {
      return { valido: false, error: "La fecha de nacimiento no puede ser una fecha futura." };
    }
    if (!edadInfo.valida || edadInfo.edad > 120) {
      return { valido: false, error: "Ingresa una fecha de nacimiento válida." };
    }
  } else {
    const validacionEdad = validarMayoriaEdad(fechaNacimiento, fechaReferencia);
    if (!validacionEdad.valido) {
      return { valido: false, codigo: validacionEdad.codigo, error: validacionEdad.mensaje };
    }
  }

  if (!email || !REGEX_EMAIL.test(email)) {
    return { valido: false, error: "Ingresa un correo electrónico válido." };
  }

  if (!telefono || !REGEX_TELEFONO.test(telefono)) {
    return { valido: false, error: "Ingresa un teléfono numérico de 7 a 10 dígitos." };
  }

  return {
    valido: true,
    datosLimpios: {
      nombre,
      apellido,
      fechaNacimiento,
      email,
      telefono
    }
  };
}

export function huboCambiosPerfil(usuarioActual, datosLimpios) {
  return (
    String(usuarioActual?.nombre ?? "").trim() !== datosLimpios.nombre ||
    String(usuarioActual?.apellido ?? "").trim() !== datosLimpios.apellido ||
    String(usuarioActual?.fechaNacimiento ?? "").trim() !== datosLimpios.fechaNacimiento ||
    String(usuarioActual?.email ?? "").trim().toLowerCase() !== datosLimpios.email ||
    String(usuarioActual?.telefono ?? "").trim() !== datosLimpios.telefono
  );
}

export function existeCorreoDuplicado(email, usuarios, usuarioActualId) {
  const correoNormalizado = String(email ?? "").trim().toLowerCase();
  return usuarios.some(
    (u) =>
      Number(u.id) !== Number(usuarioActualId) &&
      String(u.email ?? "").trim().toLowerCase() === correoNormalizado
  );
}

export function validarCambioPassword({ passwordActual, passwordNueva, confirmarPassword }) {
  const actual = String(passwordActual ?? "");
  const nueva = String(passwordNueva ?? "");
  const confirmacion = String(confirmarPassword ?? "");

  if (!actual) {
    return { valido: false, error: "Ingresa tu contraseña actual para validar tu identidad." };
  }

  if (!nueva || !REGEX_PASSWORD.test(nueva)) {
    return {
      valido: false,
      error: "La nueva contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número."
    };
  }

  if (!confirmacion) {
    return { valido: false, error: "Confirma tu nueva contraseña." };
  }

  if (nueva !== confirmacion) {
    return { valido: false, error: "La nueva contraseña y su confirmación no coinciden." };
  }

  if (nueva === actual) {
    return { valido: false, error: "La nueva contraseña debe ser diferente a la contraseña actual." };
  }

  return { valido: true, error: "" };
}

export function verificarPasswordActual(passwordIngresada, usuarioServidor) {
  if (!usuarioServidor || typeof usuarioServidor.password !== "string") return false;
  return String(passwordIngresada ?? "") === usuarioServidor.password;
}

function inicializarVisibilidadPassword() {
  for (const boton of document.querySelectorAll("[data-toggle-password]")) {
    const campo = document.getElementById(boton.dataset.togglePassword);
    if (!campo) continue;

    boton.addEventListener("click", () => {
      const mostrar = campo.type === "password";
      campo.type = mostrar ? "text" : "password";
      boton.textContent = mostrar ? "Ocultar" : "Mostrar";
      boton.setAttribute("aria-pressed", String(mostrar));
      boton.setAttribute("aria-label", mostrar ? "Ocultar contraseña" : "Mostrar contraseña");
    });
  }
}

function resetearVisibilidadPassword(form) {
  for (const boton of form.querySelectorAll("[data-toggle-password]")) {
    const campo = document.getElementById(boton.dataset.togglePassword);
    if (!campo) continue;
    campo.type = "password";
    boton.textContent = "Mostrar";
    boton.setAttribute("aria-pressed", "false");
    boton.setAttribute("aria-label", "Mostrar contraseña");
  }
}

function inicializarChecklistPassword(form) {
  const campo = form.querySelector("#password-nueva");
  const lista = form.querySelector("#password-requisitos");
  if (!campo || !lista) return () => {};

  const reglas = {
    longitud: (valor) => valor.length >= 8,
    mayuscula: (valor) => /[A-Z]/.test(valor),
    minuscula: (valor) => /[a-z]/.test(valor),
    numero: (valor) => /\d/.test(valor)
  };

  const actualizar = () => {
    const valor = campo.value;
    for (const [clave, cumple] of Object.entries(reglas)) {
      const item = lista.querySelector(`[data-req="${clave}"]`);
      const punto = item?.querySelector("span");
      if (!item || !punto) continue;
      const ok = cumple(valor);
      item.classList.toggle("text-exito", ok);
      item.classList.toggle("font-semibold", ok);
      punto.classList.toggle("bg-acento", ok);
      punto.classList.toggle("bg-slate-400", !ok);
    }
  };

  campo.addEventListener("input", actualizar);
  actualizar();
  return actualizar;
}

function renderizarPerfil(usuario) {
  const resumen = construirResumenUsuario(usuario);
  const asignarTexto = (id, texto) => {
    const el = document.getElementById(id);
    if (el) el.textContent = texto;
  };
  const asignarValor = (id, valor) => {
    const el = document.getElementById(id);
    if (el) el.value = valor ?? "";
  };

  asignarTexto("perfil-iniciales", resumen.iniciales);
  asignarTexto("perfil-nombre-completo", resumen.nombreCompleto);
  asignarTexto("perfil-correo-resumen", usuario.email ?? "");
  asignarTexto("perfil-rol-etiqueta", resumen.rolEtiqueta);
  asignarTexto("perfil-documento-resumen", resumen.documentoCompleto);
  asignarTexto("perfil-telefono-resumen", usuario.telefono ?? "No registrado");
  asignarTexto("perfil-nacimiento-resumen", resumen.fechaNacimientoTexto);
  asignarTexto("perfil-registro-resumen", resumen.fechaRegistroTexto);

  asignarValor("perfil-tipo-documento", resumen.tipoDocumentoEtiqueta);
  asignarValor("perfil-numero-documento", usuario.numeroDocumento);
  asignarValor("perfil-nombre", usuario.nombre);
  asignarValor("perfil-apellido", usuario.apellido);
  asignarValor("perfil-fecha-nacimiento", usuario.fechaNacimiento);
  asignarValor("perfil-telefono", usuario.telefono);
  asignarValor("perfil-email", usuario.email);
}

function cuandoEsteListo(fn) {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();
  }
}

async function iniciarPerfil() {
  const sesion = obtenerSesion() ?? protegerRuta();
  if (!sesion) return;

  const estado = document.getElementById("perfil-estado");
  const botonReintentar = document.getElementById("perfil-reintentar");
  const contenido = document.getElementById("perfil-contenido");
  const formPerfil = document.getElementById("form-perfil");
  const formPassword = document.getElementById("form-password");
  const botonRestablecer = document.getElementById("btn-restablecer-perfil");

  let usuarioActual = null;

  const cargarUsuario = async () => {
    if (estado) {
      estado.hidden = false;
      estado.setAttribute("role", "status");
      estado.textContent = "Cargando tu información personal…";
    }
    if (botonReintentar) botonReintentar.hidden = true;

    try {
      const usuario = await obtenerUsuarioPorId(sesion.id);
      usuarioActual = usuario;
      actualizarSesion(usuario);
      renderizarPerfil(usuario);
      if (estado) {
        estado.textContent = "";
        estado.hidden = true;
      }
      if (contenido) contenido.hidden = false;
    } catch (error) {
      console.error(error);
      if (estado) {
        estado.hidden = false;
        estado.setAttribute("role", "alert");
        estado.textContent =
          "No se pudo cargar tu perfil. Verifica que JSON Server esté activo e intenta de nuevo.";
      }
      if (botonReintentar) botonReintentar.hidden = false;
    }
  };

  if (botonReintentar) {
    botonReintentar.addEventListener("click", cargarUsuario);
  }

  inicializarVisibilidadPassword();
  const actualizarChecklist = formPassword ? inicializarChecklistPassword(formPassword) : () => {};

  if (botonRestablecer) {
    botonRestablecer.addEventListener("click", () => {
      if (!usuarioActual) return;
      renderizarPerfil(usuarioActual);
      notificar("Se restablecieron los datos guardados.", "info");
    });
  }

  if (formPerfil) {
    const botonGuardar = formPerfil.querySelector('button[type="submit"]');

    formPerfil.addEventListener("submit", async (evento) => {
      evento.preventDefault();
      if (!usuarioActual) return;

      const formData = new FormData(formPerfil);
      const validacion = validarDatosPerfil(
        {
          nombre: formData.get("nombre"),
          apellido: formData.get("apellido"),
          fechaNacimiento: formData.get("fechaNacimiento"),
          email: formData.get("email"),
          telefono: formData.get("telefono")
        },
        { esMenor: Boolean(usuarioActual.esMenor) }
      );

      if (!validacion.valido) {
        animarElemento(formPerfil, "animate__headShake");
        await mostrarError(validacion.error, "Datos inválidos");
        return;
      }

      const { datosLimpios } = validacion;

      if (!huboCambiosPerfil(usuarioActual, datosLimpios)) {
        await notificar("No realizaste cambios en tus datos personales.", "info");
        return;
      }

      if (botonGuardar) botonGuardar.disabled = true;

      try {
        const usuarios = await obtenerUsuarios();
        if (existeCorreoDuplicado(datosLimpios.email, usuarios, usuarioActual.id)) {
          await mostrarError(
            "Ya existe otro usuario registrado con ese correo electrónico.",
            "Correo duplicado"
          );
          return;
        }

        const usuarioActualizado = await actualizarUsuario(usuarioActual.id, datosLimpios);
        usuarioActual = usuarioActualizado;
        actualizarSesion(usuarioActualizado);
        renderizarPerfil(usuarioActualizado);
        animarElemento(document.getElementById("perfil-hero"), "animate__pulse");
        await mostrarExito(
          "Tus datos personales se actualizaron correctamente.",
          "Perfil actualizado"
        );
      } catch (error) {
        await mostrarError(error, "No se pudieron guardar los cambios");
      } finally {
        if (botonGuardar) botonGuardar.disabled = false;
      }
    });
  }

  if (formPassword) {
    const botonPassword = formPassword.querySelector('button[type="submit"]');

    formPassword.addEventListener("submit", async (evento) => {
      evento.preventDefault();
      if (!usuarioActual) return;

      const formData = new FormData(formPassword);
      const passwordActual = String(formData.get("passwordActual") ?? "");
      const passwordNueva = String(formData.get("passwordNueva") ?? "");
      const confirmarPassword = String(formData.get("confirmarPassword") ?? "");

      const validacion = validarCambioPassword({
        passwordActual,
        passwordNueva,
        confirmarPassword
      });

      if (!validacion.valido) {
        animarElemento(formPassword, "animate__headShake");
        await mostrarError(validacion.error, "Contraseña inválida");
        return;
      }

      if (botonPassword) botonPassword.disabled = true;

      try {
        const usuarioServidor = await obtenerUsuarioPorId(usuarioActual.id);
        if (!verificarPasswordActual(await hashearPassword(passwordActual), usuarioServidor)) {
          animarElemento(formPassword, "animate__headShake");
          await mostrarError(
            "La contraseña actual ingresada es incorrecta.",
            "Contraseña incorrecta"
          );
          return;
        }

        const usuarioActualizado = await actualizarUsuario(usuarioActual.id, {
          password: passwordNueva
        });
        usuarioActual = usuarioActualizado;
        formPassword.reset();
        resetearVisibilidadPassword(formPassword);
        actualizarChecklist();
        await mostrarExito(
          "Tu contraseña se actualizó correctamente. Úsala en tu próximo inicio de sesión.",
          "Contraseña actualizada"
        );
      } catch (error) {
        await mostrarError(error, "No se pudo cambiar la contraseña");
      } finally {
        if (botonPassword) botonPassword.disabled = false;
      }
    });
  }

  await cargarUsuario();
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (obtenerNombrePagina() === "perfil.html") {
    cuandoEsteListo(() => {
      void iniciarPerfil();
    });
  }
}
