import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente con clave de servicio. SOLO se usa en el servidor (server actions, route handlers).
 * Nunca importarlo desde un componente "use client".
 */
let cliente: SupabaseClient | null = null;

export function supabaseServidor(): SupabaseClient {
  if (cliente) return cliente;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !clave) {
    throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.");
  }

  cliente = createClient(url, clave, { auth: { persistSession: false } });
  return cliente;
}
