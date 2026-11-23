"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { z } from "zod";
import { evento } from "@/config/evento";
import { supabaseServidor } from "@/lib/supabase";
import { nuevoCodigo, nuevoTokenUuid, tokenFirmado, verificarToken } from "@/lib/token";
import { normalizarTelefono } from "@/lib/telefono";
import { NOMBRE_COOKIE, cookieDeSesion, esAdmin, passwordCorrecta } from "@/lib/sesion-admin";

export type EstadoInscripcion = { error?: string; campo?: string };

const esquemaInscripcion = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre").max(60),
  apellidos: z.string().trim().min(2, "Escribe tus apellidos").max(80),
  telefono: z.string().trim().min(9, "Escribe un móvil español de 9 cifras"),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "Email no válido")
    .optional()
    .default(""),
  consentimiento: z
    .string()
    .refine((v) => v === "on", "Necesitamos tu consentimiento para inscribirte"),
});

/** Inscripción pública. Si sale bien, redirige a la página con su QR. */
export async function inscribirse(
  _previo: EstadoInscripcion,
  formData: FormData,
): Promise<EstadoInscripcion> {
  if (new Date() > new Date(evento.cierreInscripcion)) {
    return { error: "Las inscripciones están cerradas." };
  }

  const parseado = esquemaInscripcion.safeParse({
    nombre: formData.get("nombre"),
    apellidos: formData.get("apellidos"),
    telefono: formData.get("telefono"),
    email: formData.get("email") ?? "",
    consentimiento: formData.get("consentimiento") ?? "",
  });
  if (!parseado.success) {
    const primero = parseado.error.issues[0];
    return { error: primero.message, campo: String(primero.path[0] ?? "") };
  }

  const telefono = normalizarTelefono(parseado.data.telefono);
  if (!telefono) {
    return { error: "Ese móvil no parece válido. Revisa las cifras.", campo: "telefono" };
  }

  const supabase = supabaseServidor();

  // Código único: si choca con uno existente (muy raro), se reintenta.
  let resultado: { ok: boolean; motivo?: string; token_uuid?: string } | null = null;
  for (let intento = 0; intento < 5 && !resultado; intento += 1) {
    const { data, error } = await supabase.rpc("registrar_asistente", {
      p_nombre: parseado.data.nombre,
      p_apellidos: parseado.data.apellidos,
      p_telefono: telefono,
      p_email: parseado.data.email,
      p_codigo: nuevoCodigo(),
    });
    if (error) {
      if (error.code === "23505") continue; // código repetido: reintentar
      console.error("[inscribirse]", error.message);
      return { error: "No hemos podido registrar tu inscripción. Inténtalo de nuevo en un momento." };
    }
    resultado = data as { ok: boolean; motivo?: string; token_uuid?: string };
  }

  if (!resultado) {
    return { error: "No hemos podido registrar tu inscripción. Inténtalo de nuevo." };
  }
  if (!resultado.ok && resultado.motivo === "agotado") {
    return { error: "Se han agotado las plazas. Gracias por tu interés." };
  }
  if (!resultado.ok && resultado.motivo === "duplicado") {
    return {
      error: "Este móvil ya está inscrito. Consulta tu entrada con el botón «Ya me inscribí».",
      campo: "telefono",
    };
  }
  if (!resultado.ok || !resultado.token_uuid) {
    return { error: "No hemos podido registrar tu inscripción." };
  }

  redirect(`/entrada/${tokenFirmado(resultado.token_uuid)}?nueva=1`);
}

const esquemaCodigo = z.string().trim().toUpperCase().regex(/^EV-[A-Z0-9]{6}$/, "Código no válido");

