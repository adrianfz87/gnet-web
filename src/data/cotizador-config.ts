// Precios y datos de Gnet para el cotizador de cámaras (gnet.com.ar/cotizar).
// Lo usan la página y el servidor que manda el presupuesto por email (src/app/api/presupuesto).
//
// Precios de venta de Gnet: los mismos que Satell, +10% (actualizados el 30/11/2026), en pesos, IVA incluido.
// En comercio, oficina o empresa se suma un 21% y encima otro 15% a todo (RECARGO_NEGOCIO).
// Para actualizarlos, cambiá el número y el sitio recalcula solo.
// La configuración de equipos, app y cuenta vale el 70% de la instalación y se
// muestra bonificada (tachada, no suma al total).

export const COTIZADOR = {
  EMPRESA: {
    marca: "Gnet",
    razon: "GRUPO VZQ S.A.S",
    cuit: "30-71792557-9",
    iva: "IVA Responsable Inscripto",
    direccion: "Moreno 237, San Carlos de Bariloche, Río Negro",
    whatsapp: "+54 9 294 482-4423",
    whatsappLink: "5492944824423",
    web: "gnet.com.ar",
    color: [21, 101, 192],
    logo: "/logo-pdf.png", // 600 px de ancho: liviano para el PDF
    origen: "Hecho en gnet.com.ar/cotizar",
  },
  VIGENCIA_DIAS: 10,
  ADELANTO: 0.6,
  LUGARES: ["Casa", "Comercio", "Oficina o empresa", "Campo o cabaña"],
  NEGOCIOS: ["Comercio", "Oficina o empresa"],
  RANGO: 1.15, // el "hasta" del presupuesto: +15% para imprevistos
  CONFIGURACION: 0.7, // la configuración (bonificada) vale el 70% de la instalación
  RECARGO_NEGOCIO: 1.21 * 1.15, // comercio, oficina o empresa: +21% y encima otro +15% (en total +39,15%)
  REDONDEO: 5000, // montos redondeados siempre para arriba, a los $5.000
  // 16 y 32 canales: misma proporción que en el mercado (Hikvision DS-7208/7216HGHI-M1 y DS-7232HGHI-M2,
  // 30/11/2026): el de 16 vale 1,69 veces el de 8 y el de 32, 4,42 veces. No hay de 12 en esa línea.
  P: {
    camaraBateria: 330000, // tipo Blink, a pilas
    camaraWifi: 165000, // Ezviz / Imou, con tarjeta SD de 64 GB
    camaraCableada: 82500, // Hikvision HD
    dvr4: 220000, // grabador 4 canales
    dvr8: 275000, // grabador 8 canales
    dvr16: 467500, // grabador 16 canales (de 9 a 16 cámaras)
    dvr32: 1215500, // grabador 32 canales (de 17 a 32 cámaras), lleva 2 discos
    ssd512: 198000, // disco SSD 512 GB (va con el de 4 canales)
    ssd1tb: 275000, // disco SSD 1 TB (va con el de 8 y el de 16; el de 32 lleva 2)
    cableMetro: 4400, // cable de datos, cableadas
    materialesPorCamara: 16500, // fichas, balun y fuente, cableadas
    cableEnergiaMetro: 2200, // cable bipolar para alimentar las WiFi
    instalacionBateria: 82500, // por cámara a pilas
    instalacionWifi: 137500, // por cámara WiFi, cableando la energía
    instalacionCableada: 137500, // por cámara cableada
  },
};
