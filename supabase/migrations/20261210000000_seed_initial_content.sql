-- Surveyor · contenido inicial
-- Datos reales de las normas que envió Kevin el 28/11/2026 (originales en el vault, carpeta _fuentes).
-- Textos en español; las traducciones al inglés y portugués se completan después desde el panel.

-- Mercaderías y su color
insert into commodities (id, name_es, name_en, name_pt, color_bg, color_ink, sort_order) values
  ('soja',    'Soja',             'Soybeans',     'Soja',            '#CBD75C', '#1B2106', 1),
  ('maiz',    'Maíz',             'Corn',         'Milho',           '#F6B417', '#2A1900', 2),
  ('trigo',   'Trigo pan',        'Bread wheat',  'Trigo pão',       '#E8873A', '#2B1300', 3),
  ('girasol', 'Girasol',          'Sunflower',    'Girassol',        '#2A2A31', '#F4F1E8', 4),
  ('sorgo',   'Sorgo',            'Sorghum',      'Sorgo',           '#B5452A', '#FFF4EC', 5),
  ('cebada',  'Cebada forrajera', 'Feed barley',  'Cevada forrageira','#E7D99A', '#2A2410', 6);

-- Normas
insert into standards (commodity_id, code, resolution, kind, valid_from, note_es) values
  ('maiz',    'Norma XII',            'Res. SAGyP 1075/94',            'grades',         null,         'Tipos duro y dentado. Fuera de estándar con más de 14,5 % de humedad.'),
  ('soja',    'Norma XVII',           'Res. SAGyP 1075/94',            'base_tolerance', null,         'Sin grados: base de comercialización y tolerancia de recibo. Libre de insectos vivos.'),
  ('trigo',   'Norma XX',             'Res. SAGyP 1262/2004',          'grades',         '2006-10-01', 'Tipos duro y semiduro. Fuera de estándar con más de 14 % de humedad.'),
  ('girasol', 'Norma IX',             'Res. SAGyP 1075/94',            'base_tolerance', null,         'Materia grasa base 42 % sobre sustancia seca y limpia.'),
  ('sorgo',   'Norma XVIII (2025)',   'IF-2025-96657047-APN-DIYCPOV',  'grades',         null,         'Norma nueva 2025. Fuera de estándar con más de 15 % de humedad.'),
  ('cebada',  'Norma V · Anexo B',    'Res. SAGyP 1075/94',            'grades',         null,         'Cebada forrajera. Fuera de estándar con más de 14 % de humedad.');

-- Rubros (sin padre)
insert into factors (commodity_id, name_es, sort_order) values
  ('maiz','Granos dañados',1), ('maiz','Granos quebrados',2), ('maiz','Materias extrañas',3), ('maiz','Picados',4),
  ('soja','Materias extrañas',1), ('soja','Granos negros',2), ('soja','Quebrados y/o partidos',3), ('soja','Granos dañados',4), ('soja','Granos verdes',5),
  ('trigo','Materias extrañas',1), ('trigo','Ardidos y/o dañados por calor',2), ('trigo','Total dañados',3), ('trigo','Con carbón',4), ('trigo','Panza blanca',5), ('trigo','Quebrados y/o chuzos',6),
  ('girasol','Materias extrañas',1),
  ('sorgo','Granos dañados',1), ('sorgo','Materias extrañas y sorgos no graníferos',2), ('sorgo','Quebrados y/o chuzos',3),
  ('cebada','Materias extrañas',1), ('cebada','Granos dañados',2), ('cebada','Quebrados y/o pelados',3), ('cebada','Con carbón',4);

-- Subrubros de "Granos dañados" de maíz, con la definición de la norma
insert into factors (commodity_id, parent_id, name_es, description_es, sort_order)
select 'maiz', f.id, s.name, s.descr, s.ord
from factors f,
  (values ('Brotados',   'Se inició la germinación; el brote asoma por la cubierta del germen.', 1),
          ('Fermentados','Alteración de color por fermentación, sin descomposición total.', 2),
          ('Podridos',   'Alteración intensa de color, fermentación avanzada, muchas veces con pericarpio roto.', 3),
          ('Calcinados', 'Color blanco opaco, interior yesoso.', 4),
          ('Con verdín', 'Manchas verdosas o azuladas en el escutelo, por hongos.', 5)) as s(name, descr, ord)
