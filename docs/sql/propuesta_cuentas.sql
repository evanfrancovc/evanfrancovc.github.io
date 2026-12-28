-- ❌ DISEÑO DESCARTADO. NO EJECUTAR. Se guarda solo como historia.
-- El SQL que se usa de verdad está en ../../supabase/esquema.sql
-- ============================================================
-- PROPUESTA. NO EJECUTADA EN SUPABASE.
-- 👨 Antes de usarla: leerla juntos, guardar una copia de las tablas
-- y probarla primero con una familia inventada.
-- No toca ni borra las tablas actuales (profiles y progress).
-- La explicación está en docs/DISENO_CUENTAS.md
-- ============================================================
begin;
-- Freno: si alguien lo ejecuta por error, se detiene aquí y no cambia nada.
do $$ begin raise exception 'Diseño descartado: usa supabase/esquema.sql'; end $$;

-- "privado" es un esquema que la API de Supabase no muestra.
-- No lo agregues a "Exposed schemas" en el panel.
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

-- ---------- 1. Familias, tutores y alumnos ----------
create table public.familias (
  id uuid primary key default gen_random_uuid(),
  dueno_id uuid not null unique references auth.users(id) on delete cascade,
  creada timestamptz not null default now()
);
create table public.tutores (
  familia_id uuid not null references public.familias(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (familia_id, user_id)
);
create index tutores_por_usuario on public.tutores (user_id);

create table public.alumnos (
  id uuid primary key default gen_random_uuid(),
  familia_id uuid not null references public.familias(id) on delete cascade,
  apodo text not null check (char_length(apodo) between 2 and 20),
  nivel text not null check (nivel in ('5p','6p','1s','2s')),
  creado timestamptz not null default now(),
  unique (familia_id, apodo)
);

-- ---------- 2. Avance: una fila por alumno y curso ----------
create table public.progreso (
  alumno_id uuid not null references public.alumnos(id) on delete cascade,
  curso text not null check (curso in ('ingles','matematicas','lenguaje','caligrafia')),
  data jsonb not null default '{}' check (pg_column_size(data) < 200000),
  version integer not null default 1,
  actualizado timestamptz not null default now(),
  primary key (alumno_id, curso)
);

-- ---------- 3. Exámenes, intentos y certificados ----------
create table public.examenes (
  id text primary key,
  curso text not null check (curso in ('ingles','matematicas','lenguaje','caligrafia')),
  nivel text not null check (nivel in ('5p','6p','1s','2s')),
  titulo text not null,
  preguntas integer not null check (preguntas between 5 and 50),
  minimo integer not null check (minimo > 0),
  minutos integer not null default 30 check (minutos between 1 and 180),
  activo boolean not null default false,
  check (minimo <= preguntas)
);
-- Las respuestas correctas viven aquí y nunca se envían al navegador.
create table privado.banco (
  id bigint generated always as identity primary key,
  examen_id text not null references public.examenes(id) on delete restrict,
  enunciado text not null,
  opciones jsonb not null check (jsonb_typeof(opciones) = 'array'),
  correcta integer not null check (correcta >= 0),
  check (correcta < jsonb_array_length(opciones))
);
create index banco_por_examen on privado.banco (examen_id);

create table public.intentos (
  id uuid primary key default gen_random_uuid(),
  alumno_id uuid not null references public.alumnos(id) on delete cascade,
  examen_id text not null references public.examenes(id) on delete restrict,
  inicio timestamptz not null default now(),
  vence timestamptz not null,
  entregado timestamptz,
  nota integer,
  total integer not null,
  aprobado boolean
);
create index intentos_por_alumno on public.intentos (alumno_id, examen_id, inicio);
create table privado.intento_preguntas (
  intento_id uuid not null references public.intentos(id) on delete cascade,
  pregunta_id bigint not null references privado.banco(id) on delete restrict,
  primary key (intento_id, pregunta_id)
);

create table public.certificados (
  codigo text primary key default upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),
  intento_id uuid not null unique references public.intentos(id) on delete cascade,
  alumno_id uuid not null references public.alumnos(id) on delete cascade,
  curso text not null,
  nivel text not null,
  titulo text not null,
  apodo text not null,
  nota integer not null,
  total integer not null,
  emitido timestamptz not null default now()
);
create index certificados_por_alumno on public.certificados (alumno_id);

-- ---------- 4. Funciones de permiso ----------
create function privado.mis_familias() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select familia_id from public.tutores where user_id = (select auth.uid())
$$;
create function privado.mis_alumnos() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select a.id from public.alumnos a
  join public.tutores t on t.familia_id = a.familia_id
  where t.user_id = (select auth.uid())
