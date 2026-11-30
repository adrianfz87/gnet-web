// Precios del cotizador de cámaras (gnet.com.ar/cotizar).
//
// Precios de venta de Gnet: los mismos que Satell, +10% (actualizados el 30/11/2026).
// Para actualizarlos, cambiá el número y el sitio recalcula solo.
// La configuración de equipos, app y cuenta vale el 70% de la instalación y se
// muestra bonificada (tachada, no suma al total).

export const RANGO = 1.15; // el "hasta" del presupuesto: +15% para imprevistos
export const CONFIGURACION = 0.7; // la configuración (bonificada) vale el 70% de la instalación
export const RECARGO_NEGOCIO = 1.21 * 1.15; // comercio, oficina o empresa: +21% y encima otro +15% (en total +39,15%)

export const PRECIOS = {
  camaraBateria: 330000, // tipo Blink, a pilas
  camaraWifi: 165000, // Ezviz / Imou, con tarjeta SD de 64 GB
  camaraCableada: 82500, // Hikvision HD
  dvr4: 220000, // grabador 4 canales
  dvr8: 275000, // grabador 8 canales
  // 16 y 32 canales: misma proporción que en el mercado (Hikvision DS-7208/7216HGHI-M1 y DS-7232HGHI-M2,
  // 30/11/2026): el de 16 vale 1,69 veces el de 8 y el de 32, 4,42 veces. No hay de 12 en esa línea.
  dvr16: 467500, // grabador 16 canales (de 9 a 16 cámaras)
  dvr32: 1215500, // grabador 32 canales (de 17 a 32 cámaras), lleva 2 discos
  ssd512: 198000, // disco SSD 512 GB (va con el de 4 canales)
  ssd1tb: 275000, // disco SSD 1 TB (va con el de 8 canales)
  cableMetro: 4400, // cable de datos, cableadas
  materialesPorCamara: 16500, // fichas, balun y fuente, cableadas
  cableEnergiaMetro: 2200, // cable bipolar para alimentar las WiFi
  instalacionBateria: 82500, // por cámara a pilas
  instalacionWifi: 137500, // por cámara WiFi, cableando la energía
  instalacionCableada: 137500, // por cámara cableada
};
