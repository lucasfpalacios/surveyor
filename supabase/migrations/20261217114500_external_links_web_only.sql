-- Los enlaces externos son solo sitios web
delete from external_links where kind <> 'web';

alter table external_links drop constraint external_links_kind_check;
alter table external_links add constraint external_links_kind_check check (kind in ('web'));
