import { redirect } from "next/navigation";
import { entrarAdmin } from "@/app/actions";
import { esAdmin } from "@/lib/sesion-admin";
import { evento } from "@/config/evento";
import { FormLogin } from "@/components/form-login";

export const dynamic = "force-dynamic";
export const metadata = { title: "Acceso · organización", robots: { index: false } };

export default async function Login() {
  if (await esAdmin()) redirect("/admin");

  return (
    <main className="envoltorio">
      <div className="panel">
        <p className="eyebrow" style={{ marginBottom: 8 }}>
          {evento.nombre}
        </p>
        <h1 style={{ fontSize: 34, marginBottom: 18 }}>Panel de organización</h1>
        <FormLogin accion={entrarAdmin} />
      </div>
    </main>
  );
}
