import fs from "node:fs";
import path from "node:path";
import { evento } from "@/config/evento";
import { leerAforo } from "@/lib/aforo";
import { FormularioInscripcion } from "@/components/formulario-inscripcion";
import { Paisaje } from "@/components/paisaje";
import { VideoPromo } from "@/components/video-promo";

export const dynamic = "force-dynamic";

export const metadata = { title: `Inscripción · ${evento.nombre}` };

export default async function PaginaInscripcion() {
  const aforo = await leerAforo();
  const hayVideo = fs.existsSync(path.join(process.cwd(), "public", "media", "promo.mp4"));
  const ocupadoPct = Math.min(100, Math.round((aforo.ocupados / aforo.aforo) * 100));

  return (
    <main className="auth-marco">
      <section className="auth-form">
        <div className="auth-form-interior">
          <div className="auth-cabecera">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/logo-rvn.jpg" alt={evento.organiza} width={84} height={84} />
            <div>
              <p className="auth-organiza">{evento.organiza}</p>
              <p className="auth-eyebrow">Inscripción gratuita</p>
            </div>
          </div>

          <h1>
            Reserva tu <em>plaza</em>
          </h1>
          <p className="auth-sub">
            {evento.etiquetaFecha} a las {evento.etiquetaHora}. Tu entrada con QR aparece al confirmar.
          </p>

          <div className="auth-plazas" aria-live="polite">
            <div className="auth-plazas-cabecera">
              <span>
                {aforo.libres > 0 ? (
                  <>
                    <strong>{aforo.libres}</strong> plazas libres
                  </>
                ) : (
                  "Aforo completo"
                )}
              </span>
              <span>
                {aforo.ocupados} / {aforo.aforo}
              </span>
            </div>
            <div className="auth-plazas-barra" role="progressbar" aria-valuemin={0} aria-valuemax={aforo.aforo} aria-valuenow={aforo.ocupados}>
              <span style={{ width: `${ocupadoPct}%` }} />
            </div>
          </div>

          {aforo.cerradas ? (
            <p className="aviso-error" role="status">
              {aforo.libres === 0
                ? "Se han agotado las plazas. Gracias por tu interés."
                : "Las inscripciones están cerradas."}
            </p>
          ) : (
            <FormularioInscripcion consentimiento={evento.consentimiento} />
          )}

          <div className="auth-donacion">
            <p className="auth-donacion-titulo">{evento.donacion.titulo}</p>
            <p className="auth-donacion-texto">{evento.donacion.texto}</p>
            {process.env.DONACION_URL ? (
              <a className="auth-donacion-boton" href={process.env.DONACION_URL} target="_blank" rel="noopener noreferrer">
                Hacer una donación
              </a>
            ) : null}
          </div>

          <p className="auth-pie">
            ¿Ya te inscribiste? <a href="/mi-entrada">Recupera tu entrada con tu código</a>
          </p>
        </div>
      </section>

      <aside className="auth-arte" aria-label="Información del evento">
        {hayVideo ? (
          <VideoPromo src="/media/promo.mp4" titulo="Vídeo promocional del evento" />
        ) : (
          <Paisaje />
        )}
        <div className="auth-velo" aria-hidden="true" />
        <div className="auth-titulo-arte">
          <p className="auth-chip">{evento.organiza}</p>
          <h2>{evento.nombre}</h2>
          <ul className="auth-datos-arte">
            <li>
              <span className="auth-dato-etiqueta">Cuándo</span>
              {evento.etiquetaFecha} · {evento.etiquetaHora}
            </li>
            <li>
              <span className="auth-dato-etiqueta">Dónde</span>
              {evento.lugar}, {evento.ciudad}
            </li>
            <li>
              <span className="auth-dato-etiqueta">Entrada</span>
              Gratuita · plazas limitadas
            </li>
          </ul>
        </div>
      </aside>
    </main>
  );
}
