
// Devuelve el objeto catálogo o null si la página no cargó catalogo-fichas.js
function catalogoNovaTech() {
  return window.CATALOGO_FICHAS || null;
}

/* ---------- Sesión demo: claves donde sessionStorage guarda texto (login/registro/perfil de mentira) ---------- */
const NOVATECH_SESION_KEY = "novatechSesion";
const NOVATECH_SESION_VALOR = "1";
const NOVATECH_DOC_TIPO = "novatechDocTipo";
const NOVATECH_DOC_NUM = "novatechDocNum";
const NOVATECH_FECHA_NAC = "novatechFechaNac";
const NOVATECH_TELEFONO = "novatechTelefono";
const NOVATECH_GENERO = "novatechGenero";

const MENU_CUENTA_HTML_INVITADO = `
  <a class="menu-cuenta__item" role="menuitem" href="./iniciar-sesion.html">Iniciar sesión</a>
  <a class="menu-cuenta__item" role="menuitem" href="./registro.html">Registrarse</a>
`;

const MENU_CUENTA_HTML_AUTH = `
  <a class="menu-cuenta__item" role="menuitem" href="./editar-perfil.html">Mi Cuenta</a>
`;

/** Sincroniza el HTML del desplegable “Mi cuenta” en escritorio y en el drawer (todos los `[data-desplegable-cuenta]`). */
function pintarMenuCuentaSegunSesion() {
  const ok = sessionStorage.getItem(NOVATECH_SESION_KEY) === NOVATECH_SESION_VALOR;
  const html = ok ? MENU_CUENTA_HTML_AUTH : MENU_CUENTA_HTML_INVITADO;
  document.querySelectorAll("[data-desplegable-cuenta]").forEach((el) => {
    el.innerHTML = html;
  });
}

/** Parte local del correo → nombre para saludo tras login demo (ej. `maria.perez` → “Maria Perez”). */
function nombreBonitoDesdeCorreo(correo) {
  const local = (correo || "").split("@")[0].replace(/[.+_-]+/g, " ").trim() || "Usuario";
  return local.replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Tras login (demo): guarda sesión y va a editar perfil. */
function configurarEnvioLoginDemo() {
  const form = document.querySelector("[data-auth-login-form]");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const correo = form.querySelector('[name="correo"]')?.value?.trim() || "";
    sessionStorage.setItem(NOVATECH_SESION_KEY, NOVATECH_SESION_VALOR);
    if (correo) sessionStorage.setItem("novatechCorreo", correo);
    sessionStorage.setItem("novatechNombre", nombreBonitoDesdeCorreo(correo));
    window.location.href = "./editar-perfil.html";
  });
}

/** Separa primer nombre / apellidos desde `novatechNombre` en sessionStorage (formularios de perfil y dirección). */
function partesNombreDesdeAlmacenado() {
  const full = sessionStorage.getItem("novatechNombre") || "Diana Lopez";
  const p = full.trim().split(/\s+/).filter(Boolean);
  if (p.length === 0) return { nombre: "", apellidos: "" };
  if (p.length === 1) return { nombre: p[0], apellidos: "" };
  return { nombre: p[0], apellidos: p.slice(1).join(" ") };
}

/** Saludo y correo en el rail lateral (área Mi cuenta). */
function rellenarSidebarCuenta() {
  if (!document.querySelector("[data-cuenta-saludo]")) return;
  const nombre = sessionStorage.getItem("novatechNombre") || "Diana Lopez";
  const correo = sessionStorage.getItem("novatechCorreo") || "dianalopez@gmail.com";
  const partes = nombre.trim().split(/\s+/);
  const primero = partes[0] || "Usuario";
  const saludo = `Hola, ${primero.toUpperCase()}`;
  document.querySelectorAll("[data-cuenta-saludo]").forEach((el) => {
    el.textContent = saludo;
  });
  document.querySelectorAll("[data-cuenta-correo-sidebar]").forEach((el) => {
    el.textContent = correo;
  });
}

/** Formulario editar perfil: precarga desde sessionStorage, `max` en fecha de nacimiento = hoy, guardado solo local + alert demo. */
function configurarPaginaEditarPerfil() {
  const root = document.querySelector("[data-pagina-editar-perfil]");
  if (!root) return;

  const correo = sessionStorage.getItem("novatechCorreo") || "dianalopez@gmail.com";
  const { nombre: nomDef, apellidos: apeDef } = partesNombreDesdeAlmacenado();

  const inpNombre = root.querySelector("#cuenta-nombre");
  const inpApellidos = root.querySelector("#cuenta-apellidos");
  const selTipoDoc = root.querySelector("#cuenta-tipo-doc");
  const inpNumDoc = root.querySelector("#cuenta-num-doc");
  const inpFechaNac = root.querySelector("#cuenta-fecha-nac");
  const inpCorreo = root.querySelector("#cuenta-correo");
  const inpCelular = root.querySelector("#cuenta-celular");
  const selGen = root.querySelector("#cuenta-genero");

  if (inpNombre) inpNombre.value = nomDef;
  if (inpApellidos) inpApellidos.value = apeDef;
  if (selTipoDoc) selTipoDoc.value = sessionStorage.getItem(NOVATECH_DOC_TIPO) || "cc";
  if (inpNumDoc) inpNumDoc.value = sessionStorage.getItem(NOVATECH_DOC_NUM) || "1234567890";
  if (inpFechaNac) {
    inpFechaNac.value = sessionStorage.getItem(NOVATECH_FECHA_NAC) || "1995-06-15";
    const hoy = new Date();
    const iso = hoy.toISOString().slice(0, 10);
    inpFechaNac.max = iso;
  }
  if (inpCorreo) inpCorreo.value = correo;
  if (inpCelular) inpCelular.value = sessionStorage.getItem(NOVATECH_TELEFONO) || "311 520 1054";
  if (selGen) selGen.value = sessionStorage.getItem(NOVATECH_GENERO) || "femenino";

  const formPerfil = root.querySelector("[data-formulario-perfil]");
  if (formPerfil) {
    formPerfil.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!formPerfil.checkValidity()) {
        formPerfil.reportValidity();
        return;
      }
      const n = inpNombre?.value?.trim() || "";
      const a = inpApellidos?.value?.trim() || "";
      const nombreCompleto = [n, a].filter(Boolean).join(" ").trim();
      if (nombreCompleto) sessionStorage.setItem("novatechNombre", nombreCompleto);
      const c = inpCorreo?.value?.trim();
      if (c) sessionStorage.setItem("novatechCorreo", c);
      if (selTipoDoc?.value) sessionStorage.setItem(NOVATECH_DOC_TIPO, selTipoDoc.value);
      if (inpNumDoc?.value) sessionStorage.setItem(NOVATECH_DOC_NUM, inpNumDoc.value.trim());
      if (inpFechaNac?.value) sessionStorage.setItem(NOVATECH_FECHA_NAC, inpFechaNac.value);
      if (inpCelular?.value) sessionStorage.setItem(NOVATECH_TELEFONO, inpCelular.value.trim());
      if (selGen?.value) sessionStorage.setItem(NOVATECH_GENERO, selGen.value);
      rellenarSidebarCuenta();
      window.alert("Demo: los cambios se guardarían en el servidor.");
    });
  }
}

/** Actualiza contador de direcciones y visibilidad del estado vacío según cuántas tarjetas `[data-dir-card]` hay. */
function sincronizarVistaListaDirecciones(root) {
  const lista = root.querySelector("[data-dir-lista]");
  const vacio = root.querySelector("[data-dir-vacio]");
  const contador = root.querySelector("[data-dir-contador]");
  const n = lista ? lista.querySelectorAll("[data-dir-card]").length : 0;
  if (contador) contador.textContent = String(n);
  if (vacio) vacio.hidden = n > 0;
}

/** Solo puede haber una “Principal”: quita `data-dir-predeterminada` y el chip de las demás tarjetas. */
function quitarPredeterminadaDeTodasLasTarjetas(lista) {
  if (!lista) return;
  lista.querySelectorAll("[data-dir-card][data-dir-predeterminada]").forEach((card) => {
    card.removeAttribute("data-dir-predeterminada");
    card.querySelectorAll(".cuenta-dir-fila__chip").forEach((b) => b.remove());
  });
}

/** Texto visible de la opción seleccionada (depto/ciudad) para armar la línea de dirección en la tarjeta. */
function textoOpcionSelect(select) {
  const opt = select && select.selectedOptions && select.selectedOptions[0];
  return opt ? String(opt.textContent).trim() : "";
}

/** Campos “receptor” del formulario de nueva dirección desde datos guardados en perfil / sessionStorage. */
function rellenarReceptorDireccionDesdePerfil(root) {
  const { nombre, apellidos } = partesNombreDesdeAlmacenado();
  const nom = root.querySelector("#dir-rec-nombre");
  const ape = root.querySelector("#dir-rec-apellido");
  const td = root.querySelector("#dir-rec-tipo-doc");
  const nd = root.querySelector("#dir-rec-num-doc");
  const cel = root.querySelector("#dir-rec-celular");
  if (nom) nom.value = nombre;
  if (ape) ape.value = apellidos;
  if (td) td.value = sessionStorage.getItem(NOVATECH_DOC_TIPO) || "cc";
  if (nd) nd.value = sessionStorage.getItem(NOVATECH_DOC_NUM) || "1234567890";
  if (cel) cel.value = sessionStorage.getItem(NOVATECH_TELEFONO) || "311 520 1054";
}

/** Formato +57 para mostrar en HTML de tarjeta; escapa para uso seguro en `innerHTML`. */
function celularDireccionParaLista(valor) {
  const t = String(valor || "").replace(/\s/g, "").trim();
  if (!t) return "";
  return t.startsWith("+") ? escaparTextoHtml(t) : escaparTextoHtml(`+57 ${t}`);
}

/**
 * Direcciones: pestañas Gestionar / Registrar, alta con `innerHTML` pero textos escapados con `escaparTextoHtml`;
 * eliminar/edición son demo (confirm/alert).
 */