$$;
-- Verdadero si la contraseña se escribió hace menos de 15 minutos.
create function privado.clave_reciente() returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from jsonb_array_elements(coalesce((select auth.jwt()) -> 'amr', '[]'::jsonb)) m
    where m ->> 'method' = 'password'
      and to_timestamp((m ->> 'timestamp')::double precision) > now() - interval '15 minutes')
$$;

-- ---------- 5. Disparadores ----------
create function privado.subir_version() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.version := old.version + 1;
  new.actualizado := now();
  return new;
end $$;
create trigger progreso_version before update on public.progreso
  for each row execute function privado.subir_version();

create function privado.limite_alumnos() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.familias where id = new.familia_id for update;
  if (select count(*) from public.alumnos where familia_id = new.familia_id) >= 6 then
    raise exception 'Una familia puede tener hasta 6 alumnos';
  end if;
  return new;
end $$;
create trigger alumnos_limite before insert on public.alumnos
  for each row execute function privado.limite_alumnos();

-- ---------- 6. Reglas RLS y permisos ----------
alter table public.familias enable row level security;
alter table public.tutores enable row level security;
alter table public.alumnos enable row level security;
alter table public.progreso enable row level security;
alter table public.examenes enable row level security;
alter table public.intentos enable row level security;
alter table public.certificados enable row level security;
alter table privado.banco enable row level security;
alter table privado.intento_preguntas enable row level security;

revoke all on public.familias, public.tutores, public.alumnos, public.progreso,
  public.examenes, public.intentos, public.certificados from anon, authenticated;
revoke all on all tables in schema privado from public, anon, authenticated;

grant select on public.familias, public.tutores, public.alumnos, public.progreso,
  public.examenes, public.intentos, public.certificados to authenticated;
grant insert (familia_id, apodo, nivel), update (apodo, nivel), delete on public.alumnos to authenticated;
grant insert (alumno_id, curso, data), update (data) on public.progreso to authenticated;
-- A propósito: nadie puede escribir en intentos ni en certificados desde el navegador.

create policy "ver mi familia" on public.familias for select to authenticated
  using (id in (select privado.mis_familias()));
create policy "ver tutores de mi familia" on public.tutores for select to authenticated
  using (familia_id in (select privado.mis_familias()));

create policy "ver mis alumnos" on public.alumnos for select to authenticated
  using (familia_id in (select privado.mis_familias()));
create policy "agregar alumno" on public.alumnos for insert to authenticated
  with check (familia_id in (select privado.mis_familias()) and (select privado.clave_reciente()));
create policy "cambiar alumno" on public.alumnos for update to authenticated
  using (familia_id in (select privado.mis_familias()))
  with check (familia_id in (select privado.mis_familias()));
create policy "borrar alumno" on public.alumnos for delete to authenticated
  using (familia_id in (select privado.mis_familias()) and (select privado.clave_reciente()));

create policy "ver avance" on public.progreso for select to authenticated
  using (alumno_id in (select privado.mis_alumnos()));
create policy "crear avance" on public.progreso for insert to authenticated
  with check (alumno_id in (select privado.mis_alumnos()));
create policy "cambiar avance" on public.progreso for update to authenticated
  using (alumno_id in (select privado.mis_alumnos()))
  with check (alumno_id in (select privado.mis_alumnos()));

create policy "ver examenes activos" on public.examenes for select to authenticated
  using (activo);
create policy "ver intentos" on public.intentos for select to authenticated
  using (alumno_id in (select privado.mis_alumnos()));
create policy "ver certificados" on public.certificados for select to authenticated
  using (alumno_id in (select privado.mis_alumnos()));

-- ---------- 7. Crear la familia ----------
create function privado.crear_familia() returns uuid
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); f uuid;
begin
  if yo is null then raise exception 'Hay que iniciar sesión'; end if;
  insert into public.familias (dueno_id) values (yo) on conflict (dueno_id) do nothing;
  select id into f from public.familias where dueno_id = yo;
  insert into public.tutores (familia_id, user_id) values (f, yo) on conflict do nothing;
  return f;
end $$;

