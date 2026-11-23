import { esAdmin } from "@/lib/sesion-admin";
import { supabaseServidor } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** CSV de inscritos. Solo con sesión de organización. Datos personales: no se cachea. */
export async function GET() {
  if (!(await esAdmin())) {
    return new Response("No autorizado", { status: 401 });
  }

  const { data, error } = await supabaseServidor()
    .from("asistentes")
    .select("codigo, nombre, apellidos, telefono, email, creado_at, entrado_at, puerta")
    .order("creado_at", { ascending: true });

  if (error) {
    return new Response("Error al leer la lista", { status: 500 });
  }

  const cabecera = ["codigo", "nombre", "apellidos", "telefono", "email", "inscrito_at", "entrado_at", "puerta"];
  const escapar = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const lineas = [cabecera.join(";")];
  for (const f of data ?? []) {
    lineas.push(
      [f.codigo, f.nombre, f.apellidos, f.telefono, f.email, f.creado_at, f.entrado_at, f.puerta]
        .map(escapar)
        .join(";"),
    );
  }

  // BOM para que Excel abra los acentos bien.
  const cuerpo = "﻿" + lineas.join("\r\n");
  const fecha = new Date().toISOString().slice(0, 10);

  return new Response(cuerpo, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inscritos-${fecha}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
