-- Facade 1.4: view-only links can also show YouTube (yt) and Facebook (fb). Only Facade's own table changes.
alter table public.facade_links drop constraint if exists facade_links_apps_check;
alter table public.facade_links add constraint facade_links_apps_check check (cardinality(apps) between 1 and 7 and apps <@ array['ig','tt','sc','dc','x','yt','fb']);
