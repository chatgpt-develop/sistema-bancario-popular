import { crearUsuario, obtenerUsuarios } from "./api.js";
import { mostrarError, mostrarExito } from "./ui.js";

const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]{2,60}$/;
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEFONO = /^\d{7,10}$/;
const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

/** Valida campos obligatorios y formatos del formulario de registro (BANK-8). */
export function validarCamposRegistro(datos) {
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

  if (!fechaNacimiento) {
    return { valido: false, error: "La fecha de nacimiento es obligatoria." };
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

function cuandoEsteListo(fn) {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();
  }
}

cuandoEsteListo(() => {
  const registerForm = document.getElementById("register-form");
  if (registerForm) inicializarRegistro(registerForm);
});
