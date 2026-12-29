-- Surveyor · ping para que Supabase no pause el proyecto
--
-- En el plan Free, Supabase pausa el proyecto después de 7 días sin actividad.
-- Un workflow de GitHub Actions (.github/workflows/keep-supabase-awake.yml) llama
-- a esta función una vez por día por la API REST, y eso cuenta como actividad.
--
-- No lee ni modifica ninguna tabla: solo devuelve la hora del servidor.

create or replace function public.ping()
returns timestamptz
language sql
stable
security invoker
as $$
  select now();
$$;

-- El workflow llama con la clave publishable (rol anon); la app, con su sesión (authenticated).
grant execute on function public.ping() to anon, authenticated;
