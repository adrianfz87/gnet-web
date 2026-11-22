// Precios del cotizador de cámaras (gnet.com.ar/cotizar).
//
// Precios de venta de Gnet (noviembre 2026: +30 % y después +20 % el 22/11/2026).
// Para actualizarlos, cambiá el número y el sitio recalcula solo.
// La configuración de equipos, app y cuenta vale el 70% de la instalación y se
// muestra bonificada (tachada, no suma al total).

export const RANGO = 1.15; // el "hasta" del presupuesto: +15% para imprevistos
export const CONFIGURACION = 0.7; // la configuración (bonificada) vale el 70% de la instalación
export const RECARGO_NEGOCIO = 1.21; // comercio u oficina: +21% sobre todo

export const PRECIOS = {
  camaraBateria: 468000, // tipo Blink, a pilas
  camaraWifi: 234000, // Ezviz / Imou, con tarjeta SD de 64 GB
  camaraCableada: 117000, // Hikvision HD
  dvr4: 312000, // grabador 4 canales
  dvr8: 390000, // grabador 8 canales
  ssd512: 280800, // disco SSD 512 GB (va con el de 4 canales)
  ssd1tb: 390000, // disco SSD 1 TB (va con el de 8 canales)
  cableMetro: 6240, // cable de datos, cableadas
  materialesPorCamara: 23400, // fichas, balun y fuente, cableadas
  cableEnergiaMetro: 3120, // cable bipolar para alimentar las WiFi
  instalacionBateria: 117000, // por cámara a pilas
  instalacionWifi: 195000, // por cámara WiFi, cableando la energía
  instalacionCableada: 195000, // por cámara cableada
};