/** "Ya me inscribí": la persona escribe su código y ve su entrada. */
export async function buscarEntrada(
  _previo: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  const parseado = esquemaCodigo.safeParse(String(formData.get("codigo") ?? ""));
  if (!parseado.success) return { error: "Escribe tu código tal como aparece (EV-XXXXXX)." };

  const { data } = await supabaseServidor()
    .from("asistentes")
    .select("token_uuid")
    .eq("codigo", parseado.data)
    .maybeSingle<{ token_uuid: string }>();

  if (!data) return { error: "No encontramos ese código. Revísalo o escríbenos." };
  redirect(`/entrada/${tokenFirmado(data.token_uuid)}`);
}

/* ─────────────────────────── Panel ─────────────────────────── */

export async function entrarAdmin(
  _previo: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  const intento = String(formData.get("password") ?? "");
  if (!passwordCorrecta(intento)) {
    return { error: "Contraseña incorrecta." };
  }
  const almacen = await cookies();
  almacen.set(NOMBRE_COOKIE, cookieDeSesion(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  redirect("/admin");
}

export async function salirAdmin(): Promise<void> {
  const almacen = await cookies();
  almacen.delete(NOMBRE_COOKIE);
  redirect("/admin/login");
}

export type ResultadoPuerta =
  | { estado: "valido"; nombre: string; codigo: string; hora: string }
  | { estado: "repetido"; nombre: string; codigo: string; hora: string }
  | { estado: "invalido"; motivo: string };

const horaMadrid = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Madrid",
});

/**
 * Lo que pasa en la puerta. Solo lo puede llamar alguien con la cookie de admin.
 * El "entrado_at is null" dentro del UPDATE hace la comprobación atómica:
 * si dos puertas escanean el mismo QR a la vez, solo una gana.
 */
export async function validarEntrada(texto: string, puerta: string): Promise<ResultadoPuerta> {
  if (!(await esAdmin())) return { estado: "invalido", motivo: "Sesión caducada. Vuelve a entrar." };

  const limpio = texto.trim();
  const uuidFirmado = verificarToken(limpio);
  const codigoManual = uuidFirmado ? null : limpio.toUpperCase();

  if (!uuidFirmado && !/^EV-[A-Z0-9]{6}$/.test(codigoManual ?? "")) {
    return { estado: "invalido", motivo: "Este código no es una entrada de este evento." };
  }

  const supabase = supabaseServidor();
  const ahora = new Date().toISOString();
  const puertaLimpia = puerta.trim().slice(0, 30) || "puerta";

  const marca = supabase
    .from("asistentes")
    .update({ entrado_at: ahora, puerta: puertaLimpia })
    .is("entrado_at", null)
    .select("nombre, apellidos, codigo, entrado_at");

  const { data: entrados, error } = await (uuidFirmado
    ? marca.eq("token_uuid", uuidFirmado)
    : marca.eq("codigo", codigoManual!)
  ).returns<{ nombre: string; apellidos: string; codigo: string; entrado_at: string }[]>();

  if (error) {
    console.error("[validarEntrada]", error.message);
    return { estado: "invalido", motivo: "Sin conexión con la base de datos. Prueba otra vez." };
  }

  if (entrados && entrados.length > 0) {
    const e = entrados[0];
    return {
      estado: "valido",
      nombre: `${e.nombre} ${e.apellidos}`,
      codigo: e.codigo,
      hora: horaMadrid.format(new Date(e.entrado_at)),
    };
  }

  // No se actualizó: o no existe, o ya había entrado. Lo miramos para decirlo bien.
  const consulta = supabase
    .from("asistentes")
    .select("nombre, apellidos, codigo, entrado_at");
  const { data: existente } = await (uuidFirmado
    ? consulta.eq("token_uuid", uuidFirmado)
    : consulta.eq("codigo", codigoManual!)
  ).maybeSingle<{ nombre: string; apellidos: string; codigo: string; entrado_at: string | null }>();

  if (!existente) return { estado: "invalido", motivo: "Esta entrada no existe." };

  return {
    estado: "repetido",
    nombre: `${existente.nombre} ${existente.apellidos}`,
    codigo: existente.codigo,
    hora: existente.entrado_at ? horaMadrid.format(new Date(existente.entrado_at)) : "",
  };
}
