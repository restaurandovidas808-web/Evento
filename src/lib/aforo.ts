import { evento } from "@/config/evento";
import { supabaseServidor } from "@/lib/supabase";

export type Aforo = { aforo: number; ocupados: number; libres: number; cerradas: boolean };

/** Cuenta plazas. Solo devuelve números: nunca datos de personas. */
export async function leerAforo(): Promise<Aforo> {
  const supabase = supabaseServidor();

  const [{ data: config }, { count }] = await Promise.all([
    supabase.from("config_evento").select("aforo").eq("id", 1).maybeSingle<{ aforo: number }>(),
    supabase.from("asistentes").select("id", { count: "exact", head: true }),
  ]);

  const aforo = config?.aforo ?? evento.aforo;
  const ocupados = count ?? 0;
  const libres = Math.max(aforo - ocupados, 0);
  const cerradas = libres === 0 || new Date() > new Date(evento.cierreInscripcion);

  return { aforo, ocupados, libres, cerradas };
}
