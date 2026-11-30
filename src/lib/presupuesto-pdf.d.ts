// Tipos del generador del presupuesto en PDF (el código está en presupuesto-pdf.js, compartido con satell.com.ar).
/* eslint-disable @typescript-eslint/no-explicit-any */
type Logo = { data: string; w: number; h: number };
interface PresupuestoPDF {
  (jsPDF: any, datos: any): { save: (nombre: string) => void };
  numero(fecha?: Date): string;
  notas(dias: number, vence: Date, tipo: string): string[];
  vence(fecha: Date, dias: number): Date;
  fechaTxt(d: Date): string;
  logo(url: string): Promise<Logo>;
  datos(cfg: any, calc: any, sel: any, cliente: any, numero: string, fecha: Date, logo: Logo | null, detalle: string): any;
  pesos(n: number): string;
}
declare const presupuestoPDF: PresupuestoPDF;
export default presupuestoPDF;