where f.commodity_id = 'maiz' and f.name_es = 'Granos dañados' and f.parent_id is null;

update factors set description_es = 'Pedazos que pasan por zaranda de agujeros circulares de 4,76 mm.'
where commodity_id = 'maiz' and name_es = 'Granos quebrados';

-- Valores por grado (máximos) y peso hectolítrico (mínimo)
create temporary table _g (commodity text, grade smallint, factor text, kind text, value numeric, unit text, ord int);
insert into _g values
  -- Maíz
  ('maiz',1,null,'min',75,'kg/hl',0), ('maiz',2,null,'min',72,'kg/hl',0), ('maiz',3,null,'min',69,'kg/hl',0),
  ('maiz',1,'Granos dañados','max',3,'%',1), ('maiz',2,'Granos dañados','max',5,'%',1), ('maiz',3,'Granos dañados','max',8,'%',1),
  ('maiz',1,'Granos quebrados','max',2,'%',2), ('maiz',2,'Granos quebrados','max',3,'%',2), ('maiz',3,'Granos quebrados','max',5,'%',2),
  ('maiz',1,'Materias extrañas','max',1,'%',3), ('maiz',2,'Materias extrañas','max',1.5,'%',3), ('maiz',3,'Materias extrañas','max',2,'%',3),
  -- Trigo pan
  ('trigo',1,null,'min',79,'kg/hl',0), ('trigo',2,null,'min',76,'kg/hl',0), ('trigo',3,null,'min',73,'kg/hl',0),
  ('trigo',1,'Materias extrañas','max',0.2,'%',1), ('trigo',2,'Materias extrañas','max',0.8,'%',1), ('trigo',3,'Materias extrañas','max',1.5,'%',1),
  ('trigo',1,'Ardidos y/o dañados por calor','max',0.5,'%',2), ('trigo',2,'Ardidos y/o dañados por calor','max',1,'%',2), ('trigo',3,'Ardidos y/o dañados por calor','max',1.5,'%',2),
  ('trigo',1,'Total dañados','max',1,'%',3), ('trigo',2,'Total dañados','max',2,'%',3), ('trigo',3,'Total dañados','max',3,'%',3),
  ('trigo',1,'Con carbón','max',0.1,'%',4), ('trigo',2,'Con carbón','max',0.2,'%',4), ('trigo',3,'Con carbón','max',0.3,'%',4),
  ('trigo',1,'Panza blanca','max',15,'%',5), ('trigo',2,'Panza blanca','max',25,'%',5), ('trigo',3,'Panza blanca','max',40,'%',5),
  ('trigo',1,'Quebrados y/o chuzos','max',0.5,'%',6), ('trigo',2,'Quebrados y/o chuzos','max',1.2,'%',6), ('trigo',3,'Quebrados y/o chuzos','max',2,'%',6),
  -- Sorgo
  ('sorgo',1,null,'min',72,'kg/hl',0), ('sorgo',2,null,'min',70,'kg/hl',0), ('sorgo',3,null,'min',67,'kg/hl',0),
  ('sorgo',1,'Granos dañados','max',1,'%',1), ('sorgo',2,'Granos dañados','max',3,'%',1), ('sorgo',3,'Granos dañados','max',5,'%',1),
  ('sorgo',1,'Materias extrañas y sorgos no graníferos','max',1.5,'%',2), ('sorgo',2,'Materias extrañas y sorgos no graníferos','max',2,'%',2), ('sorgo',3,'Materias extrañas y sorgos no graníferos','max',3,'%',2),
  ('sorgo',1,'Quebrados y/o chuzos','max',2,'%',3), ('sorgo',2,'Quebrados y/o chuzos','max',4,'%',3), ('sorgo',3,'Quebrados y/o chuzos','max',6,'%',3),
  -- Cebada forrajera
  ('cebada',1,null,'min',62,'kg/hl',0), ('cebada',2,null,'min',59,'kg/hl',0), ('cebada',3,null,'min',56,'kg/hl',0),
  ('cebada',1,'Materias extrañas','max',1,'%',1), ('cebada',2,'Materias extrañas','max',1.5,'%',1), ('cebada',3,'Materias extrañas','max',2,'%',1),
  ('cebada',1,'Granos dañados','max',1.5,'%',2), ('cebada',2,'Granos dañados','max',2,'%',2), ('cebada',3,'Granos dañados','max',3,'%',2),
  ('cebada',1,'Quebrados y/o pelados','max',4,'%',3), ('cebada',2,'Quebrados y/o pelados','max',6,'%',3), ('cebada',3,'Quebrados y/o pelados','max',8,'%',3),
  ('cebada',1,'Con carbón','max',0.1,'%',4), ('cebada',2,'Con carbón','max',0.2,'%',4), ('cebada',3,'Con carbón','max',0.3,'%',4);

