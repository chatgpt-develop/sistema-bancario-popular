const PAGINAS_PUBLICAS = new Set(["", "index.html", "login.html", "registro.html"]);

const RUTAS_OPERACIONES = new Set(["depositar.html", "retirar.html", "transferir.html"]);
const RUTAS_CUENTAS = new Set(["cuentas.html", "detalle-cuenta.html"]);

function paginaActual() {
  const segmento = window.location.pathname.split("/").filter(Boolean).pop() ?? "";
  return segmento.toLowerCase();
}

function obtenerDemoActivo() {
  const demo = new URLSearchParams(window.location.search).get("demo");
  return ["1", "2", "3", "sin-cuentas"].includes(demo) ? demo : null;
}

function hrefConDemo(ruta, demo) {
  return demo ? `${ruta}?demo=${encodeURIComponent(demo)}` : ruta;
}

function iconoSvg(nombre) {
  const iconos = {
    resumen:
      '<svg class="br-tab-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5"/></svg>',
    cuentas:
      '<svg class="br-tab-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="6" y1="15" x2="10" y2="15"/></svg>',
    mover:
      '<svg class="br-fab-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 16V4m0 0L3 8m4-4 4 4"/><path d="M17 8v12m0 0 4-4m-4 4-4-4"/></svg>',
    historial:
      '<svg class="br-tab-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
    perfil:
      '<svg class="br-tab-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg>',
    transferir:
      '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    depositar:
      '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>',
    retirar:
      '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',
    cerrar:
      '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  };
  return iconos[nombre] ?? "";
}

function crearBottomSheetOperaciones(pagina) {
  const overlay = document.createElement("div");
  overlay.id = "br-sheet-operaciones";
  overlay.className = "br-sheet-overlay";
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "br-sheet-titulo");

  overlay.innerHTML = `
    <div class="br-sheet-panel animate__animated animate__fadeInUp animate__faster">
      <div class="br-sheet-handle" aria-hidden="true"></div>
      <div class="br-sheet-cabecera">
        <div>
          <p class="br-sheet-eyebrow">Zona Transaccional Móvil</p>
          <h2 id="br-sheet-titulo" class="br-sheet-titulo">¿Qué operación deseas hacer?</h2>
        </div>
        <button type="button" class="br-sheet-cerrar" aria-label="Cerrar menú de operaciones">
          ${iconoSvg("cerrar")}
        </button>
      </div>
      <div class="br-sheet-acciones">
        <a href="./transferir.html" class="br-sheet-item ${pagina === "transferir.html" ? "is-activo" : ""}">
          <span class="br-sheet-badge br-sheet-badge-primario">${iconoSvg("transferir")}</span>
          <span class="br-sheet-texto">
            <strong>Transferir dinero</strong>
            <small>Entre tus cuentas o a cuentas de terceros</small>
          </span>
          <span class="br-sheet-flecha" aria-hidden="true">›</span>
        </a>
        <a href="./depositar.html" class="br-sheet-item ${pagina === "depositar.html" ? "is-activo" : ""}">
          <span class="br-sheet-badge br-sheet-badge-exito">${iconoSvg("depositar")}</span>
          <span class="br-sheet-texto">
            <strong>Depositar</strong>
            <small>Abona saldo a una de tus cuentas activas</small>
          </span>
          <span class="br-sheet-flecha" aria-hidden="true">›</span>
        </a>
        <a href="./retirar.html" class="br-sheet-item ${pagina === "retirar.html" ? "is-activo" : ""}">
          <span class="br-sheet-badge br-sheet-badge-secundario">${iconoSvg("retirar")}</span>
          <span class="br-sheet-texto">
            <strong>Retirar</strong>
            <small>Retira dinero desde tu cuenta disponible</small>
          </span>
          <span class="br-sheet-flecha" aria-hidden="true">›</span>
        </a>
      </div>
    </div>
  `;

  const cerrar = () => {
    overlay.hidden = true;
    document.body.classList.remove("br-sheet-abierto");
  };

  overlay.addEventListener("click", (evento) => {
    if (evento.target === overlay) cerrar();
  });

  overlay.querySelector(".br-sheet-cerrar")?.addEventListener("click", cerrar);

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && !overlay.hidden) cerrar();
  });

  return {
    overlay,
    abrir: () => {
      overlay.hidden = false;
      document.body.classList.add("br-sheet-abierto");
      overlay.querySelector(".br-sheet-cerrar")?.focus();
    },
    cerrar
  };
}

