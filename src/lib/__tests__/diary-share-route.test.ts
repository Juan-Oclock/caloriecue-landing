// @vitest-environment node
import { it, expect, vi, afterEach } from 'vitest';
import { GET } from '../../app/diary-share.html/route';

const live = 'https://bxhgpvkkeyguovvyqsft.supabase.co';
const stage = 'https://staging-api.example.invalid';
const site = 'https://staging.example.invalid';
afterEach(() => vi.unstubAllEnvs());

it.each([
  [stage, site], [live, undefined], ['http://127.0.0.1:56443', 'http://127.0.0.1:56446'],
])('limits the viewer and its connection policy to %s', async (api, web) => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', api);
  vi.stubEnv('CC_AUTH_SITE_ORIGIN', web);
  const response = await GET();
  expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toContain('no-store');
  const html = await response.text();
  expect(html).toContain('connect-src ' + api + ';');
  expect(html).toContain('name="diary-site" content="' + (web ?? 'https://caloriecue.app') + '"');
  if (web) expect(html).not.toContain(live);
});

it.each([
  [stage, undefined], [live, site], [stage, 'https://caloriecue.app'], [stage, 'http://127.0.0.1:56446'],
  ['https://user:password@example.invalid', site], ['https://example.invalid/path', site],
])('refuses missing or mixed settings for %s', async (api, web) => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', api);
  vi.stubEnv('CC_AUTH_SITE_ORIGIN', web);
  expect((await GET()).status).toBe(503);
});

it('uses the unique Vercel preview origin without inheriting a live canonical URL', async () => {
  vi.stubEnv('VERCEL_ENV', 'preview');
  vi.stubEnv('VERCEL_URL', 'caloriecue-landing-example.vercel.app');
  vi.stubEnv('CC_AUTH_SITE_ORIGIN', 'https://caloriecue.app');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', stage);
  const response = await GET();
  expect(response.status).toBe(200);
  const html = await response.text();
  expect(html).toContain('content="https://caloriecue-landing-example.vercel.app"');
  expect(html).not.toContain('https://caloriecue.app');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', live);
  expect((await GET()).status).toBe(503);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', stage);
  vi.stubEnv('VERCEL_URL', 'wrong.vercel.app.other.invalid');
  expect((await GET()).status).toBe(503);
});
