/* Manda el presupuesto por email (servidor). El mismo archivo lo usan gnet.com.ar (Vercel) y satell.com.ar
 * (Cloudflare Pages).
 *
 * No confía en nada de lo que manda la página: vuelve a revisar los datos, recalcula los precios con la
 * configuración de la web y arma el PDF acá. Lo manda con Brevo al cliente y una copia a la empresa.
 *
 * Variables del servidor (se cargan en el panel de Vercel o de Cloudflare, nunca en el código):
 *   BREVO_API_KEY      la llave de la API de Brevo
 *   PRESUPUESTO_DESDE  la dirección que manda (verificada en Brevo), por ejemplo presupuestos@satell.com.ar
 *   PRESUPUESTO_COPIA  a quién le llega la copia (una o varias, separadas por coma)
 */

const vistos = new Map(); // ip -> horas de los últimos pedidos
const POR_IP = 5, VENTANA_MS = 10 * 60 * 1000;

function demasiados(ip) {
  const ahora = Date.now();
  const lista = (vistos.get(ip) || []).filter((t) => ahora - t < VENTANA_MS);
  if (vistos.size > 5000) vistos.clear();
  if (lista.length >= POR_IP) { vistos.set(ip, lista); return true; }
  lista.push(ahora);
  vistos.set(ip, lista);
  return false;
}

const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Fecha de Argentina (UTC-3) para el PDF: el servidor corre en UTC.
const fechaArgentina = () => new Date(Date.now() - 3 * 3600 * 1000);

function aBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function cuerpoCliente(cfg, d, nombre) {
  const E = cfg.EMPRESA, [r, g, b] = E.color;
  const color = `rgb(${r},${g},${b})`;
  const pesos = (n) => "$ " + Math.round(n).toLocaleString("es-AR");
  return `<!doctype html><html><body style="margin:0;background:#f4f6f7;font-family:Helvetica,Arial,sans-serif;color:#16202a">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<div style="background:#fff;border-radius:10px;padding:28px;border-top:4px solid ${color}">
<p style="font-size:17px;margin:0 0 14px">Hola ${esc(nombre)},</p>
<p style="font-size:15px;line-height:1.55;margin:0 0 18px">Te mandamos el presupuesto de cámaras que armaste en ${esc(E.web)}. Va adjunto en PDF.</p>
<p style="font-size:14px;color:#5f696e;margin:0 0 4px">${esc(d.detalle)}</p>
<p style="font-size:22px;font-weight:bold;margin:6px 0 4px">${pesos(d.total)} a ${pesos(d.totalHasta)}</p>
<p style="font-size:13px;color:#5f696e;margin:0 0 18px">IVA incluido. Presupuesto N° ${esc(d.numero)}, vale hasta el ${esc(d.vence)}.</p>
<p style="font-size:15px;line-height:1.55;margin:0 0 18px">El precio final se confirma en una visita sin cargo. Para coordinarla, respondé este email o escribinos por WhatsApp al ${esc(E.whatsapp)}.</p>
<a href="https://wa.me/${esc(E.whatsappLink)}" style="display:inline-block;background:#25d366;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px">Escribir por WhatsApp</a>
</div>
<p style="font-size:12px;color:#7a858a;text-align:center;margin:16px 0 0">${esc(E.razon)}${E.cuit ? " · CUIT " + esc(E.cuit) : ""} · ${esc(E.direccion)}</p>
</div></body></html>`;
}

