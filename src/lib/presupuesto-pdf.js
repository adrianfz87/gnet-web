/* Presupuesto en PDF del cotizador de cámaras. El mismo archivo lo usan gnet.com.ar y satell.com.ar.
 *
 * presupuestoPDF(jsPDF, datos) arma una hoja A4 y devuelve el documento (doc.save(nombre) lo descarga).
 * datos = {
 *   empresa: { marca, razon, cuit, iva, direccion, whatsapp, web, color: [r, g, b], logo: { data, w, h } },
 *   numero, fecha (Date), vigenciaDias,
 *   cliente: { nombre, whatsapp, email, direccion }, lugar, detalle,
 *   lineas: [{ concepto, monto, bonificado }], total, totalHasta, adelanto (0.6), notas: [texto], origen
 * }
 * Los montos llegan ya redondeados. Helvetica de jsPDF cubre los acentos y la ñ.
 */
(function (root) {
  "use strict";

  var pesos = function (n) { return "$ " + Math.round(n).toLocaleString("es-AR"); };
  var dosDig = function (n) { return (n < 10 ? "0" : "") + n; };
  var fechaTxt = function (d) { return dosDig(d.getDate()) + "/" + dosDig(d.getMonth() + 1) + "/" + d.getFullYear(); };

  function presupuestoPDF(jsPDF, d) {
    var doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
    var W = 210, M = 18, X2 = W - M, y = 18;
    var c = d.empresa.color || [20, 20, 20];
    var tinta = [22, 30, 34], gris = [95, 105, 110], linea = [222, 226, 228];
    var vence = new Date(d.fecha.getTime());
    vence.setDate(vence.getDate() + (d.vigenciaDias || 10));

    var color = function (rgb) { doc.setTextColor(rgb[0], rgb[1], rgb[2]); };
    var texto = function (t, x, yy, op) { doc.text(String(t), x, yy, op || {}); };
    var regla = function (yy, rgb, grosor) { doc.setDrawColor((rgb || linea)[0], (rgb || linea)[1], (rgb || linea)[2]); doc.setLineWidth(grosor || 0.3); doc.line(M, yy, X2, yy); };
    var parrafo = function (t, x, yy, ancho, alto) {
      var partes = doc.splitTextToSize(String(t), ancho);
      doc.text(partes, x, yy);
      return yy + partes.length * (alto || 5);
    };
    var saltoSiHaceFalta = function (lugar) {
      if (y + lugar < 282) return;
      doc.addPage(); y = 20;
    };

    // Encabezado: logo y datos de la empresa a la izquierda; número y fechas a la derecha.
    if (d.empresa.logo && d.empresa.logo.data) {
      var lh = d.empresa.logo.h / d.empresa.logo.w > 0.4 ? 18 : 10;
      var lw = lh * d.empresa.logo.w / d.empresa.logo.h;
      doc.addImage(d.empresa.logo.data, "PNG", M, y - 4, lw, lh);
      y += lh;
    } else {
      doc.setFont("helvetica", "bold"); doc.setFontSize(20); color(c); texto(d.empresa.marca, M, y + 4); y += 10;
    }
    doc.setFont("helvetica", "normal"); doc.setFontSize(9); color(gris);
    var datosEmpresa = [
      d.empresa.razon,
      [d.empresa.cuit ? "CUIT " + d.empresa.cuit : "", d.empresa.iva || ""].filter(Boolean).join("  ·  "),
      d.empresa.direccion,
      ["WhatsApp " + d.empresa.whatsapp, d.empresa.web].filter(Boolean).join("  ·  ")
    ].filter(Boolean);
    var yEmp = y + 1;
    datosEmpresa.forEach(function (l) { texto(l, M, yEmp); yEmp += 4.4; });

    doc.setFont("helvetica", "bold"); doc.setFontSize(18); color(tinta);
    texto("Presupuesto", X2, 20, { align: "right" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); color(gris);
    texto("N° " + d.numero, X2, 27, { align: "right" });
    texto("Fecha: " + fechaTxt(d.fecha), X2, 32, { align: "right" });
    doc.setFont("helvetica", "bold"); color(c);
    texto("Válido hasta el " + fechaTxt(vence), X2, 37, { align: "right" });

    y = Math.max(yEmp, 42) + 3;
    regla(y, c, 0.8);
    y += 9;

    // Cliente y lo que se cotiza.
    doc.setFontSize(9); doc.setFont("helvetica", "normal"); color(gris);
    texto("Para", M, y); texto("Qué se cotiza", 112, y);
    y += 5.5;
    doc.setFontSize(11); color(tinta);
    var yc = y;
    doc.setFont("helvetica", "bold"); texto(d.cliente.nombre, M, yc); yc += 5.2;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10);
    texto("WhatsApp " + d.cliente.whatsapp, M, yc); yc += 5;
    if (d.cliente.email) { texto(d.cliente.email, M, yc); yc += 5; }
    if (d.cliente.direccion) { yc = parrafo(d.cliente.direccion, M, yc, 88, 5); }
    var yq = parrafo(d.detalle, 112, y, X2 - 112, 5);
    if (d.lugar) { color(gris); texto("Lugar: " + d.lugar, 112, yq); yq += 5; }
    y = Math.max(yc, yq) + 6;

    // Detalle.
    regla(y - 1);
    doc.setFontSize(9); color(gris); doc.setFont("helvetica", "normal");
    texto("Detalle", M, y + 4.5); texto("Importe", X2, y + 4.5, { align: "right" });
    y += 8;
    regla(y);
    y += 6.5;
    doc.setFontSize(10.5);
    d.lineas.forEach(function (l) {
      saltoSiHaceFalta(12);
      color(tinta); doc.setFont("helvetica", "normal");
      var fin = parrafo(l.concepto, M, y, 120, 5);
      if (l.bonificado) {
        doc.setFont("helvetica", "bold"); color(c);
        texto("Bonificado", X2, y, { align: "right" });
        doc.setFont("helvetica", "normal"); color(gris);
        var tachado = pesos(l.monto), tx = X2 - doc.getTextWidth("Bonificado") - 5;
        texto(tachado, tx, y, { align: "right" });
        doc.setDrawColor(gris[0], gris[1], gris[2]); doc.setLineWidth(0.3);
        doc.line(tx - doc.getTextWidth(tachado), y - 1.4, tx, y - 1.4);
      } else {
        doc.setFont("helvetica", "bold");
        texto(pesos(l.monto), X2, y, { align: "right" });
      }
      y = fin + 2.2;
      regla(y - 3.2);
      y += 2.6;
    });

    // Total.
    saltoSiHaceFalta(30);
    y += 2;
    doc.setFillColor(244, 246, 247);
    doc.roundedRect(M, y, X2 - M, 22, 2, 2, "F");
    doc.setFontSize(10); doc.setFont("helvetica", "normal"); color(gris);
    texto("Total estimado, IVA incluido", M + 6, y + 8.5);
    doc.setFontSize(9); texto("El precio final se confirma en la visita", M + 6, y + 14.5);
    doc.setFontSize(17); doc.setFont("helvetica", "bold"); color(tinta);
    texto(pesos(d.total) + "  a  " + pesos(d.totalHasta), X2 - 6, y + 13.5, { align: "right" });
    y += 31;

    // Forma de pago.
    var ad = d.adelanto || 0.6;
    saltoSiHaceFalta(26);
    doc.setFontSize(12); doc.setFont("helvetica", "bold"); color(tinta);
    texto("Forma de pago", M, y); y += 6.5;
    doc.setFontSize(10); doc.setFont("helvetica", "normal");
    y = parrafo(Math.round(ad * 100) + " % de adelanto al confirmar el trabajo después de la visita, para reservar los equipos y la fecha de instalación. Con este estimado, entre " +
      pesos(d.total * ad) + " y " + pesos(d.totalHasta * ad) + ".", M, y, X2 - M, 5);
    y = parrafo("El " + Math.round((1 - ad) * 100) + " % restante, al terminar la instalación y dejar todo funcionando.", M, y + 1.5, X2 - M, 5);
    y += 6;

    // Condiciones.
    saltoSiHaceFalta(30);
    doc.setFontSize(12); doc.setFont("helvetica", "bold"); color(tinta);
    texto("Condiciones", M, y); y += 6.5;
    doc.setFontSize(9.5); doc.setFont("helvetica", "normal"); color([55, 65, 70]);
    (d.notas || []).forEach(function (n) {
      saltoSiHaceFalta(10);
      texto("•", M, y);
      y = parrafo(n, M + 4, y, X2 - M - 4, 4.6) + 1.6;
    });

    // Pie.
    var pie = 284;
    doc.setPage(doc.getNumberOfPages());
    regla(pie - 6);
    doc.setFontSize(9); doc.setFont("helvetica", "normal"); color(gris);
    texto("Para aceptarlo o coordinar la visita, escribinos por WhatsApp al " + d.empresa.whatsapp + ".", M, pie - 1);
    if (d.origen) texto(d.origen, X2, pie - 1, { align: "right" });
    return doc;
  }

  // Datos que se repiten en las dos webs.
  presupuestoPDF.numero = function (fecha) {
    var f = fecha || new Date();
    return dosDig(f.getDate()) + dosDig(f.getMonth() + 1) + String(f.getFullYear()).slice(2) + "-" + String(Math.floor(1000 + Math.random() * 9000));
  };
  presupuestoPDF.notas = function (dias, vence, tipo) {
    return [
      "Vale " + dias + " días corridos, hasta el " + fechaTxt(vence) + ". Después, los precios se revisan.",
      "Todos los precios están en pesos argentinos y tienen el IVA incluido.",
      "Es un precio estimado. Se confirma en una visita sin cargo: si en el lugar hay algo distinto, te avisamos antes de hacer nada.",
      "Incluye los arreglos eléctricos necesarios para que todo funcione: armado de fichas, tomas y conexiones para las cámaras" + (tipo === "cableada" ? " y el grabador." : "."),
      "La configuración " + (tipo === "cableada" ? "del grabador" : "de las cámaras") + ", la app y tu cuenta va bonificada."
    ];
  };
  // Arma los datos del PDF a partir de la configuración de la web y la cotización (página y servidor).
  presupuestoPDF.datos = function (cfg, calc, sel, cliente, numero, fecha, logo, detalleTxt) {
    var E = cfg.EMPRESA;
    return {
      empresa: { marca: E.marca, razon: E.razon, cuit: E.cuit, iva: E.iva, direccion: E.direccion, whatsapp: E.whatsapp, web: E.web, color: E.color, logo: logo },
      numero: numero, fecha: fecha, vigenciaDias: cfg.VIGENCIA_DIAS,
      cliente: cliente, lugar: sel.lugar, detalle: detalleTxt,
      lineas: calc.lineas, total: calc.total, totalHasta: calc.totalHasta, adelanto: cfg.ADELANTO,
      notas: presupuestoPDF.notas(cfg.VIGENCIA_DIAS, presupuestoPDF.vence(fecha, cfg.VIGENCIA_DIAS), sel.tipo),
      origen: E.origen
    };
  };
  presupuestoPDF.pesos = pesos;
  presupuestoPDF.vence = function (fecha, dias) { var v = new Date(fecha.getTime()); v.setDate(v.getDate() + dias); return v; };
  presupuestoPDF.fechaTxt = fechaTxt;

  // Logo: se lee la imagen de la web y se pasa a datos para el PDF.
  presupuestoPDF.logo = function (url) {
    return fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
      return new Promise(function (ok, mal) {
        var fr = new FileReader();
        fr.onload = function () {
          var img = new Image();
          img.onload = function () {
            // El logo se achica a 600 px de ancho: se ve nítido impreso y el PDF queda liviano para WhatsApp.
            var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 600 / w);
            try {
              var cv = document.createElement("canvas");
              cv.width = Math.round(w * k); cv.height = Math.round(h * k);
              cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
              ok({ data: cv.toDataURL("image/png"), w: cv.width, h: cv.height });
            } catch (e) { ok({ data: fr.result, w: w, h: h }); }
          };
          img.onerror = mal;
          img.src = fr.result;
        };
        fr.onerror = mal;
        fr.readAsDataURL(b);
      });
    });
  };

  if (typeof module === "object" && module.exports) module.exports = presupuestoPDF;
  else root.presupuestoPDF = presupuestoPDF;
})(typeof window !== "undefined" ? window : this);
