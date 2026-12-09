-- Surveyor · contenido de la app
-- Cada texto que ve el perito tiene tres columnas: _es, _en y _pt.
-- Así Kevin lo edita desde el panel de Supabase como si fuera una planilla.

-- Mercaderías (soja, maíz, trigo pan...)
create table commodities (
  id          text primary key,                 -- 'maiz', 'soja'
  name_es     text not null,
  name_en     text not null default '',
  name_pt     text not null default '',
  color_bg    text not null,                    -- color del grano, ej. '#F6B417'
  color_ink   text not null,                    -- color del texto sobre ese fondo
  photo_path  text,                             -- foto principal en Storage
  sort_order  int  not null default 0
);

-- Normas de cada mercadería (ej. Norma XII de maíz)
create table standards (
  id            bigint generated always as identity primary key,
  commodity_id  text not null references commodities(id) on delete cascade,
  code          text not null,                  -- 'Norma XII'
  resolution    text,                           -- 'Res. SAGyP 1075/94'
  kind          text not null check (kind in ('grades', 'base_tolerance')),
  note_es       text not null default '',
  note_en       text not null default '',
  note_pt       text not null default '',
  valid_from    date,
  source_url    text
);

-- Rubros (dañados, materias extrañas...) y subrubros (dañados por calor, fermentados...)
create table factors (
  id              bigint generated always as identity primary key,
  commodity_id    text not null references commodities(id) on delete cascade,
  parent_id       bigint references factors(id) on delete cascade,  -- vacío = rubro; con valor = subrubro
  name_es         text not null,
  name_en         text not null default '',
  name_pt         text not null default '',
  description_es  text not null default '',
  description_en  text not null default '',
  description_pt  text not null default '',
  photo_path      text,
  sort_order      int not null default 0
);

-- Valores de cada norma: máximos por grado o base y tolerancia
create table standard_limits (
  id           bigint generated always as identity primary key,
  standard_id  bigint not null references standards(id) on delete cascade,
  factor_id    bigint references factors(id) on delete cascade,
  label_es     text not null default '',        -- para valores que no son un rubro (ej. 'Peso hectolítrico mínimo')
  label_en     text not null default '',
  label_pt     text not null default '',
  grade        smallint,                        -- 1, 2, 3; vacío si la norma es por base y tolerancia
  kind         text not null check (kind in ('min', 'max', 'base', 'tolerance')),
  value        numeric not null,
  unit         text not null default '%',
  sort_order   int not null default 0
);

-- Contratos comerciales (ANEC 41, GAFTA, FOSFA, OAIC)
create table contracts (
  id             bigint generated always as identity primary key,
  code           text not null,                 -- 'ANEC 41'
  commodity_id   text references commodities(id),
  section_es     text not null default '',      -- 'Calidad', 'Muestreo'
  section_en     text not null default '',
  section_pt     text not null default '',
  summary_es     text not null default '',
  summary_en     text not null default '',
  summary_pt     text not null default '',
  official_url   text,
  has_sampling_calculator boolean not null default false,
  published      boolean not null default false,
  sort_order     int not null default 0
);

-- Cláusulas o valores clave de cada contrato
create table contract_terms (
  id           bigint generated always as identity primary key,
  contract_id  bigint not null references contracts(id) on delete cascade,
  label_es     text not null,
  label_en     text not null default '',
  label_pt     text not null default '',
  value        text not null,                   -- '18,5 %', '1 % · máx. 2 %'
  sort_order   int not null default 0
);

-- Enlaces externos (sitios web y el bot de Telegram)
create table external_links (
  id              bigint generated always as identity primary key,
  name            text not null,
  description_es  text not null default '',
  description_en  text not null default '',
  description_pt  text not null default '',
  url             text not null,
  kind            text not null default 'web' check (kind in ('web', 'telegram')),
  sort_order      int not null default 0
);

-- Versión del contenido: sube sola con cada cambio.
-- La app compara este número para saber si tiene que descargar de nuevo.
create table content_version (
  id          boolean primary key default true check (id),  -- una sola fila
  version     bigint not null default 1,
  updated_at  timestamptz not null default now()
);
insert into content_version default values;

create function bump_content_version() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update content_version set version = version + 1, updated_at = now();
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['commodities','standards','factors','standard_limits','contracts','contract_terms','external_links']
  loop
    execute format('create trigger bump_version after insert or update or delete on %I for each statement execute function bump_content_version()', t);
  end loop;
end $$;

-- Seguridad: todas las tablas cerradas por defecto.
-- Los permisos de lectura (peritos activos) y de carga (Kevin y Lucas) se agregan en el próximo paso.
alter table commodities      enable row level security;
alter table standards        enable row level security;
alter table factors          enable row level security;
alter table standard_limits  enable row level security;
alter table contracts        enable row level security;
alter table contract_terms   enable row level security;
alter table external_links   enable row level security;
alter table content_version  enable row level security;
