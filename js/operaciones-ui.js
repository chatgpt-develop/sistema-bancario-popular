import "animate.css";
import "../css/styles.css";
import { obtenerCuentasPorUsuario, ESTADOS_CUENTA } from "./api.js";
import { protegerRuta, inicializarSesionPagina, obtenerSesion } from "./session.js";
import { enmascararCuenta, formatearMoneda, tiposCuenta } from "./formatters.js";
import { mostrarError, mostrarExito } from "./ui.js";
import { confirmarOperacion } from "./confirmaciones-operaciones.js";
import { ejecutarOperacion, OperacionParcialError } from "./operaciones.js";
import { esPropia, exigir } from "./validaciones-operaciones.js";

export function llenarCuentas(select, cuentas, excluida = "") {
  const seleccion = select.value;
  select.replaceChildren(new Option("Selecciona una cuenta", ""));
  for (const cuenta of cuentas) {
    if (String(cuenta.id) === String(excluida)) continue;
    select.add(new Option(`${tiposCuenta[cuenta.tipo] ?? "Cuenta"} · ${enmascararCuenta(cuenta.numero)} · ${formatearMoneda(cuenta.saldo)}`, cuenta.id));
  }
  if ([...select.options].some(opcion => opcion.value === seleccion)) select.value = seleccion;
}

export function iniciarFormulario(tipo, configurarDestino = () => ({})) {
  const sesion = protegerRuta();
  if (!sesion) return;
  inicializarSesionPagina(sesion);
  const form = document.getElementById("form-operacion");
  const campos = document.getElementById("campos-operacion");
  const origen = document.getElementById("cuenta-origen");
  const monto = document.getElementById("monto");
  const estado = document.getElementById("estado-operacion");
  const saldo = document.getElementById("saldo-origen");
  const boton = document.getElementById("enviar-operacion");
  const reintentar = document.getElementById("recargar-cuentas");
  let cuentas = [];
  let ocupado = false;
  let requiereRevision = false;
  const destino = configurarDestino({ origen, usuarioId: sesion.id, obtenerCuentas: () => cuentas, estado });

  function mostrarSaldo() {
    const cuenta = cuentas.find(c => String(c.id) === origen.value);
    saldo.textContent = cuenta ? `Saldo disponible: ${formatearMoneda(cuenta.saldo)}` : "Selecciona una cuenta para consultar el saldo.";
  }

  async function cargarCuentas() {
    campos.disabled = true;
    reintentar.hidden = true;
    estado.textContent = "Cargando cuentas…";
    try {
      const lista = await obtenerCuentasPorUsuario(sesion.id);
      cuentas = lista.filter(c => esPropia(c, sesion.id) && c.estado === ESTADOS_CUENTA.ACTIVA);
      llenarCuentas(origen, cuentas);
      mostrarSaldo();
      destino.actualizar?.();
      estado.textContent = cuentas.length ? "" : "No tienes cuentas activas disponibles para operar.";
      campos.disabled = requiereRevision || cuentas.length === 0;
    } catch (error) {
      estado.textContent = "No se pudieron cargar las cuentas.";
      reintentar.hidden = false;
      await mostrarError(error);
    }
  }

  origen.addEventListener("change", () => { mostrarSaldo(); destino.actualizar?.(); });
  reintentar.addEventListener("click", cargarCuentas);
  form.addEventListener("submit", async evento => {
    evento.preventDefault();
    if (ocupado || requiereRevision) return;
    ocupado = true;
    campos.disabled = true;
    boton.textContent = "Procesando…";
    try {
      exigir(String(obtenerSesion()?.id) === String(sesion.id), "Tu sesión cambió. Inicia sesión de nuevo.");
      const datos = { tipo, usuarioId: sesion.id, origenId: origen.value, monto: monto.value, ...destino.datos?.() };
      const resultado = await ejecutarOperacion(datos, async plan => {
        const aceptado = await confirmarOperacion(plan);
        if (aceptado) exigir(String(obtenerSesion()?.id) === String(sesion.id), "Tu sesión cambió. Inicia sesión de nuevo.");
        return aceptado;
      });
      if (!resultado) { estado.textContent = "Operación cancelada. No se realizaron cambios."; return; }
      monto.value = "";
      destino.limpiar?.();
      const saldoNuevo = resultado.cambios[0].saldo;
      // Reflejar el saldo confirmado inmediatamente, incluso si la recarga falla.
      cuentas = cuentas.map(c => resultado.cambios.find(x => String(x.cuenta.id) === String(c.id))
        ? { ...c, saldo: resultado.cambios.find(x => String(x.cuenta.id) === String(c.id)).saldo } : c);
      llenarCuentas(origen, cuentas);
      mostrarSaldo();
      destino.actualizar?.();
      const etiquetasTipo = { deposito: "Depósito", retiro: "Retiro", transferencia: "Transferencia" };
      const detalleComprobante = [
        `${etiquetasTipo[resultado.tipo] ?? "Operación"} por ${formatearMoneda(resultado.monto)}.`,
        `Referencia: ${resultado.referencia}.`,
        `${resultado.tipo === "deposito" ? "Cuenta abonada" : "Cuenta de origen"}: ${enmascararCuenta(resultado.origen.numero)}.`,
        ...(resultado.destino ? [`Cuenta de destino: ${enmascararCuenta(resultado.destino.numero)}.`] : []),
        `Nuevo saldo disponible: ${formatearMoneda(saldoNuevo)}.`
      ].join(" ");
      await mostrarExito(detalleComprobante, "Comprobante de operación");
      await cargarCuentas();
      if (!reintentar.hidden) return;
      estado.textContent = "Operación realizada correctamente.";
    } catch (error) {
      requiereRevision = error instanceof OperacionParcialError;
      estado.textContent = requiereRevision ? error.message : "La operación no se completó.";
      await mostrarError(error);
    } finally {
      ocupado = false;
      campos.disabled = requiereRevision || cuentas.length === 0 || !reintentar.hidden;
      boton.textContent = boton.dataset.texto;
    }
  });
  void cargarCuentas();
}
