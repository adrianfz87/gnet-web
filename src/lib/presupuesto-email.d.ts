/* eslint-disable @typescript-eslint/no-explicit-any */
export function mandarPresupuesto(op: {
  body: any; ip: string; env: Record<string, string | undefined>; cfg: any; COT: any; presupuestoPDF: any; jsPDF: any;
  logo: { data: Uint8Array; w: number; h: number } | null; fetchFn: typeof fetch;
}): Promise<{ status: number; json: Record<string, unknown> }>;
