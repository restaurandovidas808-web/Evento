import { redirect } from "next/navigation";
import { esAdmin } from "@/lib/sesion-admin";
import { evento } from "@/config/evento";
import { Escaner } from "@/components/escaner";

export const dynamic = "force-dynamic";
export const metadata = { title: "Puerta · escáner", robots: { index: false } };

export default async function Puerta() {
  if (!(await esAdmin())) redirect("/admin/login");

  return (
    <main className="envoltorio" style={{ padding: "18px 0 60px" }}>
      <header className="barra" style={{ borderBottom: "none" }}>
        <strong style={{ letterSpacing: ".12em", textTransform: "uppercase", fontFamily: "system-ui" }}>
          Puerta · {evento.nombre}
        </strong>
        <a href="/admin" style={{ fontFamily: "system-ui" }}>
          ← Volver al panel
        </a>
      </header>
      <Escaner />
    </main>
  );
}
