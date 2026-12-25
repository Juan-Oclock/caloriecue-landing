import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const dynamic = 'force-dynamic';

const productionApi = 'https://bxhgpvkkeyguovvyqsft.supabase.co';
const productionSite = 'https://caloriecue.app';

function origin(value: string) {
  const url = new URL(value);
  if (!/^[a-z0-9.-]+$/.test(url.hostname) || url.href !== url.origin + '/' ||
      !(url.protocol === 'https:' || (url.protocol === 'http:' && url.hostname === '127.0.0.1'))) {
    throw new Error('Invalid origin');
  }
  return url;
}

// The viewer gets its API and CSP from the same deployment settings. Never
// reflect the token, request hostname or query parameters into the template.
export async function GET() {
  const headers = {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
  };
  try {
    const api = origin(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '');
    const preview = process.env.VERCEL_ENV === 'preview';
    const host = process.env.VERCEL_URL ?? '';
    if (preview && (!/^[a-z0-9-]+\.vercel\.app$/.test(host) || api.origin === productionApi)) {
      throw new Error('Invalid preview settings');
    }
    const site = origin(preview ? 'https://' + host :
      process.env.CC_AUTH_SITE_ORIGIN ?? (api.origin === productionApi ? productionSite : ''));
    if ((api.origin === productionApi) !== (site.origin === productionSite) ||
        (api.hostname === '127.0.0.1') !== (site.hostname === '127.0.0.1')) {
      throw new Error('Inconsistent settings');
    }
    const html = await readFile(join(process.cwd(), 'src/app/diary-share.html/viewer.html'), 'utf8');
    return new Response(html.replaceAll('__DIARY_API__', api.origin).replaceAll('__DIARY_SITE__', site.origin), { headers });
  } catch {
    return new Response('Shared Diary is temporarily unavailable. Please try again later.', { status: 503, headers });
  }
}
