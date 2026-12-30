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
-- Los permisos que sobraban en estas dos tablas se quitan en la parte 3c.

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

-- 3b-2. Curso de Teclado, 28 de diciembre de 2026, con aprobación del papá.
create table respaldo.progress_antes_teclado as table public.progress;
alter table respaldo.progress_antes_teclado enable row level security;
revoke all on respaldo.progress_antes_teclado from public, anon, authenticated;
alter table public.progress drop constraint progress_course_check;
alter table public.progress add constraint progress_course_check check (course in ('ingles','matematicas','lenguaje','caligrafia','sociales','naturales','fisica','quimica','teclado'));

-- 3b-3. Curso de Inglés desde cero, 30 de diciembre de 2026, con aprobación del papá.
create table respaldo.progress_antes_ingles_v2 as table public.progress;
alter table respaldo.progress_antes_ingles_v2 enable row level security;
revoke all on respaldo.progress_antes_ingles_v2 from public, anon, authenticated;
alter table public.progress drop constraint progress_course_check;
alter table public.progress add constraint progress_course_check check (course in ('ingles','matematicas','lenguaje','caligrafia','sociales','naturales','fisica','quimica','teclado','ingles_v2'));

-- 3b-4. Curso de Computación, 30 de diciembre de 2026, con aprobación del papá.
create table respaldo.progress_antes_computacion as table public.progress;
alter table respaldo.progress_antes_computacion enable row level security;
revoke all on respaldo.progress_antes_computacion from public, anon, authenticated;
alter table public.progress drop constraint progress_course_check;
alter table public.progress add constraint progress_course_check check (course in ('ingles','matematicas','lenguaje','caligrafia','sociales','naturales','fisica','quimica','teclado','ingles_v2','computacion'));

-- 3c. Nombre del certificado, permisos y límite de exámenes, 28 de diciembre de 2026.
-- El papá fija el nombre del certificado. Nadie lo escribe desde el navegador: "cuentas" es de solo lectura.
alter table public.cuentas add column nombre_certificado text check (char_length(nombre_certificado) between 2 and 60);
-- Vacío = el papá todavía no escribió el nombre; se completa cuando lo escribe.
alter table public.certificados alter column apodo drop not null;

-- Quitar los permisos que ninguna página usa. Las reglas RLS no cambian.
revoke all on public.profiles, public.progress from anon, authenticated;
grant select, insert, update on public.profiles, public.progress to authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- Empezar un examen en un solo paso: si dos pedidos llegan a la vez, el segundo espera al primero.
-- Devuelve el examen abierto o uno nuevo. Sin filas = llegó al límite de 24 horas.
create function public.empezar_examen(p_alumno uuid, p_curso text, p_nivel text, p_minutos int, p_por_dia int, p_preguntas jsonb, p_respuestas jsonb)
returns table (intento uuid, vence timestamptz, preguntas jsonb) language plpgsql set search_path = '' as $f$
declare v_id uuid; v_vence timestamptz := now() + make_interval(mins => p_minutos);
begin
  perform pg_advisory_xact_lock(hashtextextended('examen:' || p_alumno::text, 0));
  return query select i.id, i.vence, c.preguntas from public.intentos i join public.claves_examen c on c.intento_id = i.id
    where i.alumno_id = p_alumno and i.curso = p_curso and i.nivel = p_nivel and i.entregado is null and i.vence > now()
    order by i.inicio desc limit 1;
  if found then return; end if;
  if (select count(*) from public.intentos i where i.alumno_id = p_alumno and i.inicio > now() - interval '24 hours') >= p_por_dia then return; end if;
  insert into public.intentos (alumno_id, curso, nivel, total, vence)
    values (p_alumno, p_curso, p_nivel, jsonb_array_length(p_preguntas), v_vence) returning id into v_id;
  insert into public.claves_examen (intento_id, preguntas, respuestas) values (v_id, p_preguntas, p_respuestas);
  return query select v_id, v_vence, p_preguntas;
