import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Acceso al panel /admin con una contraseña (ADMIN_PASSWORD).
 * Tras entrar se guarda una cookie firmada, httpOnly. Sin la cookie no se ve nada.
 */

export const NOMBRE_COOKIE = "ev_admin";
const VALOR_ESPERADO = "admin-ok";

function firma(valor: string): string {
  const secreto = process.env.ENTRADAS_FIRMA_SECRET;
  if (!secreto) throw new Error("Falta ENTRADAS_FIRMA_SECRET.");
  return createHmac("sha256", secreto).update(valor).digest("hex");
}

function iguales(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function passwordCorrecta(intento: string): boolean {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  return iguales(intento, real);
}

export function cookieDeSesion(): string {
  return `${VALOR_ESPERADO}.${firma(VALOR_ESPERADO)}`;
}

export async function esAdmin(): Promise<boolean> {
  const almacen = await cookies();
  const valor = almacen.get(NOMBRE_COOKIE)?.value;
  if (!valor) return false;
  return iguales(valor, cookieDeSesion());
}
