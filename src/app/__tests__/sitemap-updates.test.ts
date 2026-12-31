import { afterEach, describe, expect, it, vi } from 'vitest';
import sitemap from '@/app/sitemap';
import * as blog from '@/lib/blog';

afterEach(() => vi.restoreAllMocks());

vi.mock("@/lib/blog/studio", () => ({studioPosts:async()=>[]}));

describe('blog sitemap modification dates', () => {
  it('reflects an older article update even when a newer publication is first', async () => {
    const posts = blog.getAllPosts();
    vi.spyOn(blog, 'getAllPosts').mockReturnValue([
      { ...posts[0], slug: 'new-post', date: '2026-08-01', dateModified: undefined },
      { ...posts[0], slug: 'updated-post', date: '2026-02-01', dateModified: '2027-01-05' },
    ]);

    const entries = (await sitemap());
    expect(entries.find(entry => entry.url === 'https://caloriecue.app/blog')?.lastModified)
      .toEqual(new Date('2027-01-05'));
    expect(entries.find(entry => entry.url.endsWith('/updated-post'))?.lastModified)
      .toEqual(new Date('2027-01-05'));
  });

  it('keeps a stable fallback when there are no published articles', async () => {
    vi.spyOn(blog, 'getAllPosts').mockReturnValue([]);
    expect((await sitemap()).find(entry => entry.url === 'https://caloriecue.app/blog')?.lastModified)
      .toEqual(new Date('2026-12-31'));
  });

  it('keeps the sitemap serializable when the content service returns an invalid date', async () => {
    const [post] = blog.getAllPosts();
    vi.spyOn(blog, 'getAllPosts').mockReturnValue([
      { ...post, slug: 'bad-update', date: '2026-11-02', dateModified: 'unknown' },
      { ...post, slug: 'no-date', date: 'invalid', dateModified: undefined },
    ]);
    const entries = await sitemap();
    expect(entries.find(e => e.url.endsWith('/bad-update'))?.lastModified).toEqual(new Date('2026-11-02'));
    expect(entries.find(e => e.url.endsWith('/no-date'))?.lastModified).toBeUndefined();
    expect(entries.find(e => e.url.endsWith('/blog'))?.lastModified).toEqual(new Date('2026-12-31'));
  });
});