end $f$;
revoke all on function public.empezar_examen(uuid, text, text, int, int, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.empezar_examen(uuid, text, text, int, int, jsonb, jsonb) to service_role;

-- 3d. Más exámenes, 28 de diciembre de 2026.
-- "examen" dice cuál se rindió (por ejemplo "ingles-2"). En los intentos antiguos queda vacío: eran "curso-nivel".
alter table public.intentos add column examen text;
alter table public.intentos drop constraint intentos_curso_check;
alter table public.intentos add constraint intentos_curso_check check (curso in ('ingles','matematicas','lenguaje','sociales','naturales','fisica','quimica'));

-- Preguntas de los exámenes que no son de Matemáticas. Solo las lee el servidor: no se copian en GitHub.
create table public.banco_examen (
  id bigint generated always as identity primary key,
  examen text not null check (examen ~ '^[a-z]+(-[a-z0-9]+)?$'),
  tema text not null,
  pregunta text not null,
  correcta text not null,
  falsas text[] not null check (cardinality(falsas) = 3 and not correcta = any(falsas)),
  activa boolean not null default true,
  unique (examen, pregunta, correcta)
);
alter table public.banco_examen enable row level security;
revoke all on public.banco_examen from public, anon, authenticated;
grant select on public.banco_examen to service_role;

-- Igual que la función anterior, pero el límite de 24 horas se cuenta por examen. Sin filas = llegó al límite.
create function public.empezar_examen(p_alumno uuid, p_examen text, p_curso text, p_nivel text, p_minutos int, p_por_dia int, p_preguntas jsonb, p_respuestas jsonb)
returns table (intento uuid, vence timestamptz, preguntas jsonb) language plpgsql set search_path = '' as $f$
declare v_id uuid; v_vence timestamptz := now() + make_interval(mins => p_minutos);
begin
  perform pg_advisory_xact_lock(hashtextextended('examen:' || p_alumno::text, 0));
  return query select i.id, i.vence, c.preguntas from public.intentos i join public.claves_examen c on c.intento_id = i.id
    where i.alumno_id = p_alumno and coalesce(i.examen, i.curso || '-' || i.nivel) = p_examen and i.entregado is null and i.vence > now()
    order by i.inicio desc limit 1;
  if found then return; end if;
  if (select count(*) from public.intentos i where i.alumno_id = p_alumno and coalesce(i.examen, i.curso || '-' || i.nivel) = p_examen
      and i.inicio > now() - interval '24 hours') >= p_por_dia then return; end if;
  insert into public.intentos (alumno_id, examen, curso, nivel, total, vence)
    values (p_alumno, p_examen, p_curso, p_nivel, jsonb_array_length(p_preguntas), v_vence) returning id into v_id;
  insert into public.claves_examen (intento_id, preguntas, respuestas) values (v_id, p_preguntas, p_respuestas);
  return query select v_id, v_vence, p_preguntas;
end $f$;
revoke all on function public.empezar_examen(uuid, text, text, text, int, int, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.empezar_examen(uuid, text, text, text, int, int, jsonb, jsonb) to service_role;
-- La función anterior, sin p_examen, se quitó cuando ya nadie la usaba.
drop function public.empezar_examen(uuid, text, text, int, int, jsonb, jsonb);

-- 3e. Plan de estudio del día, 29 de diciembre de 2026, con aprobación del papá.
-- El navegador solo lee: cada alumno el suyo y el papá los de sus hijos. Se escribe desde el servidor.
create table public.planes (
  alumno_id uuid not null references auth.users(id) on delete cascade,
  dia date not null,
  plan jsonb not null check (coalesce(jsonb_typeof(plan->'materias') = 'array', false) and pg_column_size(plan) < 20000),
  creado timestamptz not null default now(),
  primary key (alumno_id, dia)
);
alter table public.planes enable row level security;
revoke all on public.planes from public, anon, authenticated;
grant select on public.planes to authenticated;
grant select, insert, update, delete on public.planes to service_role;
create policy "ver mi plan o el de mis hijos" on public.planes for select to authenticated using (alumno_id = (select auth.uid()) or privado.es_hijo(alumno_id));

-- 3f. Avisos de tareas en papel, 30 de diciembre de 2026, con aprobación del papá.
-- El alumno avisa que terminó su hoja y solo su papá o mamá la aprueba o pide repetirla. Para otro curso en papel, amplía el check de "curso".
create table public.entregas (
  alumno_id uuid not null references auth.users(id) on delete cascade,
  dia date not null,
  curso text not null check (curso in ('caligrafia')),
  estado text not null default 'por_revisar' check (estado in ('por_revisar','aprobada','repetir')),
  avisado timestamptz not null default now(),
  revisado timestamptz,
  primary key (alumno_id, dia, curso)
);
alter table public.entregas enable row level security;
revoke all on public.entregas from public, anon, authenticated;
-- El navegador solo puede escribir estas columnas; las horas las pone la base de datos.
grant select, insert (alumno_id, dia, curso), update (estado) on public.entregas to authenticated;
grant select, insert, update, delete on public.entregas to service_role;
create policy "ver mis entregas o las de mis hijos" on public.entregas for select to authenticated using (alumno_id = (select auth.uid()) or privado.es_hijo(alumno_id));
-- El día es el de Bolivia, con un día de margen por la hora del dispositivo.
create policy "el alumno avisa" on public.entregas for insert to authenticated with check (
  alumno_id = (select auth.uid()) and estado = 'por_revisar'
  and exists (select 1 from public.cuentas c where c.id = (select auth.uid()) and c.rol = 'alumno')
  and dia between (now() at time zone 'America/La_Paz')::date - 1 and (now() at time zone 'America/La_Paz')::date + 1);
create policy "el alumno avisa que la repitio" on public.entregas for update to authenticated
  using (alumno_id = (select auth.uid()) and estado = 'repetir') with check (alumno_id = (select auth.uid()) and estado = 'por_revisar');
create policy "el papa revisa" on public.entregas for update to authenticated
  using (privado.es_hijo(alumno_id) and estado = 'por_revisar') with check (privado.es_hijo(alumno_id) and estado in ('aprobada','repetir'));
create function privado.fechar_entrega() returns trigger language plpgsql set search_path = '' as $f$
begin
  if new.estado = 'por_revisar' then new.avisado := now(); new.revisado := null; else new.revisado := now(); end if;
  return new;
end $f$;
revoke all on function privado.fechar_entrega() from public, anon, authenticated;
create trigger fechar_entrega before insert or update on public.entregas for each row execute function privado.fechar_entrega();

-- 4. Lo que existe y no se crea arriba
-- * Función public.rls_auto_enable() y aviso automático (event trigger) "ensure_rls":
--   encienden RLS en cada tabla nueva de public. Nadie puede llamarla
--   desde el navegador.
-- * Esquema "respaldo", cerrado para anon y authenticated, para copias hechas antes de los cambios.
--   Quedan progress_antes_ciencias y progress_antes_teclado, que se borran a más tardar el 27-01-2027, y progress_antes_ingles_v2 y progress_antes_computacion, a más tardar el 29-01-2027. Las demás se borraron el 28-12-2026 (issue 21).
-- * Las funciones del servidor "cuentas" y "examen": ver la carpeta functions/.
