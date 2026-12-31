-- One private cursor. No application credentials or account data are stored here.
create schema indexnow;
revoke all on schema indexnow from public, anon, authenticated, service_role;

create table indexnow.state (
  singleton boolean primary key default true check (singleton),
  baseline jsonb,
  pending jsonb,
  request_id bigint,
  queued_at timestamptz,
  checked_at timestamptz,
  last_result text,
  submitted_at timestamptz,
  last_status int,
  last_urls jsonb
);
alter table indexnow.state enable row level security;
revoke all on indexnow.state from public, anon, authenticated, service_role;
insert into indexnow.state default values;

-- Accept one complete production catalog. Never scrape links, parameters or item text.
create function indexnow.versions(feed text) returns jsonb
language plpgsql immutable strict security invoker set search_path = '' as $$
declare
  pages jsonb;
begin
  select v.data::jsonb into strict pages from xmltable(
    xmlnamespaces('https://caloriecue.app/ns/publications' as cc),
    '/rss/channel/cc:versions' passing xmlparse(document feed)
    columns data text path '.'
  ) v;
  if jsonb_typeof(pages) <> 'object' or not (pages ?& array['/', '/blog', '/tdee-calculator'])
    or not exists (select 1 from jsonb_object_keys(pages) p where p like '/blog/%')
    or exists (
      select 1 from jsonb_each_text(pages) p
      where p.value is null or p.value !~ '^[a-f0-9]{64}$' or length(p.key) > 180
      or (p.key not in ('/', '/blog', '/tdee-calculator', '/food-reference-sources', '/terms', '/support', '/privacy')
          and p.key !~ '^/blog/(articles/)?[a-z0-9]+(-[a-z0-9]+)*$')
    ) then return null; end if;
  return pages;
exception when data_exception or no_data_found or too_many_rows then
  return null;
end;
$$;

create function indexnow.delta(previous jsonb, current_pages jsonb) returns jsonb
language sql immutable strict security invoker set search_path = '' as $$
  select jsonb_agg('https://caloriecue.app' || path order by path)
  from jsonb_object_keys(previous || current_pages) path
  where previous -> path is distinct from current_pages -> path;
$$;

-- pg_net starts after commit. Collect on the next tick, with at most one request in flight.
create function indexnow.sync() returns text
language plpgsql security invoker set search_path = '' as $$
declare
  s indexnow.state;
  reply net._http_response;
  pages jsonb;
  urls jsonb;
  proof constant text := '2054a941e3ac9229ddf5e13ddd22b5e1';
begin
  select * into strict s from indexnow.state for update;
  if s.request_id is not null then
    select * into reply from net._http_response where id = s.request_id;
    if not found and now() - s.queued_at < interval '2 minutes' then return 'waiting'; end if;
    if s.pending is not null then
      s.last_status := reply.status_code;
      if reply.status_code in (200, 202) then
        s.baseline := s.pending;
        s.submitted_at := now();
        s.last_result := 'IndexNow HTTP ' || reply.status_code;
      else
        s.last_result := 'Submit failed ' || coalesce(reply.status_code::text, 'timeout');
      end if;
      s.pending := null;
    else
      if reply.status_code = 200 and reply.content_type like 'application/rss+xml%' then
        pages := indexnow.versions(reply.content);
      end if;
      if pages is null then
        s.last_result := 'Feed unavailable or incomplete ' || coalesce(reply.status_code::text, 'timeout');
      else
        s.checked_at := now();
        urls := indexnow.delta(s.baseline, pages);
        if s.baseline is null then
          s.baseline := pages;
          s.last_result := 'Baseline saved';
        elsif urls is null then
          s.last_result := 'No changes';
        elsif jsonb_array_length(urls) > 10000 then
          s.last_result := 'Batch too large';
        else
          s.pending := pages;
          s.last_urls := urls;
          s.request_id := net.http_post(
            url := 'https://api.indexnow.org/indexnow',
            headers := '{"Content-Type":"application/json; charset=utf-8"}'::jsonb,
            body := jsonb_build_object('host', 'caloriecue.app', 'key', proof,
              'keyLocation', 'https://caloriecue.app/' || proof || '.txt', 'urlList', urls),
            timeout_milliseconds := 15000);
          s.last_result := 'Submission queued';
        end if;
      end if;
    end if;
  end if;
  if s.pending is null then
    s.request_id := net.http_get('https://caloriecue.app/blog/feed.xml', timeout_milliseconds := 15000);
    s.last_result := coalesce(s.last_result, 'Feed queued');
  end if;
  update indexnow.state set baseline = s.baseline, pending = s.pending,
    request_id = s.request_id, queued_at = now(), checked_at = s.checked_at,
    last_result = s.last_result, submitted_at = s.submitted_at,
    last_status = s.last_status, last_urls = s.last_urls where singleton;
  return s.last_result;
end;
$$;

revoke all on all functions in schema indexnow from public, anon, authenticated, service_role;
select cron.schedule('caloriecue-indexnow', '*/15 * * * *', 'select indexnow.sync()');