insert into standard_limits (standard_id, factor_id, label_es, grade, kind, value, unit, sort_order)
select s.id, f.id, case when g.factor is null then 'Peso hectolítrico mínimo' else '' end, g.grade, g.kind, g.value, g.unit, g.ord
from _g g
join standards s on s.commodity_id = g.commodity
left join factors f on f.commodity_id = g.commodity and f.name_es = g.factor and f.parent_id is null;

-- Base y tolerancia (soja y girasol)
create temporary table _b (commodity text, factor text, label text, kind text, value numeric, unit text, ord int);
insert into _b values
  ('soja','Materias extrañas',null,'base',1,'%',1),        ('soja','Materias extrañas',null,'tolerance',3,'%',1),
  ('soja','Granos negros',null,'tolerance',1,'%',2),
  ('soja','Quebrados y/o partidos',null,'base',20,'%',3),  ('soja','Quebrados y/o partidos',null,'tolerance',30,'%',3),
  ('soja','Granos dañados',null,'base',5,'%',4),           ('soja','Granos dañados',null,'tolerance',5,'%',4),
  ('soja','Granos verdes',null,'base',5,'%',5),            ('soja','Granos verdes',null,'tolerance',10,'%',5),
  ('soja',null,'Humedad','tolerance',13.5,'%',6),
  ('girasol',null,'Materia grasa (s/ sustancia seca y limpia)','base',42,'%',1),
  ('girasol',null,'Humedad','base',11,'%',2),              ('girasol',null,'Humedad','tolerance',14,'%',2),
  ('girasol','Materias extrañas',null,'tolerance',3,'%',3);

insert into standard_limits (standard_id, factor_id, label_es, kind, value, unit, sort_order)
select s.id, f.id, coalesce(b.label, ''), b.kind, b.value, b.unit, b.ord
from _b b
join standards s on s.commodity_id = b.commodity
left join factors f on f.commodity_id = b.commodity and f.name_es = b.factor and f.parent_id is null;

drop table _g; drop table _b;

-- Contratos
insert into contracts (code, commodity_id, section_es, summary_es, has_sampling_calculator, published, sort_order) values
  ('ANEC 41', 'soja',  'Calidad',  'Soja brasileña FOB por partidas, rev. 01/09/2021. Muestra y certificado según métodos FOSFA.', false, true, 1),
  ('GAFTA',   null,    'Muestreo', 'Muestreo y toma de incrementos. Contenido en preparación.', true,  false, 2),
  ('FOSFA',   null,    'Muestreo', 'Muestreo y toma de incrementos. Contenido en preparación.', true,  false, 3),
  ('OAIC',    'trigo', 'Trigo',    'Contenido en preparación.', false, false, 4);

insert into contract_terms (contract_id, label_es, value, sort_order)
select c.id, t.label, t.value, t.ord
from contracts c,
  (values ('Aceite, base', '18,5 %', 1),
          ('Humedad, máximo', '14 %', 2),
          ('Materias extrañas', '1 % · máx. 2 %', 3),
          ('Granos dañados', '8 % · máx. 8,5 %', 4),
          ('Quebrados, máximo', '30 %', 5),
          ('Verdosos, máximo', '8 %', 6)) as t(label, value, ord)
where c.code = 'ANEC 41';

-- Enlaces externos (el resto, cuando Kevin pase la lista y el link del bot)
insert into external_links (name, description_es, url, kind, sort_order) values
  ('MarineTraffic', 'Posición y ruta de buques en tiempo real', 'https://www.marinetraffic.com', 'web', 2);
