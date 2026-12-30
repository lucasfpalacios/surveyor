-- Surveyor · perfil de cada perito: nombre y foto
--
-- Cómo funciona:
-- 1. Cada perito puede cambiar su nombre y su foto desde la app (Perfil).
-- 2. La foto se guarda en el bucket privado `avatars`, en una carpeta con el número
--    de la persona: avatars/<person_id>/<archivo>.jpg. En `people` queda solo la ruta.
-- 3. Así el mismo perito ve su nombre y su foto en todos sus dispositivos.
-- 4. Cada perito solo puede cambiar lo suyo. Todos los peritos activos pueden ver
--    las fotos de los demás (para el panel de administración más adelante).

-- Ruta de la foto dentro del bucket `avatars` (vacía = sin foto)
alter table people add column avatar_path text;  -- ruta en el bucket avatars

-- ¿Qué persona usa este dispositivo?
create function my_person_id() returns bigint
language sql stable security definer set search_path = public as $$
  select person_id from devices where user_id = auth.uid();
$$;

revoke all on function my_person_id() from public, anon;
grant execute on function my_person_id() to authenticated;

-- my_access ahora también devuelve el número de persona y la ruta de la foto.
-- Cambia lo que devuelve, así que hay que borrarla y volver a crearla.
drop function my_access();

create function my_access()
returns table (active boolean, full_name text, role text, person_id bigint, avatar_path text)
language plpgsql security definer set search_path = public as $$
begin
  update devices set last_seen_at = now() where user_id = auth.uid();
  return query
    select p.active, p.full_name, p.role, p.id, p.avatar_path
    from devices d join people p on p.id = d.person_id
    where d.user_id = auth.uid();
end $$;

revoke all on function my_access() from public, anon;
grant execute on function my_access() to authenticated;

-- Cambiar el nombre y la foto propios.
-- Solo toca la fila de quien llama, y solo si sigue activo.
create function update_my_profile(p_full_name text, p_avatar_path text) returns void
language plpgsql security definer set search_path = public as $$
declare
  me   bigint := my_person_id();
  name text   := trim(coalesce(p_full_name, ''));
begin
  if me is null or not exists (select 1 from people where id = me and active) then
    raise exception 'not_active';
  end if;
  if name = '' or char_length(name) > 80 then
    raise exception 'invalid_name';
  end if;
  -- La foto tiene que estar en la carpeta propia: '<person_id>/...'
  if p_avatar_path is not null
     and left(p_avatar_path, char_length(me::text) + 1) <> me::text || '/' then
    raise exception 'invalid_avatar_path';
  end if;
  update people set full_name = name, avatar_path = p_avatar_path where id = me;
end $$;

revoke all on function update_my_profile(text, text) from public, anon;
grant execute on function update_my_profile(text, text) to authenticated;

-- Bucket privado para las fotos: hasta 2 MB, solo JPEG
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 2097152, array['image/jpeg'])
on conflict (id) do nothing;

-- Ver fotos: cualquier perito activo
create policy "peritos activos ven fotos" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and public.is_active_member());

-- Subir, reemplazar y borrar: solo en la carpeta propia
create policy "peritos suben su foto" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars' and public.is_active_member()
    and (storage.foldername(name))[1] = public.my_person_id()::text
  );

create policy "peritos cambian su foto" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars' and public.is_active_member()
    and (storage.foldername(name))[1] = public.my_person_id()::text
  )
  with check (
    bucket_id = 'avatars' and public.is_active_member()
    and (storage.foldername(name))[1] = public.my_person_id()::text
  );

create policy "peritos borran su foto" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars' and public.is_active_member()
    and (storage.foldername(name))[1] = public.my_person_id()::text
  );
