"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { inscribirse, type EstadoInscripcion } from "@/app/actions";

function Enviar() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="boton" disabled={pending} style={{ width: "100%" }}>
      {pending ? "Reservando tu plaza…" : "Confirmar mi inscripción"}
    </button>
  );
}

export function FormularioInscripcion({ consentimiento }: { consentimiento: string }) {
  const [estado, accion] = useActionState<EstadoInscripcion, FormData>(inscribirse, {});

  const malo = (campo: string) => (estado.campo === campo ? "malo" : "");

  return (
    <form action={accion} noValidate>
      {estado.error ? (
        <p className="aviso-error" role="alert">
          {estado.error}
        </p>
      ) : null}

      <div className="campo">
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" autoComplete="given-name" required className={malo("nombre")} />
      </div>

      <div className="campo">
        <label htmlFor="apellidos">Apellidos</label>
        <input id="apellidos" name="apellidos" autoComplete="family-name" required className={malo("apellidos")} />
      </div>

      <div className="campo">
        <label htmlFor="telefono">Móvil (WhatsApp)</label>
        <input
          id="telefono"
          name="telefono"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="612 345 678"
          required
          className={malo("telefono")}
        />
        <p className="ayuda">Aquí te enviamos avisos. Una inscripción por teléfono.</p>
      </div>

      <div className="campo">
        <label htmlFor="email">Email (opcional)</label>
        <input id="email" name="email" type="email" autoComplete="email" className={malo("email")} />
      </div>

      <label className="check">
        <input type="checkbox" name="consentimiento" value="on" required />
        <span>{consentimiento}</span>
      </label>

      <Enviar />
    </form>
  );
}
