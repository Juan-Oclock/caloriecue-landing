-- One immutable row per confirmed update. Two editors reviewing the same
-- revision cannot both claim the next number, even across Edge instances.
create table public.onejuan_revisions (
  request_id uuid primary key,
  slug text not null check (length(slug) <= 160 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  bundled boolean not null,
  revision integer not null check (revision > 0),
  base_version text not null check (base_version ~ '^[0-9a-f]{64}$'),
  payload_hash text not null check (payload_hash ~ '^[0-9a-f]{64}$'),
  title text not null,
  description text not null,
  seo_title text not null,
  markdown text not null,
  modified_at timestamptz not null default now(),
  unique (slug, revision)
);
alter table public.onejuan_revisions enable row level security;
revoke all on public.onejuan_revisions from public, anon, authenticated, service_role;
grant select, insert on public.onejuan_revisions to service_role;

create view public.onejuan_latest with (security_invoker = true) as
  select distinct on (slug) *
  from public.onejuan_revisions order by slug, revision desc;
revoke all on public.onejuan_latest from public, anon, authenticated, service_role;
grant select on public.onejuan_latest to service_role;
