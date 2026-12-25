// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';

const html = readFileSync('src/app/diary-share.html/viewer.html', 'utf8')
  .replaceAll('__DIARY_API__', 'https://staging-api.example.invalid')
  .replaceAll('__DIARY_SITE__', 'https://staging.example.invalid');
const script = readFileSync('public/diary-share.js', 'utf8');
const meals = {
  days_range: 7,
  expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  entries: [{ date: '2026-12-21', meal_type: 'lunch', logged_calories: 340, foods: { name: 'Rice & <Beans>' } }],
  quick_add_entries: [{ date: '2026-12-21', description: 'Sample cup', calories: 25 }],
  daily_summaries: [{ date: '2026-12-21', calories: 365, protein: 15, carbs: 55, fat: 9 }],
};
let dom;
afterEach(() => dom?.window.close());

function openLink(query, fetch) {
  dom = new JSDOM(html, {
    url: 'https://staging.example.invalid/diary-share.html' + query, runScripts: 'outside-only', pretendToBeVisual: true,
  });
  const { window } = dom;
  window.fetch = fetch;
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
  window.eval(script);
  return window;
}

describe('Shared Diary viewer', () => {
  for (const [prefix, token] of [['?', 'legacy123456'], ['#', 'f'.repeat(32)]]) {
    it('accepts ' + prefix + 'token without passing it in the API URL', async () => {
      const send = vi.fn(async () => Response.json(meals));
      const w = openLink(prefix + 'token=' + token, send);
      await vi.waitFor(() => expect(w.document.body.textContent).toContain('Sample cup'));
      const [url, config] = send.mock.calls[0];
      expect(w.location.search).toBe('');
      expect(w.location.hash).toBe('#token=' + token);
      expect(url).toEqual('https://staging-api.example.invalid/functions/v1/view-diary-share');
      expect(url).not.toContain(token);
      expect(config.redirect).toBe('error');
      expect(config.method).toBe('POST');
      expect(JSON.parse(config.body)).toEqual({ token });
      expect(config.cache).toBe('no-store');
      expect(config.referrerPolicy).toBe('no-referrer');
      expect(w.document.querySelector('details').textContent).toContain('Rice & <Beans>');
      expect(w.document.querySelector('.total-cals').textContent).toContain('365');
      expect(w.document.querySelector('button.pill[aria-current="date"]')).toBeTruthy();
    });
  }
  it('clears hidden details and honors a subsequent revocation', async () => {
    const send = vi.fn().mockResolvedValueOnce(Response.json(meals)).mockResolvedValueOnce(new Response(null, { status: 404 }));
    const w = openLink('#token=legacy123456', send);
    await vi.waitFor(() => expect(w.document.body.textContent).toContain('Sample cup'));
    w.dispatchEvent(new w.Event('pagehide'));
    expect(w.document.body.textContent).not.toContain('Sample cup');
    w.dispatchEvent(new w.PageTransitionEvent('pageshow', { persisted: true }));
    await vi.waitFor(() => expect(w.document.body.textContent).toContain('revoked'));
    expect(w.document.body.textContent).not.toContain('Rice');
    expect(send).toHaveBeenCalledTimes(2);
  });
  it('never sends malformed links or displays expired details', async () => {
    const send = vi.fn();
    const w = openLink('?token=bad', send);
    expect(send).not.toHaveBeenCalled();
    expect(w.document.body.textContent).toContain('incomplete');
    w.close();
    const expired = openLink('#token=legacy123456', async () => Response.json({ ...meals, expires_at: '1970-01-01' }));
    await vi.waitFor(() => expect(expired.document.body.textContent).toContain('expired'));
    expect(expired.document.body.textContent).not.toContain('Sample cup');
  });
  it('rechecks revocation while the page stays open without resetting an unchanged diary', async () => {
    const send = vi.fn().mockResolvedValueOnce(Response.json(meals))
      .mockResolvedValueOnce(Response.json(meals)).mockResolvedValueOnce(new Response(null, { status: 404 }));
    const w = openLink('#token=legacy123456', send);
    await vi.waitFor(() => expect(w.document.body.textContent).toContain('Sample cup'));
    const card = w.document.querySelector('details');
    card.open = false;
    w.dispatchEvent(new w.Event('focus'));
    await vi.waitFor(() => {
      expect(send).toHaveBeenCalledTimes(2);
      expect(w.document.getElementById('content-area').getAttribute('aria-busy')).toBe('false');
    });
    expect(w.document.querySelector('details')).toBe(card);
    expect(card.open).toBe(false);
    w.dispatchEvent(new w.Event('focus'));
    await vi.waitFor(() => expect(w.document.body.textContent).toContain('revoked'));
    expect(w.document.body.textContent).not.toContain('Sample cup');
  });
  it('rejects a malformed summary before rendering', async () => {
    const w = openLink('#token=legacy123456', async () => Response.json({
      ...meals, daily_summaries: [{ ...meals.daily_summaries[0], calories: 'unknown' }],
    }));
    await vi.waitFor(() => expect(w.document.body.textContent).toContain('Retry'));
    expect(w.document.body.textContent).not.toContain('Sample cup');
  });
  it('allows retry after an interrupted request', async () => {
    const send = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(Response.json(meals));
    const w = openLink('#token=legacy123456', send);
    await vi.waitFor(() => expect(w.document.querySelector('#content-area button')).toBeTruthy());
    w.document.querySelector('#content-area button').click();
    await vi.waitFor(() => expect(w.document.body.textContent).toContain('Sample cup'));
  });
});
