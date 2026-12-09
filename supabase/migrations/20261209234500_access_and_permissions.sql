-- Surveyor · acceso por invitación y permisos
--
-- Cómo funciona:
-- 1. Kevin o Lucas cargan una persona en `people`, con su código de invitación.
-- 2. En cada dispositivo, la app entra como usuario anónimo de Supabase y canjea el código
--    con la función `redeem_invite`. Ese dispositivo queda anotado en `devices`.
-- 3. Una persona puede tener varios dispositivos (celular, tablet, computadora).
-- 4. Para dar de baja: `active = false` en `people`. Todos sus dispositivos pierden
--    el acceso la próxima vez que se conecten.

create table people (
  id           bigint generated always as identity primary key,
  full_name    text not null,
  invite_code  text not null unique,              -- ej. 'K7M-2Q4'
  role         text not null default 'inspector' check (role in ('inspector', 'admin')),
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);

create table devices (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  person_id     bigint not null references people(id) on delete cascade,
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now()
);

alter table people  enable row level security;
alter table devices enable row level security;

-- ¿El usuario de este dispositivo pertenece a una persona activa?
create function is_active_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from devices d join people p on p.id = d.person_id
    where d.user_id = auth.uid() and p.active
  );
$$;

-- ¿Es administrador (Kevin o Lucas)?
create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from devices d join people p on p.id = d.person_id
    where d.user_id = auth.uid() and p.active and p.role = 'admin'
  );
$$;

-- Canjear el código de invitación en este dispositivo
create function redeem_invite(code text) returns table (full_name text, role text)
language plpgsql security definer set search_path = public as $$
declare p people;
begin
  if auth.uid() is null then
    raise exception 'not_signed_in';
  end if;
  select * into p from people
   where upper(invite_code) = upper(trim(code)) and active;
  if not found then
    raise exception 'invalid_code';
  end if;
  insert into devices (user_id, person_id) values (auth.uid(), p.id)
  on conflict (user_id) do update set person_id = excluded.person_id, last_seen_at = now();
  return query select p.full_name, p.role;
end $$;

-- Consultar el acceso al sincronizar (la app lo llama cuando hay señal)
create function my_access() returns table (active boolean, full_name text, role text)
language plpgsql security definer set search_path = public as $$
begin
  update devices set last_seen_at = now() where user_id = auth.uid();
  return query
    select p.active, p.full_name, p.role
    from devices d join people p on p.id = d.person_id
    where d.user_id = auth.uid();
end $$;

revoke all on function redeem_invite(text) from public, anon;
revoke all on function my_access() from public, anon;
grant execute on function redeem_invite(text) to authenticated;
grant execute on function my_access() to authenticated;
grant execute on function is_active_member() to authenticated;
grant execute on function is_admin() to authenticated;

-- Contenido: los peritos activos leen; los administradores cargan y editan.
-- (El panel de Supabase que usan Kevin y Lucas no pasa por estas reglas.)
do $$
declare t text;
begin
  foreach t in array array['commodities','standards','factors','standard_limits','contracts','contract_terms','external_links','content_version']
  loop
    execute format('grant select on %I to authenticated', t);
    execute format('create policy "peritos activos leen" on %I for select to authenticated using (is_active_member())', t);
    if t <> 'content_version' then
      execute format('grant insert, update, delete on %I to authenticated', t);
      execute format('create policy "admins cargan" on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
    end if;
  end loop;
end $$;

-- Los contratos sin publicar solo los ven los administradores
drop policy "peritos activos leen" on contracts;
create policy "peritos activos leen" on contracts for select to authenticated
  using (is_active_member() and (published or is_admin()));

-- Personas y dispositivos: solo administradores (los peritos usan redeem_invite y my_access)
grant select, insert, update, delete on people, devices to authenticated;
create policy "admins gestionan" on people  for all to authenticated using (is_admin()) with check (is_admin());
create policy "admins gestionan" on devices for all to authenticated using (is_admin()) with check (is_admin());
