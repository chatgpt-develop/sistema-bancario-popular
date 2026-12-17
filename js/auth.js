import { crearUsuario, hashearPassword, obtenerUsuarios } from "./api.js";
import { alerta, animarElemento, mostrarError, mostrarExito } from "./ui.js";
import { guardarSesion, obtenerNombrePagina, redirigirSiAutenticado } from "./session.js";

export {
  SESSION_KEY,
  sanitizarUsuario,
  guardarSesion,
  actualizarSesion,
  obtenerSesion,
  estaAutenticado,
  eliminarSesion,
  protegerRuta,
  redirigirSiAutenticado,
  cerrarSesion
} from "./session.js";

export const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]{2,60}$/;
export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const REGEX_TELEFONO = /^\d{7,10}$/;
export const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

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

function inicializarChecklistPassword(form) {
  const campo = form.querySelector("#password");
  const lista = form.querySelector("#password-requisitos");
  if (!campo || !lista) return;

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
}

function inicializarRegistro(form) {
  inicializarChecklistPassword(form);
  const botonSubmit = form.querySelector('button[type="submit"]');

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
      animarElemento(form, "animate__headShake");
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
    if (botonSubmit) botonSubmit.disabled = true;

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
    } finally {
      if (botonSubmit) botonSubmit.disabled = false;
    }
  });
}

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
  const botonSubmit = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const formData = new FormData(form);
    const identificador = String(formData.get("identificador") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const recordar = formData.get("recordar") === "on";

    if (!identificador || !password) {
      animarElemento(form, "animate__headShake");
      await mostrarError(
        "Ingresa tu documento o correo electrónico y tu contraseña.",
        "Campos obligatorios"
      );
      return;
    }

    if (botonSubmit) botonSubmit.disabled = true;

    try {
      const usuarios = await obtenerUsuarios();
      const usuario = validarCredenciales(identificador, await hashearPassword(password), usuarios);

      if (!usuario) {
        animarElemento(form, "animate__headShake");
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
    } finally {
      if (botonSubmit) botonSubmit.disabled = false;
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

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const paginaActual = obtenerNombrePagina();
  if (paginaActual === "login.html" || paginaActual === "registro.html") {
    const yaAutenticado = redirigirSiAutenticado();
    if (!yaAutenticado) {
      cuandoEsteListo(() => {
        inicializarVisibilidadPassword();

        const registerForm = document.getElementById("register-form");
        if (registerForm) inicializarRegistro(registerForm);

        const loginForm = document.getElementById("login-form");
        if (loginForm) inicializarLogin(loginForm);
      });
    }
  }
}