function configurarPaginaDirecciones() {
  const root = document.querySelector("[data-pagina-direcciones]");
  if (!root) return;

  const tabs = root.querySelectorAll("[data-dir-tab]");
  const panels = root.querySelectorAll("[data-dir-panel]");

  function activarModo(modo) {
    tabs.forEach((t) => {
      const on = t.getAttribute("data-dir-tab") === modo;
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    panels.forEach((p) => {
      p.hidden = p.getAttribute("data-dir-panel") !== modo;
    });
    if (modo === "alta") rellenarReceptorDireccionDesdePerfil(root);
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => activarModo(btn.getAttribute("data-dir-tab") || "gestion"));
  });

  sincronizarVistaListaDirecciones(root);

  const form = root.querySelector("[data-form-direccion]");
  const lista = root.querySelector("[data-dir-lista]");

  if (form && lista) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const dirInp = form.querySelector("#dir-direccion");
      const barrioInp = form.querySelector("#dir-barrio");
      const descInp = form.querySelector("#dir-desc-residencia");
      const deptoSel = form.querySelector("#dir-depto");
      const ciudadSel = form.querySelector("#dir-ciudad");
      const celRec = form.querySelector("#dir-rec-celular");
      const predCheck = form.querySelector("[data-dir-check-predeterminada]");

      const direccion = (dirInp?.value || "").trim();
      const barrioTxt = (barrioInp?.value || "").trim();
      const depto = textoOpcionSelect(deptoSel);
      const ciudad = textoOpcionSelect(ciudadSel);
      const descTxt = (descInp?.value || "").trim();
      const cel = (celRec?.value || "").trim();
      const quierePred = predCheck && predCheck.checked;

      if (quierePred) quitarPredeterminadaDeTodasLasTarjetas(lista);

      const tituloTarjeta = barrioTxt || ciudad || "Dirección";
      const linea1 = escaparTextoHtml(
        `${direccion}${barrioTxt ? ` · ${barrioTxt}` : ""}`
      );
      const linea2 = escaparTextoHtml(`${ciudad}${depto ? `, ${depto}` : ""} — Colombia`);
      const tituloEsc = escaparTextoHtml(tituloTarjeta);
      const telEsc = celularDireccionParaLista(cel);
      const telBloque = telEsc
        ? `<p class="cuenta-dir-fila__tel"><i class="fa-solid fa-phone" aria-hidden="true"></i> ${telEsc}</p>`
        : `<p class="cuenta-dir-fila__tel cuenta-dir-fila__tel--muted"><i class="fa-solid fa-phone" aria-hidden="true"></i> Sin celular</p>`;
      const descBloque = descTxt
        ? `<p class="cuenta-dir-fila__linea cuenta-dir-fila__linea--nota">${escaparTextoHtml(descTxt)}</p>`
        : "";

      const chipHtml = quierePred ? `<span class="cuenta-dir-fila__chip">Principal</span>` : "";

      const li = document.createElement("li");
      li.className = "cuenta-dir-v2-stack__li";
      li.innerHTML = [
        `<article class="cuenta-dir-fila" data-dir-card${quierePred ? " data-dir-predeterminada" : ""}>`,
        `<div class="cuenta-dir-fila__icono" aria-hidden="true"><i class="fa-solid fa-location-dot"></i></div>`,
        `<div class="cuenta-dir-fila__body">`,
        `<div class="cuenta-dir-fila__row1"><h3 class="cuenta-dir-fila__nombre">${tituloEsc}</h3>${chipHtml}</div>`,
        `<p class="cuenta-dir-fila__linea">${linea1}</p><p class="cuenta-dir-fila__linea">${linea2}</p>`,
        `${descBloque}${telBloque}</div>`,
        `<div class="cuenta-dir-fila__tools">`,
        `<button type="button" class="cuenta-dir-fila__btn" data-dir-editar><i class="fa-solid fa-pen" aria-hidden="true"></i><span class="visually-hidden"> Editar</span></button>`,
        `<button type="button" class="cuenta-dir-fila__btn cuenta-dir-fila__btn--quitar" data-dir-eliminar><i class="fa-solid fa-trash" aria-hidden="true"></i><span class="visually-hidden"> Eliminar</span></button>`,
        `</div></article>`,
      ].join("");

      lista.appendChild(li);
      form.reset();
      if (predCheck) predCheck.checked = false;
      rellenarReceptorDireccionDesdePerfil(root);
      sincronizarVistaListaDirecciones(root);
      activarModo("gestion");
    });
  }

  if (lista) {
    lista.addEventListener("click", (e) => {
      const editar = e.target.closest("[data-dir-editar]");
      const eliminar = e.target.closest("[data-dir-eliminar]");
      if (editar) {
        window.alert("Demo: abrirías el formulario con esta dirección cargada.");
        return;
      }
      if (eliminar) {
        const card = eliminar.closest("[data-dir-card]");
        if (!card) return;
        if (window.confirm("¿Quitar esta dirección de la lista? (demo)")) {
          card.closest(".cuenta-dir-v2-stack__li")?.remove();
          sincronizarVistaListaDirecciones(root);
        }
      }
    });
  }
}

/**
 * `cuenta-pedidos.html`: filtra ítems por `data-pedido-estado` (todos / en curso / entregados).
 * Actualiza textos `[data-pedidos-visibles]`, `[data-pedidos-total]`, estado vacío y `aria-selected` en los botones de filtro.
 */
