-- REGISTRO de la base de datos al 28 de diciembre de 2026. No ejecutar entero.

-- 1. Estructura de partida (creada a mano). Se muestra como está hoy.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 20),
  created_at timestamptz not null default now()
);
create unique index profiles_nickname_unico on public.profiles (lower(nickname));
create table public.progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null default '{}' check (pg_column_size(data) < 200000),
  updated_at timestamptz not null default now(),
  course text not null default 'ingles' check (course in ('ingles','matematicas','lenguaje','caligrafia')),
  primary key (user_id, course)
);
-- RLS activado. Cada usuario ve, crea y cambia solo lo suyo:
--   "ver/crear/cambiar mi perfil" (id = auth.uid())
--   "ver/crear/cambiar mi progreso" (user_id = auth.uid())

-- 2. Cuentas: administrador, padre y alumno
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;
create table public.cuentas (
  id uuid primary key references auth.users(id) on delete cascade,
  es_admin boolean not null default false,
  rol text check (rol in ('padre','alumno')),
  padre_id uuid references auth.users(id) on delete set null,
  usuario text unique check (usuario ~ '^[a-z0-9_.-]{3,20}$'),
  nivel text check (nivel in ('5p','6p','1s','2s')),
  creado timestamptz not null default now(),
  check (padre_id is null or (rol = 'alumno' and padre_id <> id))
);
create index cuentas_padre on public.cuentas(padre_id);
alter table public.cuentas enable row level security;
revoke all on public.cuentas from anon, authenticated;
grant select on public.cuentas to authenticated;
grant select, insert, update, delete on public.cuentas to service_role;
create function privado.es_admin() returns boolean language sql stable security definer set search_path = ''
as $f$ select exists(select 1 from public.cuentas where id = (select auth.uid()) and es_admin) $f$;
create function privado.es_hijo(p uuid) returns boolean language sql stable security definer set search_path = ''
as $f$ select exists(select 1 from public.cuentas c where c.id = p and c.padre_id = (select auth.uid()) and exists(select 1 from public.cuentas yo where yo.id = (select auth.uid()) and yo.rol = 'padre')) $f$;
revoke all on function privado.es_admin(), privado.es_hijo(uuid) from public, anon;
grant execute on function privado.es_admin(), privado.es_hijo(uuid) to authenticated;
create policy "ver mi cuenta, hijos o todo si admin" on public.cuentas for select to authenticated using (id = (select auth.uid()) or padre_id = (select auth.uid()) or (select privado.es_admin()));
create policy "padre o admin ve perfiles" on public.profiles for select to authenticated using (privado.es_hijo(id) or (select privado.es_admin()));
create policy "padre ve avance de hijos" on public.progress for select to authenticated using (privado.es_hijo(user_id));

-- 3. Exámenes y certificados
create table public.intentos (id uuid primary key default gen_random_uuid(), alumno_id uuid not null references auth.users(id) on delete cascade, curso text not null check (curso in ('matematicas','ingles','lenguaje')), nivel text not null check (nivel in ('5p','6p','1s','2s')), inicio timestamptz not null default now(), vence timestamptz not null, entregado timestamptz, nota integer, total integer not null, aprobado boolean);
create index intentos_por_alumno on public.intentos (alumno_id, inicio);
create table public.claves_examen (intento_id uuid primary key references public.intentos(id) on delete cascade, preguntas jsonb not null, respuestas jsonb not null);
create table public.certificados (codigo text primary key default upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)), intento_id uuid not null unique references public.intentos(id) on delete cascade, alumno_id uuid not null references auth.users(id) on delete cascade, curso text not null, nivel text not null, titulo text not null, apodo text not null, nota integer not null, total integer not null, emitido timestamptz not null default now());
create index certificados_por_alumno on public.certificados (alumno_id);
alter table public.intentos enable row level security;
alter table public.claves_examen enable row level security;
alter table public.certificados enable row level security;
revoke all on public.intentos, public.claves_examen, public.certificados from anon, authenticated;
grant select on public.intentos, public.certificados to authenticated;
grant all on public.intentos, public.claves_examen, public.certificados to service_role;
create policy "ver intentos propios, de hijos o admin" on public.intentos for select to authenticated using (alumno_id = (select auth.uid()) or privado.es_hijo(alumno_id) or (select privado.es_admin()));
create policy "ver certificados propios, de hijos o admin" on public.certificados for select to authenticated using (alumno_id = (select auth.uid()) or privado.es_hijo(alumno_id) or (select privado.es_admin()));

-- Además existe el esquema "respaldo" con copias de profiles, progress y cuentas
-- hechas antes de crear las tablas de exámenes.
