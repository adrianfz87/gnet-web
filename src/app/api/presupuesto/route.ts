// POST /api/presupuesto: recalcula la cotización, arma el PDF y lo manda por email al cliente y a Gnet.
// Variables en Vercel: BREVO_API_KEY, PRESUPUESTO_DESDE, PRESUPUESTO_COPIA (ver src/lib/presupuesto-email.js).
import { type NextRequest, NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { COTIZADOR } from "@/data/cotizador-config";
import COT from "@/lib/cotizacion.js";
import presupuestoPDF from "@/lib/presupuesto-pdf.js";
import { mandarPresupuesto } from "@/lib/presupuesto-email.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let logoCache: { data: Uint8Array; w: number; h: number } | null = null;
async function logo(req: NextRequest) {
  if (logoCache) return logoCache;
  try {
    const r = await fetch(new URL(COTIZADOR.EMPRESA.logo, req.url));
    if (r.ok) logoCache = { data: new Uint8Array(await r.arrayBuffer()), w: 600, h: 424 };
  } catch {
    // el PDF sale con el nombre en vez del logo
  }
  return logoCache;
}

export async function POST(req: NextRequest) {
  if (Number(req.headers.get("content-length") || 0) > 8000) return NextResponse.json({ error: "too_large" }, { status: 413 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const r = await mandarPresupuesto({
    body, ip, env: process.env, cfg: COTIZADOR, COT, presupuestoPDF, jsPDF, logo: await logo(req), fetchFn: fetch,
  });
  return NextResponse.json(r.json, { status: r.status, headers: { "Cache-Control": "no-store" } });
}