function configurarPaginaPedidos() {
  const root = document.querySelector("[data-pagina-pedidos]");
  if (!root) return;

  const items = root.querySelectorAll("[data-pedido-item]");
  const total = items.length;
  const outVisibles = root.querySelector("[data-pedidos-visibles]");
  const outTotal = root.querySelector("[data-pedidos-total]");
  const vacio = root.querySelector("[data-pedidos-vacio]");
  const botones = root.querySelectorAll("[data-pedido-filtro]");

  function aplicarFiltro(valor) {
    let visibles = 0;
    items.forEach((li) => {
      const estado = li.getAttribute("data-pedido-estado");
      const mostrar = valor === "todos" || valor === estado;
      li.hidden = !mostrar;
      if (mostrar) visibles += 1;
    });
    if (outVisibles) outVisibles.textContent = String(visibles);
    if (outTotal) outTotal.textContent = String(total);
    if (vacio) vacio.hidden = visibles > 0;
    botones.forEach((btn) => {
      const on = (btn.getAttribute("data-pedido-filtro") || "todos") === valor;
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  botones.forEach((btn) => {
    btn.addEventListener("click", () => {
      aplicarFiltro(btn.getAttribute("data-pedido-filtro") || "todos");
    });
  });

  aplicarFiltro("todos");
}

/**
 * Desplegable “Mi cuenta”: toggle con el botón `[data-boton-cuenta]`, cierra al clic fuera del contenedor o con Escape.
 * Usa `data-abierto` en el panel para que el CSS muestre/oculte el menú.
 */
function configurarMenuCuenta() {
  const contenedores = Array.from(document.querySelectorAll("[data-menu-cuenta]"));
  if (contenedores.length === 0) return;

  function cerrar(contenedor) {
    const boton = contenedor.querySelector("[data-boton-cuenta]");
    const desplegable = contenedor.querySelector("[data-desplegable-cuenta]");
    if (desplegable) delete desplegable.dataset.abierto;
    if (boton) boton.setAttribute("aria-expanded", "false");
  }

  contenedores.forEach((contenedor) => {
    const boton = contenedor.querySelector("[data-boton-cuenta]");
    const desplegable = contenedor.querySelector("[data-desplegable-cuenta]");
    if (!boton || !desplegable) return;

    function abrir() {
      desplegable.dataset.abierto = "true";
      boton.setAttribute("aria-expanded", "true");
    }

    boton.addEventListener("click", (e) => {
      e.stopPropagation();
      if (desplegable.dataset.abierto === "true") cerrar(contenedor);
      else abrir();
    });
  });

  document.addEventListener("click", (e) => {
    contenedores.forEach((c) => {
      if (!c.contains(e.target)) cerrar(c);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") contenedores.forEach(cerrar);
  });
}

/**
 * Drawer móvil: bloquea scroll del `body`, `aria-hidden`/`inert`, al abrir enfoca el botón cerrar y al cerrar devuelve foco al hamburguesa
 * (evita conflicto con lectores de pantalla). Al cerrar también resetea submenús “Mi cuenta” dentro del drawer.
 * Cierra al pulsar capa, Escape, enlace de navegación del drawer o si el viewport pasa a ≥821px.
 */
function configurarMenuMovil() {
  const header = document.querySelector(".encabezado");
  const abrirBtn = document.querySelector("[data-menu-movil-abrir]");
  const drawer = document.querySelector("[data-menu-movil-drawer]");
  if (!header || !abrirBtn || !drawer) return;

  const cerrarBtn = document.querySelector("[data-menu-movil-cerrar]");
  const capa = document.querySelector("[data-menu-movil-capa]");

  function setAbierto(abierto) {
    /* Al cerrar: sacar el foco del interior del drawer antes de aria-hidden/inert (evita aviso del navegador y cumple WAI-ARIA). */
    if (!abierto && drawer.contains(document.activeElement)) {
      abrirBtn.focus({ preventScroll: true });
      if (drawer.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }

    header.classList.toggle("encabezado--menu-abierto", abierto);
    abrirBtn.setAttribute("aria-expanded", abierto ? "true" : "false");
    drawer.setAttribute("aria-hidden", abierto ? "false" : "true");
    if (capa) capa.setAttribute("aria-hidden", abierto ? "false" : "true");
    if (abierto) drawer.removeAttribute("inert");
    else drawer.setAttribute("inert", "");
    document.body.style.overflow = abierto ? "hidden" : "";
    if (!abierto) {
      document.querySelectorAll("[data-desplegable-cuenta]").forEach((el) => {
        delete el.dataset.abierto;
      });
      document.querySelectorAll("[data-boton-cuenta]").forEach((btn) => {
        btn.setAttribute("aria-expanded", "false");
      });
    }
    if (abierto && cerrarBtn) {
      window.requestAnimationFrame(() => cerrarBtn.focus());
    }
  }

  abrirBtn.addEventListener("click", () => setAbierto(true));
  if (cerrarBtn) cerrarBtn.addEventListener("click", () => setAbierto(false));
  if (capa) capa.addEventListener("click", () => setAbierto(false));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.classList.contains("encabezado--menu-abierto")) {
      setAbierto(false);
    }
  });

  drawer.querySelectorAll(".encabezado__drawer-enlace").forEach((enlace) => {
    enlace.addEventListener("click", () => setAbierto(false));
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 821px)").matches) setAbierto(false);
  });
}

/** Carrusel de banners del `index.html`: flechas, puntos y desplazamiento circular con `translateX` sobre la pista. */
function configurarCarrusel() {
  const carrusel = document.querySelector("[data-carrusel]");
  if (!carrusel) return;

  const pista = carrusel.querySelector("[data-carrusel-pista]");
  const puntos = Array.from(carrusel.querySelectorAll("[data-carrusel-ir]"));
  const botonAnterior = carrusel.querySelector("[data-carrusel-anterior]");
  const botonSiguiente = carrusel.querySelector("[data-carrusel-siguiente]");
  if (!pista || puntos.length === 0 || !botonAnterior || !botonSiguiente) return;

  const total = puntos.length;
  let indice = 0;

  function aplicar() {
    pista.style.transform = `translateX(-${indice * (100 / total)}%)`;
    puntos.forEach((p, i) => p.classList.toggle("carrusel__punto--activo", i === indice));
  }

  function irA(nuevoIndice) {
    indice = (nuevoIndice + total) % total;
    aplicar();
  }

  /*Primer Carrusel*/
  botonAnterior.addEventListener("click", () => irA(indice - 1));
  botonSiguiente.addEventListener("click", () => irA(indice + 1));

  puntos.forEach((p) => {
    p.addEventListener("click", () => {
      irA(Number(p.dataset.carruselIr) || 0);
    });
  });

  aplicar();
}

/** Slugs ordenados por ventas (campo `ventas` o hash estable); ignora claves que empiezan por `__` y `excluirDestacados`. */
function slugsProductosMasVendidos(catalogo, limite) {
  if (!catalogo || limite < 1) return [];
  const keys = Object.keys(catalogo).filter((k) => {
    if (k.startsWith("__")) return false;
    const p = catalogo[k];
    return p && p.titulo && p.excluirDestacados !== true;
  });
  keys.sort((a, b) => {
    const va = ventasCatalogoProducto(catalogo[a], a);
    const vb = ventasCatalogoProducto(catalogo[b], b);
    if (vb !== va) return vb - va;
    return String(catalogo[a].titulo).localeCompare(String(catalogo[b].titulo), "es");
  });
  return keys.slice(0, limite);
}

/**
 * Rellena la pista vacía del index con hasta 8 productos (orden por ventas). Cada tarjeta enlaza a ficha con `?p=` y `&c=` si aplica.
 * Orden de ejecución: debe ir después de `enriquecerCatalogoNovaTech` para respetar `stock` en el botón de carrito.
 */
function construirCarruselProductosDestacados() {
  const pista = document.querySelector("[data-carrusel-productos-pista]");
  if (!pista) return;
  const catalogo = catalogoNovaTech();
  if (!catalogo) return;
/*Cambiar cantidad de productos destacados del carrusel del index: el segundo parámetro de `slugsProductosMasVendidos`*/
  const slugs = slugsProductosMasVendidos(catalogo, 8);
  pista.innerHTML = "";

  slugs.forEach((slug, index) => {
    const p = catalogo[slug];
    if (!p || !p.titulo) return;

    const tituloEsc = escaparTextoHtml(p.titulo);
    const { href, urlsFoto } = enlaceYUrlsPrimeraVistaCatalogo(slug, p);

    const art = document.createElement("article");
    art.className = "tarjeta-producto";
    art.innerHTML = innerHtmlTarjetaProductoBasica({
      href,
      tituloEsc,
      precioEsc: escaparTextoHtml(etiquetaPrecioListadoProducto(p)),
      valoracion: p.valoracion,
      imgLoading: "eager",
      fetchPriorityHigh: index < 4,
    });
    finalizarTarjetaProductoDom(art, urlsFoto, p.titulo, p.stock !== false);
    pista.appendChild(art);
  });
}

/** Carrusel de destacados: paginación por `--productos-por-pagina` (CSS) y ResizeObserver. */
function configurarCarruselProductos() {
  const raiz = document.querySelector("[data-carrusel-productos]");
  if (!raiz) return;

  const marco = raiz.querySelector("[data-carrusel-productos-marco]");
  const pista = raiz.querySelector("[data-carrusel-productos-pista]");
  const tarjetas = pista ? Array.from(pista.querySelectorAll(".tarjeta-producto")) : [];
  const btnAnt = raiz.querySelector("[data-carrusel-productos-anterior]");
  const btnSig = raiz.querySelector("[data-carrusel-productos-siguiente]");
  const puntosCont = raiz.querySelector("[data-carrusel-productos-puntos]");

  if (!marco || !pista || tarjetas.length === 0 || !btnAnt || !btnSig || !puntosCont) return;

  let pagina = 0;
  let puntosCache = -1;

  function porPagina() {
    const v = Number.parseInt(getComputedStyle(marco).getPropertyValue("--productos-por-pagina").trim(), 10);
    return Number.isFinite(v) && v > 0 ? v : 4;
  }

  function gapPx() {
    const g = getComputedStyle(pista).gap;
    const n = Number.parseFloat(g);
    return Number.isFinite(n) ? n : 16;
  }

  function totalPaginas(k) {
    return Math.max(1, Math.ceil(tarjetas.length / k));
  }

  function sincronizarPuntosUI() {
    puntosCont.querySelectorAll("[data-carrusel-productos-ir]").forEach((el) => {
      const i = Number.parseInt(el.getAttribute("data-carrusel-productos-ir"), 10);
      el.classList.toggle("carrusel-productos__punto--activo", i === pagina);
    });
  }

  function construirPuntos(cantidad) {
    puntosCont.innerHTML = "";
    for (let i = 0; i < cantidad; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "carrusel-productos__punto";
      b.setAttribute("aria-label", `Ir a la página ${i + 1} de productos`);
      b.setAttribute("data-carrusel-productos-ir", String(i));
      b.addEventListener("click", () => irA(i));
      puntosCont.appendChild(b);
    }
    puntosCache = cantidad;
    sincronizarPuntosUI();
  }

  function aplicarTransform() {
    const W = marco.getBoundingClientRect().width;
    const g = gapPx();
    pista.style.transform = `translateX(-${pagina * (W + g)}px)`;
  }

  function irA(i) {
    const k = porPagina();
    const cantidad = totalPaginas(k);
    pagina = Math.max(0, Math.min(i, cantidad - 1));
    aplicarTransform();
    sincronizarPuntosUI();
  }

  function irRelativo(delta) {
    const k = porPagina();
    const cantidad = totalPaginas(k);
    pagina = (pagina + delta + cantidad) % cantidad;
    aplicarTransform();
    sincronizarPuntosUI();
  }

  function aplicar() {
    const k = porPagina();
    const W = marco.getBoundingClientRect().width;
    const gap = gapPx();
    const cantidad = totalPaginas(k);

    pagina = Math.min(pagina, cantidad - 1);

    const anchoTarjeta = (W - (k - 1) * gap) / k;
    tarjetas.forEach((t) => {
      t.style.flexShrink = "0";
      t.style.width = `${anchoTarjeta}px`;
    });

    aplicarTransform();

    if (cantidad !== puntosCache) {
      construirPuntos(cantidad);
    } else {
      sincronizarPuntosUI();
    }

    const unica = cantidad <= 1;
    btnAnt.disabled = unica;
    btnSig.disabled = unica;
  }

  /*Segundo Carrusel*/
  btnAnt.addEventListener("click", () => irRelativo(-1));
  btnSig.addEventListener("click", () => irRelativo(1));

  const ro = new ResizeObserver(() => aplicar());
  ro.observe(marco);

  aplicar();
}

/**
 * Registro: valida coincidencia de contraseñas con `setCustomValidity`. Si el formulario es válido, guarda sesión demo y redirige a editar perfil.
 */
function configurarValidacionRegistro() {
  const form = document.getElementById("formulario-registro");
  const clave = document.getElementById("registro-clave");
  const clave2 = document.getElementById("registro-clave2");
  if (!form || !clave || !clave2) return;

  function sincronizarClaves() {
    clave2.setCustomValidity(
      clave2.value === "" || clave.value === clave2.value ? "" : "Las contraseñas no coinciden"
    );
  }

  clave.addEventListener("input", sincronizarClaves);
  clave2.addEventListener("input", sincronizarClaves);

  form.addEventListener("submit", (e) => {
    sincronizarClaves();
    if (!form.checkValidity()) {
      e.preventDefault();
      form.reportValidity();
      return;
    }
    e.preventDefault();
    const nombre = document.getElementById("registro-nombre")?.value?.trim() || "";
    const correo = document.getElementById("registro-correo")?.value?.trim() || "";
    sessionStorage.setItem(NOVATECH_SESION_KEY, NOVATECH_SESION_VALOR);
    if (nombre) sessionStorage.setItem("novatechNombre", nombre);
    if (correo) sessionStorage.setItem("novatechCorreo", correo);
    window.location.href = "./editar-perfil.html";
  });
}

/** Botones `[data-auth-toggle-clave]` + `aria-controls`: alternan `password`/`text` y actualizan icono y `aria-pressed`. */
function configurarMuestraClaveAuth() {
  document.querySelectorAll("[data-auth-toggle-clave]").forEach((btn) => {
    const id = btn.getAttribute("aria-controls");
    if (!id) return;
    const input = document.getElementById(id);
    if (!input) return;

    const icon = btn.querySelector("i");
    btn.addEventListener("click", () => {
      const oculta = input.type === "password";
      input.type = oculta ? "text" : "password";
      btn.setAttribute("aria-pressed", oculta ? "true" : "false");
      btn.setAttribute("aria-label", oculta ? "Ocultar contraseña" : "Mostrar contraseña");
      if (icon) icon.className = oculta ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
    });
  });
}

/**
 * `<details>` de filtros en `productos.html`: en móvil/tablet es drawer con clase en `body` y capa; en escritorio queda `open` fijo.
 * Escape cierra solo en viewport estrecho.
 */
function configurarFiltrosDrawerMovil() {
  const details = document.querySelector("[data-filtros-desplegable]");
  if (!details) return;

  const capa = document.querySelector("[data-filtros-capa]");
  const cerrarBtn = document.querySelector("[data-filtros-cerrar-movil]");
  const mq = window.matchMedia("(max-width: 980px)");

  function syncOpenPorViewport() {
    if (mq.matches) {
      details.removeAttribute("open");
    } else {
      details.setAttribute("open", "");
    }
    document.body.classList.remove("catalogo-filtros-abiertos");
  }

  syncOpenPorViewport();
  mq.addEventListener("change", syncOpenPorViewport);

  const cerrarDrawerFiltros = () => {
    if (mq.matches) details.removeAttribute("open");
  };
  if (capa) capa.addEventListener("click", cerrarDrawerFiltros);
  if (cerrarBtn) cerrarBtn.addEventListener("click", cerrarDrawerFiltros);

  details.addEventListener("toggle", () => {
    if (!mq.matches) {
      document.body.classList.remove("catalogo-filtros-abiertos");
      return;
    }
    document.body.classList.toggle("catalogo-filtros-abiertos", details.open);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!mq.matches || !details.open) return;
    details.removeAttribute("open");
  });
}

/** URLs de imagen (default + colores); `enlazarFallbacksImagen` prueba en cadena si falla la primera. */
function urlsImagenProductoCatalogo(producto) {
  if (!producto) return [];
  const out = [];
  function push(u) {
    if (u && !out.includes(u)) out.push(u);
  }
  push(producto.imagenDefault);
  (producto.colores || []).forEach((c) => push(c && c.imagen));
  return out;
}

/** Prioriza una URL (p. ej. foto de un color) y mantiene el resto como respaldo. */
function urlsImagenConPreferida(producto, preferida) {
  const todas = urlsImagenProductoCatalogo(producto);
  if (!preferida) return todas;
  return [preferida, ...todas.filter((u) => u !== preferida)];
}

/** Primera entrada de `colores[]` o `null` si el producto no tiene variantes (enlaces y fotos “por defecto”). */
function primeraVarianteColorCatalogo(producto) {
  const cols = Array.isArray(producto && producto.colores) && producto.colores.length ? producto.colores : null;
  return cols ? cols[0] : null;
}

/** Prueba cada URL (solo rutas locales en ./img/) hasta que una cargue. */
function enlazarFallbacksImagen(img, urls, altTexto) {
  if (!img || !urls.length) return;
  if (altTexto != null && altTexto !== "") img.alt = altTexto;
  /* lazy + antepasado con overflow:hidden (p. ej. carrusel) puede impedir la carga */
  img.removeAttribute("loading");
  let idx = 0;
  img.onerror = function onFalloImagen() {
    idx += 1;
    if (idx < urls.length) {
      img.src = urls[idx];
    } else {
      img.onerror = null;
    }
  };
  img.src = urls[0];
}

/** Inicio y relacionados: mismo `href` y mismas URLs que verías en la primera tarjeta de ese producto en Productos. */
function enlaceYUrlsPrimeraVistaCatalogo(slug, p) {
  const primera = primeraVarianteColorCatalogo(p);
  const href = primera
    ? `./producto-detalle.html?p=${encodeURIComponent(slug)}&c=${encodeURIComponent(primera.id)}`
    : `./producto-detalle.html?p=${encodeURIComponent(slug)}`;
  const urlsFoto = primera ? urlsImagenConPreferida(p, primera.imagen) : urlsImagenProductoCatalogo(p);
  return { href, urlsFoto };
}

/* ---------- Precios: texto "$…" → número; almacenamiento suma `adicionalPrecio` (rellenado en enriquecerCatalogoNovaTech) ---------- */
function precioNumericoCatalogo(producto) {
  if (producto && typeof producto.precioNum === "number" && Number.isFinite(producto.precioNum)) {
    return producto.precioNum;
  }
  const t = producto && producto.precioTexto ? String(producto.precioTexto) : "";
  const n = Number.parseInt(t.replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

/** Precio formateado tipo catálogo (COP). */
function formatoPrecioCOPesos(n) {
  const x = Math.round(Number(n)) || 0;
  return `$${x.toLocaleString("es-CO")}`;
}

/** Precio numérico según opción de almacenamiento (el primero es la base del `precioTexto`). */
function precioNumericoPorAlmacenId(producto, idAlm) {
  const base = precioNumericoCatalogo(producto);
  const alms = producto.almacenamiento || [];
  if (alms.length === 0) return base;
  const a = alms.find((x) => x.id === idAlm) || alms[0];
  const add = a && typeof a.adicionalPrecio === "number" && Number.isFinite(a.adicionalPrecio) ? a.adicionalPrecio : 0;
  return base + add;
}

/** Texto para listados: precio mínimo; "Desde" si hay varias capacidades. `precioListadoTexto` en datos pisa este texto. */
function etiquetaPrecioListadoProducto(producto) {
  if (producto && typeof producto.precioListadoTexto === "string" && producto.precioListadoTexto.trim() !== "") {
    return producto.precioListadoTexto.trim();
  }
  const alms = producto.almacenamiento || [];
  const n = precioNumericoPorAlmacenId(producto, alms[0] ? alms[0].id : "");
  const fmt = formatoPrecioCOPesos(n);
  return alms.length > 1 ? `Desde ${fmt}` : fmt;
}

/**
 * Completa stock (si falta), recargos por almacenamiento (solo donde no hay adicionalPrecio manual).
 * Se ejecuta una sola vez tras cargar el catálogo.
 */
function enriquecerCatalogoNovaTech() {
  const cat = catalogoNovaTech();
  if (!cat || cat.__novaTechEnriquecido) return;
  cat.__novaTechEnriquecido = true;

  Object.keys(cat).forEach((slug) => {
    if (slug.startsWith("__")) return;
    const p = cat[slug];
    if (!p || !p.titulo) return;

    let h = 0;
    for (let i = 0; i < slug.length; i += 1) {
      h = (h * 33 + slug.charCodeAt(i)) >>> 0;
    }
    /* Stock: si en catalogo-fichas.js pusiste stock: true/false, se respeta. Si no, ~70 % con stock (estable por slug). */
    if (typeof p.stock !== "boolean") {
      p.stock = h % 10 >= 3;
    }

    const alms = p.almacenamiento;
    /* Recargo por capacidad: si ya pusiste adicionalPrecio (número) en una opción, no la pisamos; el resto se autocompleta. */
    if (alms && alms.length >= 2) {
      const base = precioNumericoCatalogo(p);
      const paso = Math.max(50000, Math.round(base * 0.06));
      alms.forEach((a, i) => {
        if (typeof a.adicionalPrecio === "number" && Number.isFinite(a.adicionalPrecio)) return;
        a.adicionalPrecio = i * paso;
      });
    }
  });
}

/** Deshabilita el botón “Añadir al carrito” y cambia el texto cuando `stock === false` (tras `enriquecerCatalogoNovaTech`). */
function configurarBotonCarritoSegunStock(boton, enStock, textoEnStock) {
  if (!boton) return;
  const labelEnStock = textoEnStock || "Añadir al carrito";
  if (enStock) {
    boton.disabled = false;
    boton.removeAttribute("aria-disabled");
    boton.classList.remove("boton--carrito--sin-stock");
    boton.innerHTML = `<i class="fa-solid fa-cart-shopping" aria-hidden="true"></i> ${labelEnStock}`;
  } else {
    boton.disabled = true;
    boton.setAttribute("aria-disabled", "true");
    boton.classList.add("boton--carrito--sin-stock");
    boton.innerHTML = '<i class="fa-solid fa-cart-shopping" aria-hidden="true"></i> Sin stock';
  }
}

/** Genera el HTML de las 5 estrellas para insertar en plantillas de tarjetas y ficha. */
function renderEstrellasHtml(n) {
  const v = Math.min(5, Math.max(0, Number(n) || 0));
  let html = "";
  for (let i = 1; i <= 5; i += 1) {
    html += `<span class="estrella${i <= v ? " estrella--llena" : ""}" aria-hidden="true">★</span>`;
  }
  return html;
}

/**
 * Marcado interior compartido por tarjetas de producto (inicio, catálogo, relacionados).
 * `tituloEsc` y `precioEsc` deben ir ya escapados con escaparTextoHtml.
 */
function innerHtmlTarjetaProductoBasica({
  href,
  tituloEsc,
  precioEsc,
  valoracion,
  ariaEstrellas,
  imgLoading = "lazy",
  fetchPriorityHigh = false,
}) {
  const nVal = Math.min(5, Math.max(0, Number(valoracion) || 0));
  const aria = ariaEstrellas ?? `Calificación ${nVal} de 5`;
  const fp = fetchPriorityHigh ? ' fetchpriority="high"' : "";
  return `
      <a class="tarjeta-producto__enlace-ficha" href="${href}">
        <img class="tarjeta-producto__foto" alt="${tituloEsc}" width="320" height="220" loading="${imgLoading}"${fp} decoding="async" />
        <p class="tarjeta-producto__nombre">${tituloEsc}</p>
      </a>
      <p class="tarjeta-producto__precio">${precioEsc}</p>
      <div class="tarjeta-producto__estrellas" aria-label="${escaparTextoHtml(aria)}">${renderEstrellasHtml(valoracion)}</div>
      <button class="boton boton--carrito" type="button"><i class="fa-solid fa-cart-shopping" aria-hidden="true"></i> Añadir al carrito</button>`;
}

/** Tras insertar `innerHTML` de la tarjeta: encadena `onerror` en la foto y aplica estado del botón carrito. */
function finalizarTarjetaProductoDom(article, urlsFoto, altTitulo, enStock) {
  const img = article.querySelector("img.tarjeta-producto__foto");
  if (img) enlazarFallbacksImagen(img, urlsFoto, altTitulo);
  configurarBotonCarritoSegunStock(article.querySelector(".boton--carrito"), enStock);
}

/* Marca para filtros del catálogo si `marcaCatalogo` no viene en la ficha */
function inferMarcaCatalogo(marca, slug) {
  const m = (marca || "").toLowerCase();
  const s = (slug || "").toLowerCase();
  if (m.includes("playstation")) return "playstation";
  if (s.includes("dualsense") || s.includes("playstation-portal") || /^ps5/.test(s)) return "playstation";
  if (m.includes("xiaomi") || m.includes("redmi")) return "redmi";
  if (m.includes("samsung")) return "samsung";
  if (m.includes("apple") || m.includes("beats")) return "apple";
  if (m.includes("hp")) return "hp";
  if (m.includes("lenovo")) return "lenovo";
  if (m.includes("logitech")) return "logitech";
  if (m.includes("keychron")) return "keychron";
  if (m === "lg" || m.startsWith("lg ") || s.startsWith("lg-") || s.includes("monitor-lg")) return "lg";
  return "apple";
}

/** Ventas simuladas pero fijas por slug (para ordenar “Más vendidos” si no hay campo `ventas`). */
function ventasCatalogoProducto(producto, slug) {
  if (producto && typeof producto.ventas === "number" && Number.isFinite(producto.ventas)) {
    return producto.ventas;
  }
  let h = 0;
  for (let k = 0; k < slug.length; k += 1) h = (h + slug.charCodeAt(k) * (k + 3)) % 180;
  return 70 + h;
}

/** Cadena en minúsculas para filtro de búsqueda del catálogo (`dataset.nombre` + texto visible de la tarjeta). */
function nombreBusquedaCatalogo(producto, slug) {
  if (producto && producto.nombreBusqueda) return String(producto.nombreBusqueda).toLowerCase();
  const base = `${producto.titulo} ${slug.replace(/-/g, " ")}`;
  return base.toLowerCase();
}

/** Evita que títulos/precios rompan el HTML al insertarlos con innerHTML. */
function escaparTextoHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Une swatches visualmente parecidos en una sola opción del filtro. */
function grupoFiltroVisualPorSwatch(swatch) {
  const s = String(swatch || "gris").toLowerCase();
  const fusion = {
    negro: "g-oscuro",
    medianoche: "g-oscuro",
    carbon: "g-oscuro",
    grafito: "g-oscuro",
    "negro-titan": "g-oscuro",
    gris: "g-gris",
    "gris-espacial": "g-gris",
    "gris-paloma": "g-gris",
    plata: "g-metal-claro",
    starlight: "g-metal-claro",
    blanco: "g-blanco",
    marfil: "g-blanco",
    crema: "g-crema",
    champan: "g-crema",
    beige: "g-crema",
    violeta: "g-violeta",
    morado: "g-violeta",
    lima: "g-lima",
    menta: "g-lima",
    lavanda: "g-lavanda",
    azul: "g-azul",
    rojo: "g-rojo",
    rosa: "g-rosa",
    amarillo: "g-amarillo",
    verde: "g-verde",
    marron: "g-marron",
    "bicolor-ps": "g-bicolor",
  };
  return fusion[s] || s;
}

/* Grupo de filtro por tono → swatch del círculo y etiqueta en el panel */
const GRUPO_FILTRO_META = {
  "g-oscuro": { swatch: "medianoche", etiqueta: "Oscuros (negro, grafito…)" },
  "g-gris": { swatch: "gris", etiqueta: "Grises" },
  "g-metal-claro": { swatch: "plata", etiqueta: "Plata / blanco estrella" },
  "g-blanco": { swatch: "blanco", etiqueta: "Blanco / marfil" },
  "g-crema": { swatch: "crema", etiqueta: "Crema / champán / beige" },
  "g-violeta": { swatch: "violeta", etiqueta: "Violeta / morado" },
  "g-lima": { swatch: "lima", etiqueta: "Lima / menta" },
  "g-lavanda": { swatch: "lavanda", etiqueta: "Lavanda" },
  "g-azul": { swatch: "azul", etiqueta: "Azul" },
  "g-rojo": { swatch: "rojo", etiqueta: "Rojo" },
  "g-rosa": { swatch: "rosa", etiqueta: "Rosa" },
  "g-amarillo": { swatch: "amarillo", etiqueta: "Amarillo" },
  "g-verde": { swatch: "verde", etiqueta: "Verde" },
  "g-marron": { swatch: "marron", etiqueta: "Marrón" },
  "g-bicolor": { swatch: "bicolor-ps", etiqueta: "Blanco y negro" },
};

/** Etiqueta legible del grupo de tono para el filtro de colores (o capitaliza el swatch si no hay meta). */
function etiquetaGrupoFiltroColor(grupoKey, swatchOriginal) {
  const meta = GRUPO_FILTRO_META[grupoKey];
  if (meta) return meta.etiqueta;
  const sw = String(swatchOriginal || "gris");
  return sw.charAt(0).toUpperCase() + sw.slice(1);
}

/** `data-swatch` del círculo en el filtro: representante visual del grupo (p. ej. “Oscuros” → medianoche). */
function swatchCirculoGrupoFiltro(grupoKey, swatchOriginal) {
  return GRUPO_FILTRO_META[grupoKey]?.swatch || swatchOriginal || "gris";
}

/** Checkboxes de color agrupados según tonos en el grid. */
function poblarFiltrosColoresCatalogo(root, grid) {
  const ul = root.querySelector("[data-catalogo-colores-filtro]");
  const wrap = root.querySelector("[data-filtros-colores-wrap]");
  if (!ul) return;

  const grupos = new Map();
  grid.querySelectorAll("[data-catalogo-producto]").forEach((art) => {
    const id = art.dataset.colorId;
    if (!id) return;
    const sw = art.dataset.colorSwatch || "gris";
    const gk = grupoFiltroVisualPorSwatch(sw);
    if (!grupos.has(gk)) {
      grupos.set(gk, {
        swatchRep: swatchCirculoGrupoFiltro(gk, sw),
        etiqueta: etiquetaGrupoFiltroColor(gk, sw),
      });
    }
  });

  ul.innerHTML = "";
  if (grupos.size === 0) {
    if (wrap) wrap.hidden = true;
    return;
  }
  if (wrap) wrap.hidden = false;

  [...grupos.entries()]
    .sort((a, b) => a[1].etiqueta.localeCompare(b[1].etiqueta, "es"))
    .forEach(([gk, meta]) => {
      const li = document.createElement("li");
      const lab = document.createElement("label");
      lab.className = "catalogo-filtro-color ficha-swatch";
      lab.title = `${meta.etiqueta} — filtrar`;

      const inp = document.createElement("input");
      inp.type = "checkbox";
      inp.name = "catalogo-color";
      inp.value = gk;
      inp.dataset.colorEtiqueta = meta.etiqueta;
      inp.setAttribute("data-catalogo-filtro", "");

      const circ = document.createElement("span");
      circ.className = "ficha-swatch__circulo";
      circ.setAttribute("data-swatch", meta.swatchRep);

      const vh = document.createElement("span");
      vh.className = "visually-hidden";
      vh.textContent = meta.etiqueta;

      lab.appendChild(inp);
      lab.appendChild(circ);
      lab.appendChild(vh);
      li.appendChild(lab);
      ul.appendChild(li);
    });
}

/**
 * Vacía el grid y crea un <article> por cada producto.
 * Si el producto tiene varios colores, crea UNA tarjeta por color (mismo slug, distinta foto/enlace ?c=).
 * Los data-* (precio, categoria, marca, colorGrupo…) los lee después matcheaParcial() en configurarCatalogoProductos().
 */
function construirTarjetasCatalogoDesdeFichas(grid) {
  const catalogo = catalogoNovaTech();
  if (!catalogo || !grid) return;
  grid.innerHTML = "";
  Object.keys(catalogo).forEach((slug) => {
    if (slug.startsWith("__")) return; // claves internas tipo __novaTechEnriquecido — no son productos
    const p = catalogo[slug];
    if (!p || !p.titulo) return;
    if (p.ocultarEnCatalogo === true) return; // no genera tarjetas en productos.html; la ficha por URL sigue funcionando
    // Precio de listado: primer almacenamiento por defecto (o base si no hay radios en catálogo)
    const precioN = precioNumericoPorAlmacenId(p, p.almacenamiento && p.almacenamiento[0] ? p.almacenamiento[0].id : "");
    const marcaCat = p.marcaCatalogo || inferMarcaCatalogo(p.marca, slug);
    const ventasN = ventasCatalogoProducto(p, slug);
    const baseNombreQ = nombreBusquedaCatalogo(p, slug);
    const nVal = Math.min(5, Math.max(0, Number(p.valoracion) || 0));
    const cols = Array.isArray(p.colores) && p.colores.length ? p.colores : null;

    const variantes = cols
      ? cols.map((c) => ({
          id: c.id,
          etiqueta: c.etiqueta || c.id,
          imagen: c.imagen,
          swatch: c.swatch || "gris",
        }))
      : [null];

    variantes.forEach((variante) => {
      const art = document.createElement("article");
      art.className = "tarjeta-producto";
      art.setAttribute("data-catalogo-producto", "");
      art.dataset.precio = String(precioN);
      art.dataset.categoria = p.categoria || "accesorio";
      art.dataset.marca = marcaCat;
      art.dataset.ventas = String(ventasN);
      art.dataset.valoracion = String(nVal);
      if (typeof p.promo === "number" && p.promo > 0) art.dataset.promo = String(p.promo);

      if (variante) {
        art.dataset.colorId = variante.id;
        art.dataset.colorEtiqueta = variante.etiqueta;
        art.dataset.colorSwatch = variante.swatch;
        art.dataset.colorGrupo = grupoFiltroVisualPorSwatch(variante.swatch);
      }

      const nombreQ = variante
        ? `${baseNombreQ} ${String(variante.etiqueta).toLowerCase()} ${variante.id}`.trim()
        : baseNombreQ;
      art.dataset.nombre = nombreQ;

      const tituloMostrar = variante ? `${p.titulo} - ${variante.etiqueta}` : p.titulo;
      const tituloEsc = escaparTextoHtml(tituloMostrar);
      const href = variante
        ? `./producto-detalle.html?p=${encodeURIComponent(slug)}&c=${encodeURIComponent(variante.id)}`
        : `./producto-detalle.html?p=${encodeURIComponent(slug)}`;
      const urlsFoto = variante ? urlsImagenConPreferida(p, variante.imagen) : urlsImagenProductoCatalogo(p);

      art.innerHTML = innerHtmlTarjetaProductoBasica({
        href,
        tituloEsc,
        precioEsc: escaparTextoHtml(etiquetaPrecioListadoProducto(p)),
        valoracion: p.valoracion,
      });
      finalizarTarjetaProductoDom(art, urlsFoto, tituloMostrar, p.stock !== false);
      grid.appendChild(art);
    });
  });
}

/**
 * productos.html — catálogo con filtros, orden y “Mostrar más”.
 *
 * Idea general: cada tarjeta en el grid tiene data-* (precio, categoría, marca…). matcheaParcial() dice si esa tarjeta
 * cumple TODO lo que el usuario eligió. aplicarVista() ordena, filtra, deja visibles solo las primeras maxRevelado
 * coincidencias y actualiza textos (resumen, chips, contadores).
 *
 * matcheaParcial(el, { sinCategoria: true }) o { sinMarca: true } ignora ese eje al contar en la barra lateral;
 * sin eso, al filtrar solo por una categoría/marca el contador de esa misma opción quedaría en 0 (paradoja).
 */
function configurarCatalogoProductos() {
  const root = document.querySelector("[data-catalogo]"); // solo existe en productos.html
  if (!root) return; // otras páginas: salir sin error

  const grid = root.querySelector("[data-catalogo-grid]");
  if (!grid) return;

  // Pinta todas las tarjetas una vez (datos desde catalogo-fichas.js + helpers de precio/imagen)
  construirTarjetasCatalogoDesdeFichas(grid);
  // Genera los checkboxes de color según los colores que realmente existen en el catálogo
  poblarFiltrosColoresCatalogo(root, grid);

  const resumen = root.querySelector("[data-catalogo-resumen]"); // “Mostrando X de Y…”
  const vacio = root.querySelector("[data-catalogo-vacio]"); // mensaje cuando no hay coincidencias
  const ordenSelects = root.querySelectorAll("[data-catalogo-orden]"); // puede haber 2 selects iguales (móvil/escritorio)
  const btnMas = root.querySelector("[data-catalogo-mas]");
  const accionesMas = root.querySelector("[data-catalogo-acciones]");
  const btnReset = root.querySelector("[data-catalogo-reset]");
  const rangoMin = root.querySelector("[data-precio-min]");
  const rangoMax = root.querySelector("[data-precio-max]");
  const relleno = root.querySelector("[data-rango-relleno]"); // barra visual entre los dos sliders
  const filtrosPanel = root.querySelector("[data-filtros-panel]"); // clase CSS cuando el precio no es “todo el rango”
  const chipsWrap = root.querySelector("[data-catalogo-chips-wrap]");
  const chipsLista = root.querySelector("[data-catalogo-chips]");
  const chipsLimpiar = root.querySelector("[data-catalogo-chips-limpiar]");

  const minBound = 80000; // COP mínimo del slider (debe coincidir con el HTML)
  const maxBound = 10000000; // COP máximo del slider
  const PAGE_SIZE = 9; // cuántas tarjetas mostrar al principio; “Mostrar más” sube el límite

  const ETIQ_CATEGORIA = {
    laptop: "Laptops",
    accesorio: "Accesorios",
    smartphone: "Smartphones",
    tablet: "Tablets",
    gaming: "Gaming",
  };
  const CATEGORIAS_SLUGS = Object.keys(ETIQ_CATEGORIA);
  const ETIQ_MARCA = {
    apple: "Apple",
    samsung: "Samsung",
    hp: "HP",
    lenovo: "Lenovo",
    redmi: "Redmi / Xiaomi",
    playstation: "PlayStation",
    logitech: "Logitech",
    lg: "LG",
    keychron: "Keychron",
  };

  // Valores “de verdad” del filtro precio (los sliders pueden moverse; esto es lo que aplicamos al filtrar)
  let precioMinAplicado = minBound;
  let precioMaxAplicado = maxBound;
  let maxRevelado = 0; // cuántas coincidencias mostramos como máximo (paginación falsa)
  let debouncePrecio = 0; // id del temporizador: no recalcular en cada pixel al arrastrar el slider

  const productos = () => Array.from(grid.querySelectorAll("[data-catalogo-producto]"));

  maxRevelado = PAGE_SIZE;
  const totalInventario = productos().length; // fijo: número de tarjetas en el DOM

  function valoracionMinima() {
    const r = root.querySelector('input[name="catalogo-valoracion"]:checked');
    if (!r || !r.value) return 0;
    const n = Number.parseInt(r.value, 10);
    return Number.isFinite(n) ? n : 0;
  }

  // Mueve la franja de color entre los thumbs y las etiquetas COP debajo de los sliders
  function sincronizarRangoVisual() {
    if (!rangoMin || !rangoMax) return;
    let min = Number(rangoMin.value);
    let max = Number(rangoMax.value);
    if (min > max) {
      const t = min;
      min = max;
      max = t;
    }
    const pct0 = ((min - minBound) / (maxBound - minBound)) * 100;
    const pct1 = ((max - minBound) / (maxBound - minBound)) * 100;
    if (relleno) {
      relleno.style.left = `${pct0}%`;
      relleno.style.width = `${Math.max(0, pct1 - pct0)}%`;
    }
    const labMin = root.querySelector("[data-etiqueta-precio-min]");
    const labMax = root.querySelector("[data-etiqueta-precio-max]");
    if (labMin) labMin.textContent = formatoPrecioCOPesos(min);
    if (labMax) labMax.textContent = formatoPrecioCOPesos(max);
  }

  function actualizarClasePrecioPanel() {
    if (!filtrosPanel) return;
    const total = precioMinAplicado <= minBound && precioMaxAplicado >= maxBound;
    filtrosPanel.classList.toggle("filtros--precio-activo", !total);
    filtrosPanel.classList.toggle("filtros--precio-total", total);
  }

  function onMinInput() {
    if (!rangoMin || !rangoMax) return;
    const min = Number(rangoMin.value);
    const max = Number(rangoMax.value);
    if (min > max) rangoMax.value = String(min);
    sincronizarRangoVisual();
  }

  function onMaxInput() {
    if (!rangoMin || !rangoMax) return;
    const max = Number(rangoMax.value);
    const min = Number(rangoMin.value);
    if (max < min) rangoMin.value = String(max);
    sincronizarRangoVisual();
  }

  // Lee los sliders, guarda min/max en variables y vuelve a pintar el catálogo
  function aplicarPrecioDesdeSliders(resetPaginacion) {
    if (!rangoMin || !rangoMax) return;
    let min = Number(rangoMin.value);
    let max = Number(rangoMax.value);
    if (min > max) {
      const t = min;
      min = max;
      max = t;
    }
    precioMinAplicado = min;
    precioMaxAplicado = max;
    actualizarClasePrecioPanel();
    if (resetPaginacion) reiniciarPaginacion(); // al soltar el slider: volver a mostrar solo PAGE_SIZE
    aplicarVista();
  }

  function categoriasSeleccionadas() {
    return Array.from(root.querySelectorAll('input[name="catalogo-categoria"]:checked')).map((c) => c.value);
  }

  function marcasSeleccionadas() {
    return Array.from(root.querySelectorAll('input[name="catalogo-marca"]:checked')).map((c) => c.value);
  }

  function coloresSeleccionadosGrupos() {
    return Array.from(root.querySelectorAll('input[name="catalogo-color"]:checked')).map((inp) => inp.value);
  }

  function textoBusqueda() {
    const p = new URLSearchParams(window.location.search);
    return (p.get("q") || "").trim().toLowerCase();
  }

  function quitarParametroQEnUrl() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("q");
      const next = url.pathname + (url.search || "");
      window.history.replaceState({}, "", next || url.pathname);
    } catch (_) {
      /* p. ej. file:// */
    }
  }

  function vaciarCamposBusqueda() {
    document.querySelectorAll('.buscador__entrada[name="q"]').forEach((inp) => {
      inp.value = "";
    });
  }

  function matcheaTexto(el) {
    const q = textoBusqueda();
    if (!q) return true;
    const nombre = (el.dataset.nombre || "").toLowerCase();
    const titulo = el.querySelector(".tarjeta-producto__nombre");
    const textoTitulo = titulo ? titulo.textContent.toLowerCase() : "";
    return nombre.includes(q) || textoTitulo.includes(q);
  }

  // ¿Esta tarjeta (el) pasa los filtros activos? opts permite ignorar categoría o marca (conteos en la barra lateral).
  function matcheaParcial(el, opts) {
    const sinCategoria = opts.sinCategoria === true;
    const sinMarca = opts.sinMarca === true;

    const precio = Number(el.dataset.precio);
    if (precio < precioMinAplicado || precio > precioMaxAplicado) return false;

    const cats = categoriasSeleccionadas();
    if (!sinCategoria && cats.length && !cats.includes(el.dataset.categoria)) return false;

    const mars = marcasSeleccionadas();
    if (!sinMarca && mars.length && !mars.includes(el.dataset.marca)) return false;

    const gruposColor = coloresSeleccionadosGrupos();
    if (gruposColor.length) {
      const g = el.dataset.colorGrupo || "";
      if (!g || !gruposColor.includes(g)) return false;
    }

    const vm = valoracionMinima();
    if (vm > 0) {
      const v = Number.parseInt(el.dataset.valoracion || "0", 10) || 0;
      if (v < vm) return false;
    }

    return matcheaTexto(el); // último paso: texto de ?q= en URL + campos buscador
  }

  function actualizarConteosFiltros() {
    const todos = productos();
    CATEGORIAS_SLUGS.forEach((cat) => {
      const el = root.querySelector(`[data-filtro-cuenta-cat="${cat}"]`);
      if (!el) return;
      const n = todos.filter((p) => p.dataset.categoria === cat && matcheaParcial(p, { sinCategoria: true })).length;
      el.textContent = String(n);
    });
    Object.keys(ETIQ_MARCA).forEach((marca) => {
      const el = root.querySelector(`[data-filtro-cuenta-marca="${marca}"]`);
      if (!el) return;
      const n = todos.filter((p) => p.dataset.marca === marca && matcheaParcial(p, { sinMarca: true })).length;
      el.textContent = String(n);
    });
  }

  function actualizarChips() {
    if (!chipsLista || !chipsWrap) return;
    chipsLista.innerHTML = "";

    const cats = categoriasSeleccionadas();
    const mars = marcasSeleccionadas();
    const colorChecked = Array.from(root.querySelectorAll('input[name="catalogo-color"]:checked'));
    const nColores = colorChecked.length;
    const precioAcotado = precioMinAplicado > minBound || precioMaxAplicado < maxBound;
    const q = textoBusqueda();
    const hayBusqueda = q.length > 0;
    const vmin = valoracionMinima();
    const hayValoracion = vmin > 0;

    function addChip(texto, tipo, valor) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "catalogo-chips__chip";
      b.setAttribute("role", "listitem");
      b.dataset.chipTipo = tipo;
      if (valor !== undefined) b.dataset.chipValor = valor;
      b.setAttribute("aria-label", `Quitar filtro: ${texto}`);
      b.innerHTML = `${texto} <i class="fa-solid fa-xmark" aria-hidden="true"></i>`;
      chipsLista.appendChild(b);
    }

    cats.forEach((c) => addChip(ETIQ_CATEGORIA[c] || c, "categoria", c));
    mars.forEach((m) => addChip(ETIQ_MARCA[m] || m, "marca", m));
    colorChecked.forEach((inp) => {
      const etiqueta = inp.dataset.colorEtiqueta || "Color";
      addChip(etiqueta, "color", inp.value);
    });
    if (precioAcotado) {
      addChip(
        `Precio: ${formatoPrecioCOPesos(precioMinAplicado)} – ${formatoPrecioCOPesos(precioMaxAplicado)}`,
        "precio"
      );
    }
    if (hayValoracion) {
      addChip(vmin === 5 ? "5 estrellas" : "4+ estrellas", "valoracion", String(vmin));
    }
    if (hayBusqueda) {
      addChip(`Búsqueda: "${q}"`, "busqueda");
    }

    const nChips = chipsLista.children.length;
    chipsWrap.hidden = nChips === 0;
    if (chipsLimpiar) {
      chipsLimpiar.hidden = !(
        cats.length > 0 ||
        mars.length > 0 ||
        nColores > 0 ||
        precioAcotado ||
        hayValoracion ||
        hayBusqueda
      );
    }
  }

  function tierPromo(el) {
    const n = Number.parseInt(el.dataset.promo, 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function nombreParaOrden(el) {
    return (el.dataset.nombre || el.querySelector(".tarjeta-producto__nombre")?.textContent || "").toLowerCase();
  }

  function sincronizarSelectsOrden(valor, excluir) {
    ordenSelects.forEach((sel) => {
      if (sel !== excluir) sel.value = valor;
    });
  }

  // Reordena los nodos en el DOM (appendChild al grid) según el <select>; el orden afecta qué sale “primero” al paginar
  function aplicarOrden() {
    const key = ordenSelects[0] ? ordenSelects[0].value : "ventas";
    const nodes = productos();
    const sorted = [...nodes].sort((a, b) => {
      if (key === "precio-asc") return Number(a.dataset.precio) - Number(b.dataset.precio);
      if (key === "precio-desc") return Number(b.dataset.precio) - Number(a.dataset.precio);
      if (key === "nombre") {
        return nombreParaOrden(a).localeCompare(nombreParaOrden(b), "es");
      }
      if (key === "promociones") {
        const d = tierPromo(b) - tierPromo(a);
        if (d !== 0) return d;
        const v = Number(b.dataset.ventas || 0) - Number(a.dataset.ventas || 0);
        if (v !== 0) return v;
        return nombreParaOrden(a).localeCompare(nombreParaOrden(b), "es");
      }
      return Number(b.dataset.ventas || 0) - Number(a.dataset.ventas || 0);
    });
    sorted.forEach((n) => grid.appendChild(n));
  }

  // Corazón del catálogo: ordenar → filtrar → ocultar con hidden lo que no entra en la “página” actual
  function aplicarVista() {
    aplicarOrden();
    const todos = productos();
    const matched = todos.filter((el) => matcheaParcial(el, {})); // todos los que cumplen filtros
    const visibles = new Set(matched.slice(0, Math.min(maxRevelado, matched.length))); // solo los primeros maxRevelado

    todos.forEach((el) => {
      el.hidden = !visibles.has(el);
    });

    const nVis = visibles.size;
    const hayMasPorMostrar = matched.length > nVis;

    if (resumen) {
      if (matched.length === 0) {
        resumen.innerHTML = `Ningún producto coincide con los filtros <span class="catalogo-cabecera__sub-meta">(${totalInventario} en catálogo)</span>`;
      } else if (matched.length <= maxRevelado) {
        const num = String(matched.length).padStart(2, "0");
        resumen.innerHTML = `Mostrando <strong>${num}</strong> producto${matched.length === 1 ? "" : "s"}`;
      } else {
        const n1 = String(nVis).padStart(2, "0");
        const n2 = String(matched.length).padStart(2, "0");
        resumen.innerHTML = `Mostrando <strong>${n1}</strong> de <strong>${n2}</strong> que coinciden`;
      }
    }

    if (vacio) {
      vacio.hidden = matched.length > 0;
    }

    if (btnMas) {
      btnMas.hidden = !hayMasPorMostrar;
      btnMas.disabled = matched.length === 0;
    }
    if (accionesMas) {
      accionesMas.hidden = !hayMasPorMostrar;
    }

    actualizarConteosFiltros();
    actualizarChips();
  }

  function reiniciarPaginacion() {
    maxRevelado = PAGE_SIZE;
  }

  function limpiarFiltrosSinOrden() {
    root.querySelectorAll('input[name="catalogo-categoria"], input[name="catalogo-marca"], input[name="catalogo-color"]').forEach((i) => {
      i.checked = false;
    });
    root.querySelectorAll('input[name="catalogo-valoracion"]').forEach((r) => {
      r.checked = r.value === "";
    });
    vaciarCamposBusqueda();
    quitarParametroQEnUrl();
    if (rangoMin) rangoMin.value = String(minBound);
    if (rangoMax) rangoMax.value = String(maxBound);
    precioMinAplicado = minBound;
    precioMaxAplicado = maxBound;
    reiniciarPaginacion();
    sincronizarRangoVisual();
    actualizarClasePrecioPanel();
    aplicarVista();
  }

  if (btnMas) {
    btnMas.addEventListener("click", () => {
      maxRevelado = productos().length; // en la demo son todas las tarjetas del DOM; “mostrar todas las coincidencias”
      aplicarVista();
    });
  }

  if (btnReset) {
    btnReset.addEventListener("click", () => {
      ordenSelects.forEach((sel) => {
        sel.value = "ventas";
      });
      limpiarFiltrosSinOrden(); // deja orden en “ventas” pero quita categorías, marcas, precio, búsqueda…
    });
  }

  if (chipsLimpiar) {
    chipsLimpiar.addEventListener("click", () => limpiarFiltrosSinOrden());
  }

  if (chipsLista) {
    // Clic en la X de un chip: quita solo ese filtro (no todo el reset)
    chipsLista.addEventListener("click", (e) => {
      const chip = e.target.closest(".catalogo-chips__chip");
      if (!chip) return;
      const tipo = chip.dataset.chipTipo;
      const valor = chip.dataset.chipValor;
      if (tipo === "categoria" && valor) {
        const inp = root.querySelector(`input[name="catalogo-categoria"][value="${valor}"]`);
        if (inp) inp.checked = false;
      } else if (tipo === "marca" && valor) {
        const inp = root.querySelector(`input[name="catalogo-marca"][value="${valor}"]`);
        if (inp) inp.checked = false;
      } else if (tipo === "color" && valor) {
        const inp = Array.from(root.querySelectorAll('input[name="catalogo-color"]')).find((i) => i.value === valor);
        if (inp) inp.checked = false;
      } else if (tipo === "precio") {
        if (rangoMin) rangoMin.value = String(minBound);
        if (rangoMax) rangoMax.value = String(maxBound);
        precioMinAplicado = minBound;
        precioMaxAplicado = maxBound;
        sincronizarRangoVisual();
        actualizarClasePrecioPanel();
      } else if (tipo === "valoracion") {
        const r0 = root.querySelector('input[name="catalogo-valoracion"][value=""]');
        if (r0) r0.checked = true;
      } else if (tipo === "busqueda") {
        vaciarCamposBusqueda();
        quitarParametroQEnUrl();
      }
      reiniciarPaginacion();
      aplicarVista();
    });
  }

  // Cualquier checkbox/radio de filtro con data-catalogo-filtro: al cambiar, volver al principio de la paginación
  root.addEventListener("change", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement) || !t.matches("[data-catalogo-filtro]")) return;
    reiniciarPaginacion();
    aplicarVista();
  });

  ordenSelects.forEach((sel) => {
    sel.addEventListener("change", () => {
      sincronizarSelectsOrden(sel.value, sel); // los dos selects muestran siempre el mismo valor
      aplicarVista();
    });
  });

  // Mientras arrastras el slider: solo mueve la barra visual; el filtro “pesado” va un poco después (menos trabajo)
  function programarPrecioDebounced() {
    window.clearTimeout(debouncePrecio);
    debouncePrecio = window.setTimeout(() => aplicarPrecioDesdeSliders(false), 380);
  }

  if (rangoMin) {
    rangoMin.addEventListener("input", () => {
      onMinInput();
      programarPrecioDebounced();
    });
    rangoMin.addEventListener("change", () => {
      window.clearTimeout(debouncePrecio);
      aplicarPrecioDesdeSliders(true); // al soltar: sí resetear paginación
    });
  }
  if (rangoMax) {
    rangoMax.addEventListener("input", () => {
      onMaxInput();
      programarPrecioDebounced();
    });
    rangoMax.addEventListener("change", () => {
      window.clearTimeout(debouncePrecio);
      aplicarPrecioDesdeSliders(true);
    });
  }

  const paramsInicio = new URLSearchParams(window.location.search);
  const qUrl = paramsInicio.get("q");
  if (qUrl) {
    // Si llegaron con productos.html?q=tablet, copiamos el texto a los inputs del buscador para que se vea igual
    document.querySelectorAll('.buscador__entrada[name="q"]').forEach((inp) => {
      inp.value = qUrl;
    });
  }

  /* Enlaces desde index u otras páginas: productos.html?cat=laptop (valores = value del checkbox) */
  const catUrl = paramsInicio.get("cat");
  if (catUrl) {
    const permitidas = new Set(CATEGORIAS_SLUGS);
    const c = String(catUrl).toLowerCase().trim();
    if (permitidas.has(c)) {
      const inpCat = root.querySelector(`input[name="catalogo-categoria"][value="${c}"]`);
      if (inpCat instanceof HTMLInputElement) inpCat.checked = true;
    }
  }

  sincronizarRangoVisual();
  actualizarClasePrecioPanel();
  aplicarVista();
}