function cuerpoEmpresa(cfg, d, sel, cliente) {
  const pesos = (n) => "$ " + Math.round(n).toLocaleString("es-AR");
  const fila = (k, v) => `<tr><td style="padding:6px 12px 6px 0;color:#5f696e;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${v}</td></tr>`;
  return `<!doctype html><html><body style="font-family:Helvetica,Arial,sans-serif;color:#16202a;font-size:15px">
<p style="font-size:17px;margin:0 0 12px">Nuevo presupuesto de cámaras desde ${esc(cfg.EMPRESA.web)}</p>
<table style="border-collapse:collapse">
${fila("Nombre", esc(cliente.nombre))}
${fila("WhatsApp", `<a href="https://wa.me/${esc(cliente.whatsapp.replace(/\D/g, ""))}">${esc(cliente.whatsapp)}</a>`)}
${fila("Email", `<a href="mailto:${esc(cliente.email)}">${esc(cliente.email)}</a>`)}
${fila("Dirección", esc(cliente.direccion))}
${fila("Lugar", esc(sel.lugar))}
${fila("Qué cotizó", esc(d.detalle))}
${fila("Total estimado", `<b>${pesos(d.total)} a ${pesos(d.totalHasta)}</b> (IVA incluido)`)}
${fila("Presupuesto", `N° ${esc(d.numero)}, vale hasta el ${esc(d.vence)}`)}
</table>
<p style="color:#5f696e;font-size:13px;margin-top:16px">El PDF que recibió el cliente va adjunto. Respondiendo este email le escribís a él.</p>
</body></html>`;
}

async function brevo(env, fetchFn, mensaje) {
  const r = await fetchFn("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify(mensaje)
  });
  if (!r.ok) throw new Error("brevo " + r.status + " " + (await r.text().catch(() => "")).slice(0, 200));
}

// Devuelve { status, json }.
export async function mandarPresupuesto({ body, ip, env, cfg, COT, presupuestoPDF, jsPDF, logo, fetchFn }) {
  if (body && String(body.web || "").trim()) return { status: 200, json: { ok: true } }; // campo trampa: bots
  const revisado = COT.revisar(body, cfg);
  if (revisado.error) return { status: 400, json: { error: "invalid_" + revisado.error } };
  if (demasiados(ip || "?")) return { status: 429, json: { error: "too_many" } };

  const { sel, cliente } = revisado;
  const fecha = fechaArgentina();
  const numero = presupuestoPDF.numero(fecha);
  const calc = COT.calcular(sel, cfg);
  const datos = presupuestoPDF.datos(cfg, calc, sel, cliente, numero, fecha, logo, COT.detalle(sel));
  const salida = { ok: true, numero, fecha: new Date().toISOString() };

  const copia = String(env.PRESUPUESTO_COPIA || "").split(",").map((x) => x.trim()).filter((x) => COT.emailValido(x));
  if (!env.BREVO_API_KEY || !env.PRESUPUESTO_DESDE || !copia.length) {
    console.error("Presupuesto: falta configurar BREVO_API_KEY, PRESUPUESTO_DESDE o PRESUPUESTO_COPIA");
    return { status: 503, json: { ...salida, ok: false, error: "email_off" } };
  }

  const pdf = aBase64(presupuestoPDF(jsPDF, datos).output("arraybuffer"));
  const archivo = `Presupuesto ${cfg.EMPRESA.marca} ${numero}.pdf`;
  const resumen = { detalle: datos.detalle, total: calc.total, totalHasta: calc.totalHasta, numero, vence: presupuestoPDF.fechaTxt(presupuestoPDF.vence(fecha, cfg.VIGENCIA_DIAS)) };
  const desde = { name: cfg.EMPRESA.marca, email: env.PRESUPUESTO_DESDE };
  try {
    await brevo(env, fetchFn, {
      sender: desde, to: [{ email: cliente.email, name: cliente.nombre }], replyTo: { email: copia[0], name: cfg.EMPRESA.marca },
      subject: `Tu presupuesto de cámaras ${cfg.EMPRESA.marca} N° ${numero}`,
      htmlContent: cuerpoCliente(cfg, resumen, cliente.nombre), attachment: [{ name: archivo, content: pdf }]
    });
    await brevo(env, fetchFn, {
      sender: desde, to: copia.map((email) => ({ email })), replyTo: { email: cliente.email, name: cliente.nombre },
      subject: `Presupuesto de cámaras: ${cliente.nombre} (${sel.lugar}) N° ${numero}`,
      htmlContent: cuerpoEmpresa(cfg, resumen, sel, cliente), attachment: [{ name: archivo, content: pdf }]
    });
  } catch (error) {
    console.error("Presupuesto: no se pudo mandar", String(error && error.message || error).slice(0, 300));
    return { status: 502, json: { ...salida, ok: false, error: "send_failed" } };
  }
  return { status: 200, json: salida };
}
