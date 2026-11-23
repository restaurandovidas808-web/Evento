import { evento } from "@/config/evento";
import { buscarEntrada } from "@/app/actions";
import { Cabecera, Pie } from "@/components/cabecera";
import { BuscarEntrada } from "@/components/buscar-entrada";

export const metadata = { title: `Recuperar mi entrada · ${evento.nombre}`, robots: { index: false } };

export default function PaginaMiEntrada() {
  return (
    <>
      <Cabecera />
      <main className="envoltorio">
        <div className="panel">
          <h1 style={{ fontSize: 34, marginBottom: 10 }}>Ya me inscribí</h1>
          <p className="ayuda" style={{ marginBottom: 22 }}>
            Escribe el código de tu inscripción (EV-XXXXXX) y verás tu entrada con el QR.
          </p>
          <BuscarEntrada accion={buscarEntrada} />
        </div>
      </main>
      <Pie />
    </>
  );
}