/**
 * producto-detalle.html — ficha de un solo producto.
 *
 * URL típica: producto-detalle.html?p=slug-del-producto  y opcional  &c=id-color  para abrir ya en ese color.
 * El slug `p` debe existir como clave en CATALOGO_FICHAS (mismo string que en catalogo-fichas.js).
 */
function configurarFichaProducto() {
  const root = document.querySelector("[data-ficha-producto]"); // wrapper de toda la ficha
  if (!root) return;

  const catalogo = catalogoNovaTech(); // null si no cargó catalogo-fichas.js
  const paramsFicha = new URLSearchParams(window.location.search); // lee ?p= y &c= de la barra de dirección
  const idParam = paramsFicha.get("p");
  const colorParamFicha = paramsFicha.get("c");
  const producto = catalogo && idParam ? catalogo[idParam] : null; // objeto del producto o undefined

  const errEl = root.querySelector("[data-ficha-error]");
  const cuerpo = root.querySelector("[data-ficha-cuerpo]");

  if (!catalogo || !idParam || !producto) {
    // Caso “404” de la demo: sin datos no podemos pintar nada coherente
    if (errEl) errEl.hidden = false;
    if (cuerpo) cuerpo.hidden = true;
    const rel = root.querySelector("[data-ficha-relacionados]");
    if (rel) rel.hidden = true;
    document.title = "Producto no encontrado | NovaTech";
    return;
  }

  if (errEl) errEl.hidden = true;
  if (cuerpo) cuerpo.hidden = false;
  document.title = `${producto.titulo} | NovaTech`;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", `${producto.titulo} — ${producto.descripcion.slice(0, 140)}…`);

  const miga = root.querySelector("[data-ficha-miga-actual]");
  if (miga) miga.textContent = producto.titulo;

  const badgeWrap = root.querySelector("[data-ficha-badge-wrap]");
  const badgeText = root.querySelector("[data-ficha-badge-text]");
  if (badgeWrap && badgeText) {
    if (producto.badge) {
      badgeWrap.hidden = false;
      badgeText.textContent = producto.badge;
    } else {
      badgeWrap.hidden = true;
    }
  }

  const principal = root.querySelector("[data-ficha-img-principal]"); // <img> grande
  const pista = root.querySelector("[data-ficha-miniaturas]"); // fila de thumbs
  const prev = root.querySelector("[data-ficha-gal-prev]");
  const sig = root.querySelector("[data-ficha-gal-sig]");

  // Ponemos primero la URL elegida; el resto son fallbacks por si falta el archivo en disco
  function aplicarImagenPrincipal(src, alt) {
    if (!principal) return;
    const base = urlsImagenProductoCatalogo(producto);
    const orden = src ? [src, ...base.filter((u) => u !== src)] : base;
    if (!orden.length) return;
    enlazarFallbacksImagen(principal, orden, alt || producto.titulo);
  }

  const titulo = root.querySelector("[data-ficha-titulo]");
  const marca = root.querySelector("[data-ficha-marca]");
  const precio = root.querySelector("[data-ficha-precio]");
  const descripcion = root.querySelector("[data-ficha-descripcion]");
  const estrellasWrap = root.querySelector("[data-ficha-estrellas]");
  const stockOk = root.querySelector("[data-ficha-stock-ok]");
  const stockNo = root.querySelector("[data-ficha-stock-no]");

  if (titulo) titulo.textContent = producto.titulo;
  if (marca) marca.textContent = producto.marca;
  if (descripcion) descripcion.textContent = producto.descripcion;

  if (estrellasWrap) {
    const n = Math.min(5, Math.max(0, Number(producto.valoracion) || 0));
    estrellasWrap.setAttribute("aria-label", `Calificación ${n} de 5`);
    estrellasWrap.innerHTML = renderEstrellasHtml(producto.valoracion);
  }

  const cantidadInp = root.querySelector("[data-ficha-cantidad]");
  const btnAgregar = root.querySelector("[data-ficha-agregar-carrito]");

  // Cada radio “almacenamiento” puede sumar precio (adicionalPrecio en datos enriquecidos)
  function actualizarPrecioSegunAlmacenamiento() {
    const r = root.querySelector('input[name="ficha-storage"]:checked');
    const idAlm = r && r.value ? r.value : producto.almacenamiento && producto.almacenamiento[0] ? producto.almacenamiento[0].id : "";
    const n = precioNumericoPorAlmacenId(producto, idAlm);
    if (precio) precio.textContent = formatoPrecioCOPesos(n);
  }

  // stock === false en datos → mensaje “agotado” y botón desactivado
  function aplicarEstadoStockFicha() {
    const ok = producto.stock !== false;
    if (stockOk) stockOk.hidden = !ok;
    if (stockNo) stockNo.hidden = ok;
    if (cantidadInp) {
      cantidadInp.disabled = !ok;
      cantidadInp.setAttribute("aria-disabled", ok ? "false" : "true");
    }
    configurarBotonCarritoSegunStock(btnAgregar, ok, "Agregar al carrito");
  }

  const bloqueColores = root.querySelector("[data-ficha-bloque-colores]");
  const coloresHost = root.querySelector("[data-ficha-colores]");
  const colores = producto.colores || [];

  // Colores: creamos radios en JS para no duplicar 15 productos a mano en el HTML
  if (bloqueColores && coloresHost) {
    bloqueColores.hidden = colores.length <= 1;
    coloresHost.innerHTML = "";
    colores.forEach((c, idx) => {
      const lab = document.createElement("label");
      lab.className = "ficha-swatch";
      const inp = document.createElement("input");
      inp.type = "radio";
      inp.name = "ficha-color";
      inp.value = c.id;
      if (idx === 0) inp.checked = true;
      const circ = document.createElement("span");
      circ.className = "ficha-swatch__circulo";
      circ.setAttribute("data-swatch", c.swatch);
      circ.title = c.etiqueta;
      const vh = document.createElement("span");
      vh.className = "visually-hidden";
      vh.textContent = c.etiqueta;
      lab.appendChild(inp);
      lab.appendChild(circ);
      lab.appendChild(vh);
      coloresHost.appendChild(lab);
    });
  }

  const bloqueAlm = root.querySelector("[data-ficha-bloque-almacenamiento]");
  const almHost = root.querySelector("[data-ficha-almacenamiento]");
  const alms = producto.almacenamiento || [];

  if (bloqueAlm && almHost) {
    bloqueAlm.hidden = alms.length === 0; // si el producto no define almacenamientos, ocultamos el bloque
    almHost.innerHTML = "";
    alms.forEach((a, idx) => {
      const lab = document.createElement("label");
      lab.className = "ficha-pill";
      const inp = document.createElement("input");
      inp.type = "radio";
      inp.name = "ficha-storage";
      inp.value = a.id;
      if (idx === 0) inp.checked = true;
      const sp = document.createElement("span");
      sp.textContent = a.etiqueta;
      lab.appendChild(inp);
      lab.appendChild(sp);
      almHost.appendChild(lab);
    });
    actualizarPrecioSegunAlmacenamiento();
  } else if (precio) {
    precio.textContent = formatoPrecioCOPesos(precioNumericoCatalogo(producto));
  }

  aplicarEstadoStockFicha();

  root.addEventListener("change", (e) => {
    const t = e.target;
    if (t instanceof HTMLInputElement && t.name === "ficha-storage") actualizarPrecioSegunAlmacenamiento();
  });

  // Unifica imagen grande + borde en thumbs + radio de color marcado
  function seleccionarColorPorIndice(i) {
    const c = colores[i];
    if (!c) return;
    aplicarImagenPrincipal(c.imagen, `${producto.titulo} — ${c.etiqueta}`);
    const thumbs = pista ? pista.querySelectorAll("[data-ficha-thumb]") : [];
    thumbs.forEach((t, j) => {
      const on = j === i;
      t.classList.toggle("ficha-galeria__thumb--activa", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    const radios = root.querySelectorAll('input[name="ficha-color"]');
    radios.forEach((r) => {
      r.checked = r.value === c.id;
    });
  }

  if (pista) {
    pista.innerHTML = "";
    colores.forEach((c, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ficha-galeria__thumb" + (idx === 0 ? " ficha-galeria__thumb--activa" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      btn.setAttribute("aria-label", c.etiqueta);
      btn.dataset.fichaThumb = "";
      const im = document.createElement("img");
      im.alt = "";
      im.width = 80;
      im.height = 80;
      im.loading = "lazy";
      im.decoding = "async";
      enlazarFallbacksImagen(im, urlsImagenConPreferida(producto, c.imagen), "");
      btn.appendChild(im);
      btn.addEventListener("click", () => seleccionarColorPorIndice(idx));
      pista.appendChild(btn);
    });
  }

  let indiceColorInicial = 0;
  if (colorParamFicha && colores.length) {
    const ix = colores.findIndex((c) => c.id === colorParamFicha); // ?c= debe coincidir con c.id en la ficha
    if (ix >= 0) indiceColorInicial = ix;
  }
  if (colores.length) seleccionarColorPorIndice(indiceColorInicial);

  if (coloresHost) coloresHost.addEventListener("change", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement) || t.name !== "ficha-color") return;
    const i = colores.findIndex((c) => c.id === t.value);
    if (i >= 0) seleccionarColorPorIndice(i);
  });

  if (pista && prev && sig) {
    const paso = () => Math.min(Math.max(pista.clientWidth * 0.75, 120), 220);
    prev.addEventListener("click", () => pista.scrollBy({ left: -paso(), behavior: "smooth" }));
    sig.addEventListener("click", () => pista.scrollBy({ left: paso(), behavior: "smooth" }));
  }

  const relGrid = root.querySelector("[data-ficha-relacionados-grid]");
  const relSec = root.querySelector("[data-ficha-relacionados]");
  /* Relacionados: misma categoría primero, luego el resto; máximo 6; mini-tarjetas compactas */
  if (producto.sinRelacionados === true) {
    if (relSec) relSec.hidden = true;
  } else if (relGrid && catalogo) {
    if (relSec) relSec.hidden = false;
    const candidato = (k) => {
      const q = catalogo[k];
      return q && q.ocultarEnCatalogo !== true;
    };
    const keys = Object.keys(catalogo).filter((k) => !k.startsWith("__"));
    const mismaCat = keys.filter((k) => k !== idParam && candidato(k) && catalogo[k].categoria === producto.categoria);
    const resto = keys.filter((k) => k !== idParam && candidato(k));
    const ids = [...new Set([...mismaCat, ...resto])].slice(0, 6);
    relGrid.innerHTML = "";
    ids.forEach((kid) => {
      const p = catalogo[kid];
      const { href, urlsFoto } = enlaceYUrlsPrimeraVistaCatalogo(kid, p);
      const tituloEsc = escaparTextoHtml(p.titulo);

      const art = document.createElement("article");
      art.className = "tarjeta-producto tarjeta-producto--compacta";
      art.innerHTML = innerHtmlTarjetaProductoBasica({
        href,
        tituloEsc,
        precioEsc: escaparTextoHtml(etiquetaPrecioListadoProducto(p)),
        valoracion: p.valoracion,
        ariaEstrellas: "Valoración",
        imgLoading: "eager",
      });
      relGrid.appendChild(art);
      finalizarTarjetaProductoDom(art, urlsFoto, p.titulo, p.stock !== false);
    });
  } else if (relSec) {
    relSec.hidden = false;
  }
}

