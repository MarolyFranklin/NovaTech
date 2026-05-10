/**
 * NovaTech — capa de persistencia en el navegador (localStorage + sessionStorage).
 * Simula backend: usuarios, perfil, direcciones, carrito por usuario, pedidos.
 * Expone un único objeto global `window.NovaTechStore` para que app.js lo consuma.
 */
(function () {
  "use strict";

  var LS_APP = "novatechAppDatosV1";
  var SS_SESION = "novatechSesionActivaV1";
  var SS_CARRITO_INVITADO = "novatechCarritoInvitadoV1";

  /** Usuario inicial solicitado (correo + contraseña de ejemplo). */
  var USUARIO_SEMILLA = {
    email: "maroly@gmail.com",
    password: "12345",
    nombreCompleto: "Maroly Usuario",
  };

  function normalizarEmail(email) {
    return String(email || "")
      .trim()
      .toLowerCase();
  }

  function leerJson(clave, porDefecto) {
    try {
      var raw = localStorage.getItem(clave);
      if (!raw) return porDefecto;
      return JSON.parse(raw);
    } catch (e) {
      console.warn("NovaTechStore: JSON inválido en", clave, e);
      return porDefecto;
    }
  }

  function guardarJson(clave, valor) {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch (e) {
      console.error("NovaTechStore: no se pudo guardar", clave, e);
      window.alert("No se pudo guardar en el almacenamiento local (posiblemente lleno).");
    }
  }

  /**
   * Estructura central en localStorage:
   * { usuarios: { emailNorm: { password, nombreCompleto, semilla? } }, ... }
   */
  function leerApp() {
    var base = leerJson(LS_APP, null);
    if (!base || typeof base !== "object") {
      base = { version: 1, usuarios: {}, perfiles: {}, direcciones: {}, pedidos: {}, carritos: {} };
    }
    if (!base.usuarios) base.usuarios = {};
    if (!base.perfiles) base.perfiles = {};
    if (!base.direcciones) base.direcciones = {};
    if (!base.pedidos) base.pedidos = {};
    if (!base.carritos) base.carritos = {};
    return base;
  }

  function guardarApp(app) {
    guardarJson(LS_APP, app);
  }

  /** Garantiza el usuario demo en el registro local (sin pisar si ya existe). */
  function asegurarUsuarioSemilla(app) {
    var em = normalizarEmail(USUARIO_SEMILLA.email);
    if (!app.usuarios[em]) {
      app.usuarios[em] = {
        password: USUARIO_SEMILLA.password,
        nombreCompleto: USUARIO_SEMILLA.nombreCompleto,
        semilla: true,
      };
      guardarApp(app);
    }
  }

  function leerSesion() {
    try {
      var raw = sessionStorage.getItem(SS_SESION);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.email) return null;
      return { email: normalizarEmail(o.email), nombre: o.nombre || "" };
    } catch (e) {
      return null;
    }
  }

  function escribirSesion(ses) {
    if (!ses) {
      sessionStorage.removeItem(SS_SESION);
      return;
    }
    sessionStorage.setItem(
      SS_SESION,
      JSON.stringify({ email: normalizarEmail(ses.email), nombre: ses.nombre || "" })
    );
  }

  function estaAutenticado() {
    return !!leerSesion();
  }

  function obtenerUsuarioPorEmail(email) {
    var app = leerApp();
    return app.usuarios[normalizarEmail(email)] || null;
  }

  /**
   * Intenta login: valida contraseña contra usuarios locales + semilla.
   * @returns {{ ok: true, email: string, nombre: string } | { ok: false, mensaje: string }}
   */
  function iniciarSesion(email, password) {
    var em = normalizarEmail(email);
    if (!em) return { ok: false, mensaje: "Indica un correo válido." };
    var app = leerApp();
    asegurarUsuarioSemilla(app);
    var u = app.usuarios[em];
    if (!u) return { ok: false, mensaje: "No encontramos una cuenta con ese correo." };
    if (String(u.password) !== String(password)) {
      return { ok: false, mensaje: "La contraseña no es correcta." };
    }
    var nombre = u.nombreCompleto || em.split("@")[0];
    escribirSesion({ email: em, nombre: nombre });
    fusionarCarritoInvitadoAlUsuario(em);
    return { ok: true, email: em, nombre: nombre };
  }

  function cerrarSesion() {
    escribirSesion(null);
  }

  /**
   * Registro: no permite correos duplicados (comparación en minúsculas).
   * @returns {{ ok: true } | { ok: false, mensaje: string }}
   */
  function registrarUsuario(nombreCompleto, email, password) {
    var em = normalizarEmail(email);
    if (!em) return { ok: false, mensaje: "Correo no válido." };
    var app = leerApp();
    asegurarUsuarioSemilla(app);
    if (app.usuarios[em]) {
      return { ok: false, mensaje: "Ya existe una cuenta con ese correo." };
    }
    app.usuarios[em] = {
      password: String(password),
      nombreCompleto: String(nombreCompleto || "").trim() || em.split("@")[0],
    };
    guardarApp(app);
    return { ok: true };
  }

  function perfilPorDefecto(email) {
    var u = obtenerUsuarioPorEmail(email);
    var nombre = u && u.nombreCompleto ? u.nombreCompleto : email.split("@")[0];
    var partes = String(nombre).trim().split(/\s+/);
    return {
      nombre: partes[0] || "",
      apellidos: partes.slice(1).join(" ") || "",
      tipoDoc: "cc",
      numDoc: "",
      fechaNac: "",
      correo: email,
      telefono: "",
      genero: "",
    };
  }

  function obtenerPerfil(email) {
    var em = normalizarEmail(email);
    var app = leerApp();
    var p = app.perfiles[em];
    if (!p) {
      p = perfilPorDefecto(em);
      app.perfiles[em] = p;
      guardarApp(app);
    }
    if (!p.correo) p.correo = em;
    return p;
  }

  function guardarPerfil(email, perfil) {
    var em = normalizarEmail(email);
    var app = leerApp();
    app.perfiles[em] = Object.assign({}, app.perfiles[em] || {}, perfil, { correo: em });
    guardarApp(app);
    /* Mantener nombre de sesión alineado con perfil */
    var ses = leerSesion();
    if (ses && ses.email === em) {
      var nom = [perfil.nombre, perfil.apellidos].filter(Boolean).join(" ").trim();
      if (nom) escribirSesion({ email: em, nombre: nom });
    }
  }

  function obtenerDirecciones(email) {
    var em = normalizarEmail(email);
    var app = leerApp();
    var arr = app.direcciones[em];
    return Array.isArray(arr) ? arr.slice() : [];
  }

  function guardarDirecciones(email, lista) {
    var em = normalizarEmail(email);
    var app = leerApp();
    app.direcciones[em] = lista.slice();
    guardarApp(app);
  }

  function obtenerPedidos(email) {
    var em = normalizarEmail(email);
    var app = leerApp();
    var arr = app.pedidos[em];
    return Array.isArray(arr) ? arr.slice() : [];
  }

  function guardarPedidos(email, lista) {
    var em = normalizarEmail(email);
    var app = leerApp();
    app.pedidos[em] = lista.slice();
    guardarApp(app);
  }

  function agregarPedido(email, pedido) {
    var lista = obtenerPedidos(email);
    lista.unshift(pedido);
    guardarPedidos(email, lista);
  }

  /** Intervalo de avance simulado del envío (5 horas por etapa). */
  var HORAS_POR_ETAPA = 5;
  var MS_ETAPA = HORAS_POR_ETAPA * 60 * 60 * 1000;

  var ETIQUETAS_ETAPA = [
    "Confirmado",
    "En preparación",
    "Despachado",
    "En reparto",
    "Entregado",
  ];

  /**
   * Devuelve índice de etapa actual 0..4 según tiempo transcurrido desde creadoEn.
   */
  function etapaActualPedido(creadoEn) {
    var t0 = Number(creadoEn) || 0;
    if (!t0) return 0;
    var pasos = Math.floor((Date.now() - t0) / MS_ETAPA);
    return Math.min(4, Math.max(0, pasos));
  }

  function pedidoEsEntregado(p) {
    return etapaActualPedido(p.creadoEn) >= 4;
  }

  function obtenerCarrito(email) {
    if (!email) {
      return leerCarritoInvitado();
    }
    var em = normalizarEmail(email);
    var app = leerApp();
    var arr = app.carritos[em];
    return Array.isArray(arr) ? arr.slice() : [];
  }

  function guardarCarrito(email, lineas) {
    if (!email) {
      escribirCarritoInvitado(lineas);
      return;
    }
    var em = normalizarEmail(email);
    var app = leerApp();
    app.carritos[em] = lineas.slice();
    guardarApp(app);
  }

  function vaciarCarrito(email) {
    guardarCarrito(email, []);
  }

  function leerCarritoInvitado() {
    try {
      var raw = sessionStorage.getItem(SS_CARRITO_INVITADO);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function escribirCarritoInvitado(lineas) {
    sessionStorage.setItem(SS_CARRITO_INVITADO, JSON.stringify(lineas.slice()));
  }

  function fusionarCarritoInvitadoAlUsuario(emailEm) {
    var guest = leerCarritoInvitado();
    if (!guest.length) return;
    var user = obtenerCarrito(emailEm);
    var map = new Map();
    function clave(l) {
      return [l.slug, l.colorId || "", l.storageId || ""].join("|");
    }
    user.forEach(function (l) {
      map.set(clave(l), Object.assign({}, l));
    });
    guest.forEach(function (l) {
      var k = clave(l);
      if (map.has(k)) {
        var ex = map.get(k);
        ex.qty = Math.min(99, (Number(ex.qty) || 0) + (Number(l.qty) || 0));
      } else {
        map.set(k, Object.assign({}, l));
      }
    });
    guardarCarrito(emailEm, Array.from(map.values()));
    sessionStorage.removeItem(SS_CARRITO_INVITADO);
  }

  function contarItemsCarrito(email) {
    var lineas = obtenerCarrito(email);
    return lineas.reduce(function (acc, l) {
      return acc + (Number(l.qty) || 0);
    }, 0);
  }

  function emailSesion() {
    var s = leerSesion();
    return s ? s.email : "";
  }

  function nombreSesion() {
    var s = leerSesion();
    return s ? s.nombre || s.email : "";
  }

  /** Inicialización: asegura JSON base y usuario semilla. */
  function init() {
    var app = leerApp();
    asegurarUsuarioSemilla(app);
  }

  window.NovaTechStore = {
    init: init,
    normalizarEmail: normalizarEmail,
    estaAutenticado: estaAutenticado,
    leerSesion: leerSesion,
    escribirSesion: escribirSesion,
    iniciarSesion: iniciarSesion,
    cerrarSesion: cerrarSesion,
    registrarUsuario: registrarUsuario,
    obtenerUsuarioPorEmail: obtenerUsuarioPorEmail,
    obtenerPerfil: obtenerPerfil,
    guardarPerfil: guardarPerfil,
    obtenerDirecciones: obtenerDirecciones,
    guardarDirecciones: guardarDirecciones,
    obtenerPedidos: obtenerPedidos,
    agregarPedido: agregarPedido,
    obtenerCarrito: obtenerCarrito,
    guardarCarrito: guardarCarrito,
    vaciarCarrito: vaciarCarrito,
    contarItemsCarrito: contarItemsCarrito,
    emailSesion: emailSesion,
    nombreSesion: nombreSesion,
    etapaActualPedido: etapaActualPedido,
    pedidoEsEntregado: pedidoEsEntregado,
    ETIQUETAS_ETAPA: ETIQUETAS_ETAPA,
    MS_ETAPA: MS_ETAPA,
    fusionarCarritoInvitadoAlUsuario: fusionarCarritoInvitadoAlUsuario,
  };

  init();
})();