function construirNavegacionMovil() {
  if (document.getElementById("br-tabbar-movil")) return;

  const pagina = paginaActual();
  if (PAGINAS_PUBLICAS.has(pagina)) return;

  const demo = obtenerDemoActivo();
  const esResumen = pagina === "dashboard.html";
  const esCuentas = RUTAS_CUENTAS.has(pagina);
  const esOperacion = RUTAS_OPERACIONES.has(pagina);
  const esHistorial = pagina === "historial.html";
  const esPerfil = pagina === "perfil.html";

  const nav = document.createElement("nav");
  nav.id = "br-tabbar-movil";
  nav.className = "br-tabbar";
  nav.setAttribute("aria-label", "Navegación móvil Banco Raíz");

  if (demo) {
    nav.classList.add("br-tabbar-demo");
    nav.innerHTML = `
      <a href="${hrefConDemo("./dashboard.html", demo)}" class="br-tab ${esResumen ? "is-activo" : ""}" ${esResumen ? 'aria-current="page"' : ""}>
        ${iconoSvg("resumen")}
        <span>Resumen</span>
      </a>
      <a href="${hrefConDemo("./historial.html", demo)}" class="br-tab ${esHistorial ? "is-activo" : ""}" ${esHistorial ? 'aria-current="page"' : ""}>
        ${iconoSvg("historial")}
        <span>Historial</span>
      </a>
      <a href="./login.html" class="br-tab">
        ${iconoSvg("perfil")}
        <span>Ingresar</span>
      </a>
    `;
  } else {
    const sheet = crearBottomSheetOperaciones(pagina);
    document.body.append(sheet.overlay);

    nav.innerHTML = `
      <a href="./dashboard.html" class="br-tab ${esResumen ? "is-activo" : ""}" ${esResumen ? 'aria-current="page"' : ""}>
        ${iconoSvg("resumen")}
        <span>Resumen</span>
      </a>
      <a href="./cuentas.html" class="br-tab ${esCuentas ? "is-activo" : ""}" ${esCuentas ? 'aria-current="page"' : ""}>
        ${iconoSvg("cuentas")}
        <span>Cuentas</span>
      </a>
      <button type="button" class="br-tab-fab ${esOperacion ? "is-activo" : ""}" aria-haspopup="dialog" aria-controls="br-sheet-operaciones">
        <span class="br-fab-circulo">${iconoSvg("mover")}</span>
        <span>Mover</span>
      </button>
      <a href="./historial.html" class="br-tab ${esHistorial ? "is-activo" : ""}" ${esHistorial ? 'aria-current="page"' : ""}>
        ${iconoSvg("historial")}
        <span>Historial</span>
      </a>
      <a href="./perfil.html" class="br-tab ${esPerfil ? "is-activo" : ""}" ${esPerfil ? 'aria-current="page"' : ""}>
        ${iconoSvg("perfil")}
        <span>Perfil</span>
      </a>
    `;

    nav.querySelector(".br-tab-fab")?.addEventListener("click", () => {
      sheet.abrir();
    });
  }

  document.body.append(nav);
  document.body.classList.add("br-con-tabbar");
}

export function inicializarAppMovil() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", construirNavegacionMovil, { once: true });
  } else {
    construirNavegacionMovil();
  }
}

inicializarAppMovil();
