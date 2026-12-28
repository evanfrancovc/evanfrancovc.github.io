-- REGISTRO de la base de datos que se usa de verdad, al 28 de diciembre de 2026.
-- No ejecutar en el proyecto real: todo esto ya está aplicado.
-- Comparado con la estructura real, sin leer datos de usuarios.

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
  course text not null default 'ingles' check (course in ('ingles','matematicas','lenguaje','caligrafia','sociales')),
  primary key (user_id, course)
);
alter table public.profiles enable row level security;
alter table public.progress enable row level security;
-- Cada usuario ve, crea y cambia solo lo suyo. Nadie puede borrar: no hay regla para eso.
create policy "ver mi perfil" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "crear mi perfil" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "cambiar mi perfil" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "ver mi progreso" on public.progress for select to authenticated using (user_id = (select auth.uid()));
create policy "crear mi progreso" on public.progress for insert to authenticated with check (user_id = (select auth.uid()));
create policy "cambiar mi progreso" on public.progress for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- Pendiente: estas dos tablas conservan todos los permisos por defecto para anon y
-- authenticated. Las reglas RLS protegen las filas, pero conviene quitar los que sobran.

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

-- 3b. Cursos agregados el 28 de diciembre de 2026: la regla de progress quedó así.
alter table public.progress drop constraint progress_course_check;
alter table public.progress add constraint progress_course_check check (course in ('ingles','matematicas','lenguaje','caligrafia','sociales','naturales','fisica','quimica'));
-- Antes se guardó la copia respaldo.progress_antes_ciencias, cerrada para anon y authenticated.

-- 4. Lo que existe y no se crea arriba
-- * Función public.rls_auto_enable() y aviso automático (event trigger) "ensure_rls":
--   encienden RLS en cada tabla nueva de public. Pendiente: quitarle el permiso público.
-- * Esquema "respaldo", cerrado para anon y authenticated, con tres copias hechas antes de los
--   exámenes: profiles_antes_c1, progress_antes_c1 y cuentas_antes_c1.
--   Y progress_antes_sociales, de antes de permitir el curso "sociales".
-- * Las funciones del servidor "cuentas" y "examen": ver la carpeta functions/.