/** Compara rutas de imagen sin `./` y en minúsculas para deduplicar variantes de color con el mismo archivo. */
function normalizarRutaImagenCatalogo(u) {
  if (!u || typeof u !== "string") return "";
  return u.replace(/^\.\//, "").trim().toLowerCase();
}

/** Heurística: qué variante de color “explica mejor” el nombre de archivo (id/etiqueta en la ruta). */
function puntajeColorCoincideRuta(c, pathNorm) {
  const id = String(c.id || "")
    .toLowerCase()
    .replace(/_/g, "-");
  let score = 0;
  if (id && pathNorm.includes(id)) score += 20;
  id.split("-")
    .filter((seg) => seg.length >= 2)
    .forEach((seg) => {
      if (pathNorm.includes(seg)) score += 3;
    });
  const et = String(c.etiqueta || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-");
  if (et.length >= 3 && pathNorm.includes(et)) score += 2;
  return score;
}

/** Si varias variantes comparten PNG, se deja una representativa para no repetir tarjetas idénticas en el listado. */
function elegirMejorColorMismaImagen(grupo) {
  const pathNorm = normalizarRutaImagenCatalogo(grupo[0].imagen);
  let mejor = grupo[0];
  let maxS = puntajeColorCoincideRuta(mejor, pathNorm);
  for (let i = 1; i < grupo.length; i += 1) {
    const s = puntajeColorCoincideRuta(grupo[i], pathNorm);
    if (s > maxS) {
      maxS = s;
      mejor = grupo[i];
    }
  }
  return mejor;
}

/**
 * Quita variantes que no aportan foto distinta: URLs repetidas en `colores[]`.
 * Si `imagenDefault` comparte archivo con una variante y hay otras fotos distintas, se conserva
 * una variante con esa ruta para que no desaparezca del listado.
 */
function sanitizarColoresImagenesDuplicadasEnCatalogo() {
  const cat = catalogoNovaTech();
  if (!cat) return;

  Object.keys(cat).forEach((slug) => {
    const p = cat[slug];
    if (!p || !Array.isArray(p.colores) || p.colores.length === 0) return;

    const orig = p.colores.slice();
    let cols = orig.slice();
    const defNorm = normalizarRutaImagenCatalogo(p.imagenDefault);
    const hayOtraQueNoEsDefault = cols.some((c) => {
      const n = normalizarRutaImagenCatalogo(c.imagen);
      return n !== "" && n !== defNorm;
    });

    /* Si `imagenDefault` reutiliza la misma ruta que una variante (sin PNG “genérico” en disco),
     * antes se eliminaban todas esas variantes y desaparecían del listado; conservamos una. */
    if (hayOtraQueNoEsDefault && cols.length > 1) {
      const others = cols.filter((c) => normalizarRutaImagenCatalogo(c.imagen) !== defNorm);
      const sameAsDef = cols.filter((c) => normalizarRutaImagenCatalogo(c.imagen) === defNorm);
      if (sameAsDef.length && others.length) {
        cols = [...others, sameAsDef[0]];
      } else {
        cols = cols.filter((c) => normalizarRutaImagenCatalogo(c.imagen) !== defNorm);
      }
    }

    if (cols.length === 0) {
      cols = [orig[0]];
    }

    const porUrl = new Map();
    cols.forEach((c) => {
      const k = normalizarRutaImagenCatalogo(c.imagen) || "__sin__";
      if (!porUrl.has(k)) porUrl.set(k, []);
      porUrl.get(k).push(c);
    });

    const dedup = [];
    porUrl.forEach((grupo) => {
      if (grupo.length === 1) dedup.push(grupo[0]);
      else dedup.push(elegirMejorColorMismaImagen(grupo));
    });

    p.colores = dedup.length ? dedup : [orig[0]];
  });
}

/**
 * carrito.html — tabla estática en HTML; este JS solo hace matemáticas y UI reactiva.
 *
 * precioUnit viene en data-precio-unit de cada fila (lo puso a mano el HTML o una plantilla).
 * No hay persistencia: al recargar la página el carrito vuelve al estado del HTML.
 */
function configurarCarritoPagina() {
  const root = document.querySelector("[data-carrito]");
  if (!root) return;

  const tbody = root.querySelector("[data-carrito-cuerpo]"); // <tr> con data-carrito-fila
  const wrapTabla = root.querySelector("[data-carrito-tabla-wrap]");
  const vacioMsg = root.querySelector("[data-carrito-vacio]");
  const subResumen = root.querySelector("[data-carrito-subtotal-resumen]");
  const totalResumen = root.querySelector("[data-carrito-total-resumen]");
  const btnVaciar = root.querySelector("[data-carrito-vaciar]");
  const btnPagar = root.querySelector("[data-carrito-pagar]");
  const selTodos = root.querySelector("[data-carrito-seleccionar-todos]");

  function filas() {
    return tbody ? Array.from(tbody.querySelectorAll("[data-carrito-fila]")) : [];
  }

  function leerCantidadInput(inp) {
    return Math.max(1, Math.min(99, Number.parseInt(String(inp.value), 10) || 1)); // evita 0 o números absurdos
  }

  // El número en la burbuja del header debe coincidir con la cantidad de filas (en esta demo)
  function actualizarBadgeCabecera(n) {
    const t = String(n);
    document.querySelectorAll("[data-carrito-badge-header]").forEach((el) => {
      el.textContent = t;
    });
    document.querySelectorAll('a.accion--con-badge[href*="carrito"]').forEach((a) => {
      const label =
        n === 0 ? "Mi carrito" : n === 1 ? "Mi carrito, 1 producto" : `Mi carrito, ${n} productos`;
      a.setAttribute("aria-label", label);
    });
  }

  function actualizarFila(fila) {
    const unit = Number(fila.dataset.precioUnit) || 0; // COP por unidad (atributo data-precio-unit en el <tr>)
    const inp = fila.querySelector("[data-carrito-qty]");
    if (!inp) return 0;
    let q = leerCantidadInput(inp);
    inp.value = String(q); // normalizamos el input por si pegaron texto raro
    const sub = unit * q;
    const cell = fila.querySelector("[data-carrito-subtotal]");
    if (cell) cell.textContent = formatoPrecioCOPesos(sub);
    return sub; // el total general suma lo que devuelve cada fila
  }

  function recalcularTotales() {
    let sum = 0;
    filas().forEach((f) => {
      sum += actualizarFila(f);
    });
    const fmt = formatoPrecioCOPesos(sum);
    if (subResumen) subResumen.textContent = fmt;
    if (totalResumen) totalResumen.textContent = fmt;
    actualizarBadgeCabecera(filas().length); // en demo: badge = nº de líneas, no suma de cantidades
  }

  // Tras vaciar: ocultar tabla, mostrar mensaje, poner totales en $0
  function aplicarVacioUi() {
    const hay = filas().length > 0;
    if (wrapTabla) wrapTabla.hidden = !hay;
    if (vacioMsg) vacioMsg.hidden = hay;
    if (!hay) {
      if (subResumen) subResumen.textContent = formatoPrecioCOPesos(0);
      if (totalResumen) totalResumen.textContent = formatoPrecioCOPesos(0);
      actualizarBadgeCabecera(0);
      if (selTodos) selTodos.checked = false;
    }
  }

  if (tbody) {
    // Un solo listener en el tbody: delegación de eventos (funciona aunque no existan filas dinámicas nuevas aquí)
    tbody.addEventListener("click", (e) => {
      const fila = e.target.closest("[data-carrito-fila]");
      if (!fila) return;
      const inp = fila.querySelector("[data-carrito-qty]");
      if (!inp) return;
      if (e.target.closest("[data-carrito-menos]")) {
        inp.value = String(Math.max(1, leerCantidadInput(inp) - 1));
        recalcularTotales();
      } else if (e.target.closest("[data-carrito-mas]")) {
        inp.value = String(Math.min(99, leerCantidadInput(inp) + 1));
        recalcularTotales();
      }
    });
    tbody.addEventListener("input", (e) => {
      if (e.target.matches("[data-carrito-qty]")) recalcularTotales(); // mientras escribe en el input
    });
    tbody.addEventListener("change", (e) => {
      if (e.target.matches("[data-carrito-qty]")) recalcularTotales(); // al salir del campo (pegar, flechas…)
      if (e.target.matches(".carrito-tabla__check") && selTodos) {
        const checks = root.querySelectorAll(".carrito-tabla__check");
        if (checks.length === 0) return;
        const arr = Array.from(checks);
        const allOn = arr.every((c) => c.checked);
        const allOff = arr.every((c) => !c.checked);
        selTodos.checked = allOn;
        selTodos.indeterminate = !allOn && !allOff;
      }
    });
  }

  if (selTodos) {
    selTodos.addEventListener("change", () => {
      selTodos.indeterminate = false;
      root.querySelectorAll(".carrito-tabla__check").forEach((cb) => {
        cb.checked = selTodos.checked;
      });
    });
  }

  if (btnVaciar) {
    btnVaciar.addEventListener("click", () => {
      if (tbody) tbody.innerHTML = "";
      aplicarVacioUi();
    });
  }

  if (btnPagar) {
    btnPagar.addEventListener("click", () => {
      if (filas().length === 0) return;
      window.alert("Demo: aquí iría el proceso de pago (pasarela o checkout).");
    });
  }

  recalcularTotales();
}

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * ARRANQUE — se ejecuta en TODAS las páginas que incluyen app.js
 * ═══════════════════════════════════════════════════════════════════════════
 */

pintarMenuCuentaSegunSesion(); // enlaces Invitado vs Mi cuenta en header/drawer

sanitizarColoresImagenesDuplicadasEnCatalogo(); // quita colores repetidos por misma imagen (antes de listar/ficha)
enriquecerCatalogoNovaTech(); // añade stock simulado y sobrecargas de precio (una sola vez por carga)

configurarMenuCuenta(); // clic fuera / teclado del desplegable “Mi cuenta” (escritorio)
configurarMenuMovil(); // hamburguesa, drawer, foco y aria-hidden
configurarCarrusel(); // hero del index (si existe)
construirCarruselProductosDestacados(); // rellena slides desde catálogo en index
configurarCarruselProductos(); // botones prev/next del carrusel de productos
configurarFiltrosDrawerMovil(); // panel filtros en móvil en productos.html (si existe marcador)
configurarCatalogoProductos(); // productos.html — grid, filtros, orden
configurarFichaProducto(); // producto-detalle.html — ?p= slug
configurarCarritoPagina(); // carrito.html — cantidades y totales
configurarMuestraClaveAuth(); // ojito mostrar contraseña en login/registro
configurarValidacionRegistro(); // mensajes HTML5 / reglas extra en registro
configurarEnvioLoginDemo(); // submit login → sessionStorage → redirección
rellenarSidebarCuenta(); // saludo en páginas de “Mi cuenta”
configurarPaginaEditarPerfil(); // editar-perfil.html
configurarPaginaDirecciones(); // direcciones
configurarPaginaPedidos(); // pedidos / historial si aplica
