/* Cuentas del cotizador de cámaras. El mismo archivo lo usan gnet.com.ar y satell.com.ar, en la página
 * y en el servidor que manda el presupuesto por email, así los números son siempre los mismos.
 *
 * cfg = { P: precios, RANGO, CONFIGURACION, RECARGO_NEGOCIO, REDONDEO, NEGOCIOS: [lugares con recargo] }
 * sel = { lugar, tipo: "bateria" | "wifi" | "cableada", ubic, cant, metros }
 */
(function (root) {
  "use strict";

  var TIPO_TXT = { bateria: "inalámbricas a pilas", wifi: "WiFi con enchufe", cableada: "cableadas con grabador" };
  var METROS = { wifi: [5, 10, 20, 30], cableada: [10, 20, 30, 50] };
  var MAX_CAMARAS = 32;

  function lineasBase(sel, cfg) {
    var P = cfg.P, n = sel.cant, pl = n > 1 ? "s" : "";
    if (sel.tipo === "bateria") {
      var instB = n * P.instalacionBateria;
      return [
        { concepto: n + " cámara" + pl + " inalámbrica" + pl + " a pilas", monto: n * P.camaraBateria },
        { concepto: "Instalación", monto: instB },
        { concepto: "Configuración de las cámaras, la app y tu cuenta", monto: instB * cfg.CONFIGURACION, bonificado: true }
      ];
    }
    if (sel.tipo === "wifi") {
      var mw = sel.metros || 10, instW = n * P.instalacionWifi;
      return [
        { concepto: n + " cámara" + pl + " WiFi con tarjeta SD de 64 GB", monto: n * P.camaraWifi },
        { concepto: "Cable de energía (~" + mw + " m por cámara)", monto: n * mw * P.cableEnergiaMetro },
        { concepto: "Instalación, llevando la energía a cada cámara", monto: instW },
        { concepto: "Configuración de las cámaras, la app y tu cuenta", monto: instW * cfg.CONFIGURACION, bonificado: true }
      ];
    }
    var m = sel.metros || 20, instC = n * P.instalacionCableada;
    // Un solo grabador del tamaño justo: 4, 8, 16 o 32 canales. El de 32 lleva dos discos.
    var can = n <= 4 ? 4 : n <= 8 ? 8 : n <= 16 ? 16 : 32, discos = can === 32 ? 2 : 1;
    var grab = { 4: P.dvr4, 8: P.dvr8, 16: P.dvr16, 32: P.dvr32 }[can] + (can === 4 ? P.ssd512 : P.ssd1tb) * discos;
    var discoTxt = can === 4 ? "disco SSD de 512 GB" : discos === 2 ? "2 discos SSD de 1 TB" : "disco SSD de 1 TB";
    return [
      { concepto: n + " cámara" + pl + " HD", monto: n * P.camaraCableada },
      { concepto: "Grabador de " + can + " canales con " + discoTxt, monto: grab },
      { concepto: "Cable y materiales (~" + m + " m por cámara)", monto: n * (m * P.cableMetro + P.materialesPorCamara) },
      { concepto: "Instalación", monto: instC },
      { concepto: "Configuración del grabador, la app y tu cuenta", monto: instC * cfg.CONFIGURACION, bonificado: true }
    ];
  }

  // Líneas con el recargo de negocio y montos redondeados para arriba; total y "hasta".
  function calcular(sel, cfg) {
    var arriba = function (n) { return Math.ceil(n / cfg.REDONDEO) * cfg.REDONDEO; };
    var f = (cfg.NEGOCIOS || []).indexOf(sel.lugar) >= 0 ? cfg.RECARGO_NEGOCIO : 1;
    var lineas = lineasBase(sel, cfg).map(function (l) { return { concepto: l.concepto, monto: arriba(l.monto * f), bonificado: !!l.bonificado }; });
    var total = lineas.reduce(function (t, l) { return t + (l.bonificado ? 0 : l.monto); }, 0);
    return { lineas: lineas, total: total, totalHasta: arriba(total * cfg.RANGO) };
  }

  function detalle(sel) {
    var m = sel.metros || (sel.tipo === "wifi" ? 10 : 20);
    return sel.cant + " cámara" + (sel.cant > 1 ? "s" : "") + " " + TIPO_TXT[sel.tipo] + ", " + String(sel.ubic || "").toLowerCase() + ", con instalación." +
      (sel.tipo === "cableada" ? " Cable estimado: ~" + m + " m por cámara." : sel.tipo === "wifi" ? " Cable de energía estimado: ~" + m + " m por cámara." : "");
  }

  // Revisa lo que llega del formulario (en el servidor no se confía en nada de lo que manda la página).
  var limpio = function (v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max); };
  function revisar(body, cfg) {
    var b = body || {};
    var sel = { lugar: limpio(b.lugar, 40), tipo: limpio(b.tipo, 10), ubic: limpio(b.ubic, 20), cant: Math.floor(Number(b.cant)), metros: Number(b.metros) || null };
    var cliente = { nombre: limpio(b.nombre, 80), whatsapp: limpio(b.whatsapp, 30), email: limpio(b.email, 120).toLowerCase(), direccion: limpio(b.direccion, 120) };
    if ((cfg.LUGARES || []).indexOf(sel.lugar) < 0) return { error: "lugar" };
    if (!TIPO_TXT[sel.tipo]) return { error: "tipo" };
    if (["Adentro", "Afuera", "Adentro y afuera"].indexOf(sel.ubic) < 0) return { error: "ubic" };
    if (!(sel.cant >= 1 && sel.cant <= MAX_CAMARAS)) return { error: "cant" };
    if (METROS[sel.tipo] && METROS[sel.tipo].indexOf(sel.metros) < 0) return { error: "metros" };
    if (sel.tipo === "bateria") sel.metros = null;
    if (cliente.nombre.length < 2) return { error: "nombre" };
    if (cliente.whatsapp.replace(/\D/g, "").length < 8) return { error: "whatsapp" };
    if (!emailValido(cliente.email)) return { error: "email" };
    if (cliente.direccion.length < 3) return { error: "direccion" };
    return { sel: sel, cliente: cliente };
  }
  function emailValido(e) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(e || "").trim()); }

  var cotizacion = { calcular: calcular, detalle: detalle, revisar: revisar, emailValido: emailValido, TIPO_TXT: TIPO_TXT, METROS: METROS, MAX_CAMARAS: MAX_CAMARAS };
  if (typeof module === "object" && module.exports) module.exports = cotizacion;
  else root.cotizacion = cotizacion;
})(typeof window !== "undefined" ? window : this);