-- ---------- 8. Empezar un examen: el servidor elige las preguntas ----------
create function privado.empezar_examen(p_alumno uuid, p_examen text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e public.examenes; i public.intentos;
begin
  if p_alumno is null or not exists (select 1 from privado.mis_alumnos() x where x = p_alumno) then
    raise exception 'Ese alumno no es de tu familia';
  end if;
  -- Una petición a la vez por alumno.
  perform 1 from public.alumnos where id = p_alumno for update;
  select * into e from public.examenes where id = p_examen and activo;
  if not found then raise exception 'Ese examen no está disponible'; end if;

  -- Si hay un intento abierto se devuelve el mismo: no se pueden cambiar las preguntas.
  select * into i from public.intentos
   where alumno_id = p_alumno and examen_id = p_examen and entregado is null and vence > now()
   order by inicio desc limit 1;
  if not found then
    if (select count(*) from public.intentos where alumno_id = p_alumno
        and examen_id = p_examen and inicio > now() - interval '1 day') >= 5 then
      raise exception 'Ya hiciste 5 intentos en un día. Repasa y vuelve mañana';
    end if;
    if (select count(*) from privado.banco where examen_id = p_examen) < e.preguntas then
      raise exception 'Faltan preguntas en este examen';
    end if;
    insert into public.intentos (alumno_id, examen_id, vence, total)
      values (p_alumno, p_examen, now() + make_interval(mins => e.minutos), e.preguntas)
      returning * into i;
    insert into privado.intento_preguntas (intento_id, pregunta_id)
      select i.id, b.id from privado.banco b where b.examen_id = p_examen
      order by random() limit e.preguntas;
  end if;

  return jsonb_build_object('intento', i.id, 'vence', i.vence, 'preguntas',
    (select jsonb_agg(jsonb_build_object('id', b.id, 'enunciado', b.enunciado, 'opciones', b.opciones) order by b.id)
     from privado.intento_preguntas q join privado.banco b on b.id = q.pregunta_id
     where q.intento_id = i.id));
end $$;

-- ---------- 9. Entregar: el servidor corrige y da el certificado ----------
-- p_respuestas es {"id de la pregunta": número de opción}, contando desde 0.
create function privado.entregar_examen(p_intento uuid, p_respuestas jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare i public.intentos; e public.examenes; n integer := 0; ok boolean; a_tiempo boolean; c text;
begin
  select * into i from public.intentos where id = p_intento
    and alumno_id in (select privado.mis_alumnos()) for update;
  if not found then raise exception 'Ese intento no es de tu familia'; end if;
  if i.entregado is not null then raise exception 'Ese examen ya se entregó'; end if;
  select * into e from public.examenes where id = i.examen_id;

  a_tiempo := now() <= i.vence + interval '30 seconds';
  if a_tiempo then
    select count(*) into n from privado.intento_preguntas q
      join privado.banco b on b.id = q.pregunta_id
      where q.intento_id = i.id and p_respuestas ->> b.id::text = b.correcta::text;
  end if;
  ok := a_tiempo and n >= e.minimo;
  update public.intentos set entregado = now(), nota = n, aprobado = ok where id = i.id;

  if ok then
    insert into public.certificados (intento_id, alumno_id, curso, nivel, titulo, apodo, nota, total)
      select i.id, a.id, e.curso, e.nivel, e.titulo, a.apodo, n, i.total
      from public.alumnos a where a.id = i.alumno_id
      returning codigo into c;
  end if;
  return jsonb_build_object('nota', n, 'total', i.total, 'minimo', e.minimo,
    'a_tiempo', a_tiempo, 'aprobado', ok, 'certificado', c);
end $$;

-- ---------- 10. Puertas públicas: solo llaman a las funciones privadas ----------
create function public.crear_familia() returns uuid
language sql security invoker set search_path = '' as $$ select privado.crear_familia() $$;
create function public.empezar_examen(p_alumno uuid, p_examen text) returns jsonb
language sql security invoker set search_path = '' as $$ select privado.empezar_examen(p_alumno, p_examen) $$;
create function public.entregar_examen(p_intento uuid, p_respuestas jsonb) returns jsonb
language sql security invoker set search_path = '' as $$ select privado.entregar_examen(p_intento, p_respuestas) $$;

revoke execute on all functions in schema privado from public, anon, authenticated;
revoke execute on function public.crear_familia(), public.empezar_examen(uuid, text),
  public.entregar_examen(uuid, jsonb) from public, anon;
grant execute on function privado.mis_familias(), privado.mis_alumnos(), privado.clave_reciente(),
  privado.crear_familia(), privado.empezar_examen(uuid, text), privado.entregar_examen(uuid, jsonb),
  public.crear_familia(), public.empezar_examen(uuid, text), public.entregar_examen(uuid, jsonb)
  to authenticated;

commit;
