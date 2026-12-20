-- Only the publication handler accesses these rows. No access to app/user data is needed.
create table public.onejuan_publishers (
  fingerprint text primary key check (fingerprint ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
create table public.onejuan_articles (
  request_id uuid primary key,
  slug text not null unique check (length(slug) <= 160 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  description text not null,
  seo_title text not null,
  markdown text not null,
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array' and jsonb_array_length(images) <= 16),
  published_at timestamptz not null default now(),
  payload_hash text not null
);
create index onejuan_articles_by_date on public.onejuan_articles(published_at desc);
alter table public.onejuan_publishers enable row level security;
alter table public.onejuan_articles enable row level security;
revoke all on public.onejuan_publishers, public.onejuan_articles from public, anon, authenticated, service_role;
grant select on public.onejuan_publishers to service_role;
grant select, insert on public.onejuan_articles to service_role;
