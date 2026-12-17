import Link from "next/link";
import { redirect } from "next/navigation";
import { evento } from "@/config/evento";
import { esAdmin } from "@/lib/sesion-admin";
import { supabaseServidor } from "@/lib/supabase";
import { headers } from "next/headers";
import { leerAforo } from "@/lib/aforo";
import { tokenFirmado } from "@/lib/token";
import { formatearTelefono } from "@/lib/telefono";
import { salirAdmin } from "@/app/actions";
import { BuscadorInscritos } from "@/components/buscador-inscritos";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel · organización", robots: { index: false } };

type Fila = {
  nombre: string;
  apellidos: string;
  telefono: string;
  email: string | null;
  codigo: string;
  token_uuid: string;
  creado_at: string;
  entrado_at: string | null;
};

const horaMadrid = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Madrid",
});

export default async function PanelAdmin() {
  if (!(await esAdmin())) redirect("/admin/login");

  const [aforo, { data }] = await Promise.all([
    leerAforo(),
    supabaseServidor()
      .from("asistentes")
      .select("nombre, apellidos, telefono, email, codigo, token_uuid, creado_at, entrado_at")
      .order("creado_at", { ascending: false })
      .returns<Fila[]>(),
  ]);

  const filas = data ?? [];
  const dentro = filas.filter((f) => f.entrado_at).length;
  // El dominio sale de la propia visita: así el enlace de WhatsApp nunca apunta a localhost.
  const cabeceras = await headers();
  const host = cabeceras.get("host") ?? "";
  const base = `${host.startsWith("localhost") ? "http" : "https"}://${host}`;

  return (
    <main className="envoltorio" style={{ padding: "24px 0 60px" }}>
      <header className="barra" style={{ borderBottom: "none", padding: "0 0 8px" }}>
        <strong style={{ letterSpacing: ".12em", textTransform: "uppercase", fontFamily: "system-ui" }}>
          {evento.nombre} · Panel
        </strong>
        <form action={salirAdmin}>
          <button type="submit" className="boton secundario" style={{ padding: "10px 16px", fontSize: 14 }}>
            Salir
          </button>
        </form>
      </header>

      <div className="admin-grid">
        <div className="metrica">
          <b>{filas.length}</b>
          <span>Inscritos</span>
        </div>
        <div className="metrica">
          <b>{aforo.libres}</b>
          <span>Plazas libres de {aforo.aforo}</span>
        </div>
        <div className="metrica">
          <b>{dentro}</b>
          <span>Ya han entrado</span>
        </div>
        <div className="metrica">
          <b>{filas.length - dentro}</b>
          <span>Aún no han entrado</span>
        </div>
      </div>

      <div className="barra-herr">
        <Link className="boton" href="/admin/puerta">
          Abrir escáner de puerta
        </Link>
        <a className="boton secundario" href="/admin/exportar" style={{ padding: "12px 20px" }}>
          Descargar lista (CSV)
        </a>
      </div>

      <div style={{ margin: "22px 0 12px" }}>
        <BuscadorInscritos />
      </div>

      <div className="tabla-marco">
        <table id="tabla-inscritos">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Móvil</th>
              <th>Código</th>
              <th>Inscrito</th>
              <th>Entrada</th>
              <th>Enlaces</th>
            </tr>
          </thead>
          <tbody>
            {filas.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ color: "var(--tinta-suave)" }}>
                  Todavía no hay inscritos. Comparte la web para empezar.
                </td>
              </tr>
            ) : null}
            {filas.map((f) => {
              const enlace = `${base}/entrada/${tokenFirmado(f.token_uuid)}`;
              return (
                <tr key={f.codigo} data-buscable={`${f.nombre} ${f.apellidos} ${f.telefono} ${f.codigo}`.toLowerCase()}>
                  <td>
                    {f.nombre} {f.apellidos}
                    {f.email ? <div style={{ color: "var(--tinta-suave)", fontSize: 12 }}>{f.email}</div> : null}
                  </td>
                  <td>{formatearTelefono(f.telefono)}</td>
                  <td style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>{f.codigo}</td>
                  <td>{horaMadrid.format(new Date(f.creado_at))}</td>
                  <td>
                    {f.entrado_at ? (
                      <span className="chip ok">Dentro {horaMadrid.format(new Date(f.entrado_at))}</span>
                    ) : (
                      <span className="chip no">Pendiente</span>
                    )}
                  </td>
                  <td>
                    <a href={enlace} target="_blank" rel="noopener noreferrer">
                      Ver QR
                    </a>
                    {" · "}
                    <a
                      href={`https://wa.me/${f.telefono.replace("+", "")}?text=${encodeURIComponent(
                        `Hola ${f.nombre}, aquí tienes tu entrada para ${evento.nombre} (${evento.etiquetaFecha}, ${evento.etiquetaHora}): ${enlace}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
