import { createHmac, randomInt, randomUUID, timingSafeEqual } from "node:crypto";

/**
 * Token del QR: "<uuid>.<firma>".
 *
 * El QR NUNCA lleva un número correlativo (si fuera el 41, cualquiera fabricaría el 42).
 * El uuid es aleatorio y vive en la base de datos; la firma es un HMAC con una clave
 * que solo existe en el servidor. Sin la clave no se puede fabricar un QR válido.
 */

const SEPARADOR = ".";
const LONGITUD_FIRMA = 32;

function clave(): string {
  const secreto = process.env.ENTRADAS_FIRMA_SECRET;
  if (!secreto) {
    // Mejor romper que emitir entradas sin firma.
    throw new Error("Falta ENTRADAS_FIRMA_SECRET en las variables de entorno.");
  }
  return secreto;
}

function firmar(uuid: string): string {
  return createHmac("sha256", clave()).update(uuid).digest("hex").slice(0, LONGITUD_FIRMA);
}

export function nuevoTokenUuid(): string {
  return randomUUID();
}

export function tokenFirmado(uuid: string): string {
  return `${uuid}${SEPARADOR}${firmar(uuid)}`;
}

/** Devuelve el uuid si la firma es correcta; si no, null. Comparación en tiempo constante. */
export function verificarToken(token: string): string | null {
  const partes = token.trim().split(SEPARADOR);
  if (partes.length !== 2) return null;

  const [uuid, firma] = partes;
  if (!uuid || !firma || firma.length !== LONGITUD_FIRMA) return null;
  if (!/^[0-9a-f-]{36}$/i.test(uuid)) return null;

  const esperada = Buffer.from(firmar(uuid));
  const recibida = Buffer.from(firma);
  if (esperada.length !== recibida.length) return null;
  if (!timingSafeEqual(esperada, recibida)) return null;

  return uuid;
}

/** Código corto legible: "EV-7K3P2Q". Sin 0/O ni 1/I para que se lea bien en voz alta. */
export function nuevoCodigo(): string {
  const alfabeto = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let codigo = "";
  for (let i = 0; i < 6; i += 1) {
    codigo += alfabeto[randomInt(alfabeto.length)];
  }
  return `EV-${codigo}`;
}
