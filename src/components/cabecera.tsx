import Link from "next/link";
import { evento } from "@/config/evento";

export function Cabecera() {
  return (
    <header className="envoltorio barra">
      <Link href="/" className="marca">
        {evento.organiza}
      </Link>
      <nav>
        <Link href="/inscribete">Inscribirme</Link>
        <Link href="/mi-entrada">Ya me inscribí</Link>
      </nav>
    </header>
  );
}

export function Pie() {
  return (
    <footer className="envoltorio pie-pagina">
      <p>
        {evento.nombre} · {evento.organiza} · {evento.lugar}, {evento.ciudad}.
      </p>
      <p>
        Tus datos solo se usan para gestionar tu inscripción y tu entrada. Puedes pedir su borrado
        escribiéndonos.
      </p>
    </footer>
  );
}
