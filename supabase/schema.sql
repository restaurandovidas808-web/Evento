-- ============================================================
-- Evento Cambrils 17 dic · esquema de base de datos
-- Pegar TODO en Supabase → SQL Editor → Run. Es idempotente:
-- se puede ejecutar más de una vez sin romper nada.
-- ============================================================

create extension if not exists pgcrypto;

-- Una sola fila: el aforo. Cambiarlo aquí es lo que manda en el servidor.
create table if not exists config_evento (
  id int primary key default 1 check (id = 1),
  aforo int not null default 300,
  creado_at timestamptz not null default now()
);
insert into config_evento (id, aforo) values (1, 300)
  on conflict (id) do nothing;

-- Una fila por persona inscrita.
create table if not exists asistentes (
  id uuid primary key default gen_random_uuid(),
  -- Código corto para decirlo en voz alta o teclearlo en la puerta: EV-7K3P2Q
  codigo text unique not null,
  -- Parte aleatoria del QR. Se firma con HMAC en el servidor antes de imprimirse.
  token_uuid uuid unique not null default gen_random_uuid(),
  nombre text not null,
  apellidos text not null,
  telefono text not null unique,         -- +34XXXXXXXXX, una inscripción por teléfono
  email text,
  consentimiento_at timestamptz not null,
  creado_at timestamptz not null default now(),
  -- Se rellena la primera vez que entra por la puerta. Si ya tiene fecha, es repetido.
  entrado_at timestamptz,
  puerta text
);

create index if not exists asistentes_creado_idx on asistentes (creado_at);

-- Estas tablas NO tienen políticas RLS públicas: solo el servidor (clave de servicio)
-- puede leerlas o escribirlas. Nadie puede listar inscritos desde el navegador.
alter table config_evento enable row level security;
alter table asistentes enable row level security;

-- ------------------------------------------------------------
-- Alta de inscripción con control de aforo.
-- El bloqueo "for update" hace que dos personas que se inscriban a la vez
-- no puedan pasarse del aforo: van una detrás de otra.
-- ------------------------------------------------------------
create or replace function registrar_asistente(
  p_nombre text,
  p_apellidos text,
  p_telefono text,
  p_email text,
  p_codigo text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_aforo int;
  v_total int;
  v_id uuid;
  v_token uuid;
begin
  perform 1 from config_evento where id = 1 for update;
  select aforo into v_aforo from config_evento where id = 1;

  if exists (select 1 from asistentes where telefono = p_telefono) then
    return jsonb_build_object('ok', false, 'motivo', 'duplicado');
  end if;

  select count(*) into v_total from asistentes;
  if v_total >= v_aforo then
    return jsonb_build_object('ok', false, 'motivo', 'agotado');
  end if;

  insert into asistentes (codigo, nombre, apellidos, telefono, email, consentimiento_at)
  values (p_codigo, p_nombre, p_apellidos, p_telefono, nullif(p_email, ''), now())
  returning id, token_uuid into v_id, v_token;

  return jsonb_build_object('ok', true, 'id', v_id, 'token_uuid', v_token);
end;
$$;

-- Solo el servidor la ejecuta.
revoke all on function registrar_asistente(text, text, text, text, text) from public, anon, authenticated;
grant execute on function registrar_asistente(text, text, text, text, text) to service_role;
