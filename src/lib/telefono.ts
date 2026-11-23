/**
 * Normaliza un móvil español a "+34XXXXXXXXX". Acepta espacios, guiones y prefijos.
 * Devuelve null si no es un móvil/fijo español válido.
 */
export function normalizarTelefono(entrada: string): string | null {
  let digitos = entrada.replace(/[^0-9+]/g, "");
  if (digitos.startsWith("+")) digitos = digitos.slice(1);
  if (digitos.startsWith("0034")) digitos = digitos.slice(4);
  else if (digitos.startsWith("34") && digitos.length === 11) digitos = digitos.slice(2);

  if (!/^[6789]\d{8}$/.test(digitos)) return null;
  return `+34${digitos}`;
}

/** "+34612345678" → "612 345 678", para enseñarlo bonito. */
export function formatearTelefono(e164: string): string {
  const d = e164.replace("+34", "");
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
}
