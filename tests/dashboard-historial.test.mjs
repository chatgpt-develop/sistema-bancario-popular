import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, test } from "node:test";
import { createServer } from "vite";

const require = createRequire(import.meta.url);
const datos = require("../db.js")();
const vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: "custom" });
after(() => vite.close());

const {
  cargarCuentas, cargarMovimientos, filtrarMovimientos, paginarMovimientos, saldoConsolidado
} = await vite.ssrLoadModule("/js/consulta-financiera.js");
const { enmascararCuenta, formatearFecha, formatearMoneda, presentarMonto } =
  await vite.ssrLoadModule("/js/formatters.js");

test("consulta titular, aísla sus cuentas, suma saldos y recupera cinco movimientos globales", async (t) => {
  const solicitudes = [];
  t.mock.method(globalThis, "fetch", async (recurso) => {
    const url = new URL(recurso);
    solicitudes.push(url);
    if (url.pathname === "/cuentas") {
      // Simula una respuesta que también contiene cuentas ajenas.
      return Response.json(datos.cuentas);
    }
    const cuenta = Number(url.searchParams.get("cuentaId"));
    const limite = Number(url.searchParams.get("_limit"));
    const movimientos = datos.movimientos
      .filter((movimiento) => movimiento.cuentaId === cuenta)
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .slice(0, limite);
    return Response.json([...movimientos, datos.movimientos.find((movimiento) => movimiento.cuentaId === 5)]);
  });

  const cuentas = await cargarCuentas(1);
  assert.deepEqual(cuentas.map(({ id }) => id), [1, 2]);
  assert.equal(saldoConsolidado(cuentas), 6680000);
  const movimientos = (await cargarMovimientos(cuentas, 5)).slice(0, 5);
  assert.deepEqual(movimientos.map(({ id }) => id), [15, 13, 11, 9, 6]);
  assert.equal(solicitudes[0].searchParams.get("usuarioId"), "1");
  assert.deepEqual(solicitudes.slice(1).map((url) => url.searchParams.get("cuentaId")), ["1", "2"]);
  assert.ok(solicitudes.slice(1).every((url) => url.searchParams.get("_limit") === "5"));

  const sinCuentas = await cargarCuentas(9999);
  assert.equal(saldoConsolidado(sinCuentas), 0);
  assert.deepEqual(await cargarMovimientos(sinCuentas), []);
  assert.equal(solicitudes.length, 4);
});

test("combina cuenta, tipo y fecha e incluye los dos extremos", () => {
  const movimientos = [
    { id: 1, cuentaId: 2, tipo: "retiro", fecha: "2026-11-01T00:00:00" },
    { id: 2, cuentaId: 2, tipo: "retiro", fecha: "2026-11-30T23:59:59" },
    { id: 3, cuentaId: 3, tipo: "retiro", fecha: "2026-11-10T09:00:00" },
    { id: 4, cuentaId: 2, tipo: "deposito", fecha: "2026-11-10T09:00:00" },
    { id: 5, cuentaId: 2, tipo: "retiro", fecha: "2026-12-01T00:00:00" }
  ];
  const filtros = { cuenta: "2", tipo: "retiro", desde: "2026-11-01", hasta: "2026-11-30" };
  assert.deepEqual(filtrarMovimientos(movimientos, filtros).map(({ id }) => id), [1, 2]);
  assert.deepEqual(filtrarMovimientos(movimientos, { ...filtros, desde: "2026-11-02", hasta: "2026-11-15" }), []);
  assert.deepEqual(filtrarMovimientos(movimientos, { desde: "2026-12-01" }).map(({ id }) => id), [5]);
});

test("pagina en grupos de diez y corrige páginas fuera del rango", () => {
  const movimientos = Array.from({ length: 21 }, (_, indice) => indice + 1);
  assert.deepEqual(paginarMovimientos(movimientos, 2), {
    filas: movimientos.slice(10, 20), paginaActual: 2, totalPaginas: 3
  });
  assert.deepEqual(paginarMovimientos(movimientos, 99), { filas: [21], paginaActual: 3, totalPaginas: 3 });
  assert.deepEqual(paginarMovimientos([], 2), { filas: [], paginaActual: 1, totalPaginas: 1 });
});

test("enmascara cuentas y muestra fecha, moneda y naturaleza", () => {
  assert.equal(enmascararCuenta("4002-0000-0002"), "•••• 0002");
  assert.equal(enmascararCuenta("1234"), "••••");
  assert.match(formatearMoneda(0), /COP.*0/);
  assert.match(formatearFecha("2026-12-01T01:00:00"), /01.*dic.*2026/);
  assert.equal(presentarMonto({ tipo: "transferencia_enviada", monto: 200 }).texto, "Egreso");
  assert.match(presentarMonto({ tipo: "pago", monto: 200 }).valor, /^−/);
  assert.equal(presentarMonto({ tipo: "transferencia_recibida", monto: 200 }).texto, "Ingreso");
  assert.match(presentarMonto({ tipo: "deposito", monto: 200 }).valor, /^\+/);
});

