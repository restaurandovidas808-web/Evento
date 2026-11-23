"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

type Accion = (previo: { error?: string }, datos: FormData) => Promise<{ error?: string }>;

function Boton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="boton" disabled={pending} style={{ width: "100%" }}>
      {pending ? "Entrando…" : "Entrar"}
    </button>
  );
}

export function FormLogin({ accion }: { accion: Accion }) {
  const [estado, enviar] = useActionState(accion, {});
  return (
    <form action={enviar}>
      {estado.error ? (
        <p className="aviso-error" role="alert">
          {estado.error}
        </p>
      ) : null}
      <div className="campo">
        <label htmlFor="password">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <Boton />
    </form>
  );
}
