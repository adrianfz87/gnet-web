// Tipos de las cuentas del cotizador (el código está en cotizacion.js, compartido con satell.com.ar).
/* eslint-disable @typescript-eslint/no-explicit-any */
export type Seleccion = { lugar: string | null; tipo: string; ubic: string | null; cant: number; metros: number | null };
export type LineaCot = { concepto: string; monto: number; bonificado: boolean };
interface Cotizacion {
  calcular(sel: Seleccion, cfg: any): { lineas: LineaCot[]; total: number; totalHasta: number };
  detalle(sel: Seleccion): string;
  revisar(body: any, cfg: any): { error?: string; sel?: Seleccion; cliente?: any };
  emailValido(e: string): boolean;
  TIPO_TXT: Record<string, string>;
  MAX_CAMARAS: number;
}
declare const cotizacion: Cotizacion;
export default cotizacion;
