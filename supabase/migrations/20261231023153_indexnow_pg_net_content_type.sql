-- pg_net validates an exact application/json Content-Type on this project.
create or replace function indexnow.sync() returns text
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
            headers := '{"Content-Type":"application/json"}'::jsonb,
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
