"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

type Accion = (previo: { error?: string }, datos: FormData) => Promise<{ error?: string }>;

function Boton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="boton" disabled={pending} style={{ width: "100%" }}>
      {pending ? "Buscando…" : "Ver mi entrada"}
    </button>
  );
}

export function BuscarEntrada({ accion }: { accion: Accion }) {
  const [estado, enviar] = useActionState(accion, {});
  return (
    <form action={enviar} noValidate>
      {estado.error ? (
        <p className="aviso-error" role="alert">
          {estado.error}
        </p>
      ) : null}
      <div className="campo">
        <label htmlFor="codigo">Código</label>
        <input
          id="codigo"
          name="codigo"
          placeholder="EV-7K3P2Q"
          autoCapitalize="characters"
          autoComplete="off"
          required
          style={{ textTransform: "uppercase", letterSpacing: ".12em", fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}
        />
      </div>
      <Boton />
    </form>
  );
}
