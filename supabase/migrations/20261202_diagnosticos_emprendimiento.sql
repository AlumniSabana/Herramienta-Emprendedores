-- Migración: resultados del Diagnóstico de emprendimiento (15 dimensiones, 124 afirmaciones).
-- Ejecutar en el SQL Editor de Supabase (primero en el proyecto de prueba, luego en producción).
-- No modifica ninguna tabla existente. Es idempotente. Mismo patrón de seguridad que diagnosticos_emprendedor.

-- Postgres no admite subconsultas dentro de CHECK: se usan funciones inmutables.
create or replace function public.emprendimiento_num_claves(j jsonb)
returns integer
language sql
immutable
as $$
  select case when jsonb_typeof(j) = 'object' then (select count(*)::integer from jsonb_object_keys(j)) else 0 end
$$;

create table if not exists public.diagnosticos_emprendimiento (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  venture_name  text not null,
  answers       jsonb not null,
  -- Arreglo de 15 elementos { id, average, stage } en el orden de las dimensiones.
  result        jsonb not null,
  created_at    timestamptz not null default now(),
  constraint emprendimiento_nombre_largo check (char_length(btrim(venture_name)) between 2 and 120),
  constraint emprendimiento_answers_124 check (public.emprendimiento_num_claves(answers) = 124),
  constraint emprendimiento_result_15 check (jsonb_typeof(result) = 'array' and jsonb_array_length(result) = 15)
);

create index if not exists emprendimiento_user_created_idx
  on public.diagnosticos_emprendimiento (user_id, created_at desc);

alter table public.diagnosticos_emprendimiento enable row level security;

-- Solo la propia persona, y solo para filas suyas. Sin update ni delete: es un historial.
drop policy if exists "emprendimiento_select_propios" on public.diagnosticos_emprendimiento;
create policy "emprendimiento_select_propios"
  on public.diagnosticos_emprendimiento
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "emprendimiento_insert_propios" on public.diagnosticos_emprendimiento;
create policy "emprendimiento_insert_propios"
  on public.diagnosticos_emprendimiento
  for insert to authenticated
  with check (user_id = auth.uid());

-- Privilegios mínimos: nada para anon; select e insert para authenticated.
revoke all on public.diagnosticos_emprendimiento from anon, authenticated;
grant select, insert on public.diagnosticos_emprendimiento to authenticated;
