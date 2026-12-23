import catalog from "./guides.json" with { type: "json" };
const ORIGIN = "https://caloriecue.app";
const protocol = "onejuan.blog.v1";
const validSlug = (slug: string) =>
  /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && slug.length <= 160;
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const max = 32 * 1024 * 1024;
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
async function digest(value: string) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(
    new Uint8Array(bytes),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
}
type Image = { role: string; alt: string; contentType: string; base64: string };
type Article = {
  slug: string;
  title: string;
  markdown: string;
  description: string;
  seo_title: string;
  images: Image[];
  published_at: string;
  request_id: string;
  payload_hash: string;
};
function validate(body: Record<string, unknown>) {
  const {
    siteID,
    status,
    slug,
    title,
    markdown,
    description,
    seoTitle,
    images,
  } = body;
  if (
    body.protocol !== protocol || siteID !== "caloriecue" ||
    status !== "publish" || typeof slug !== "string" || !validSlug(slug) ||
    !Array.isArray(images) || images.length > 16
  ) return null;
  const valid = (s: unknown, n: number): s is string =>
    typeof s === "string" && !!s.trim() && s.length <= n && !s.includes("\0");
  if (
    !valid(title, 500) || !valid(markdown, 160000) ||
    !valid(description, 1600) || !valid(seoTitle, 650)
  ) return null;
  const media: Image[] = [];
  let size = 0, covers = 0;
  for (const image of images) {
    const { role, alt, contentType, base64 } = image ?? {};
    if (
      !["screenshot", "cover"].includes(role) || typeof alt !== "string" ||
      alt.length > 1600 || typeof base64 !== "string" ||
      base64.length > 11184812 ||
      !["image/png", "image/jpeg"].includes(contentType)
    ) return null;
    if (role === "cover" && ++covers > 1) return null;
    let data;
    try {
      data = atob(base64);
    } catch {
      return null;
    }
    if (
      data.length > 8388608 ||
      !data.startsWith(
        contentType === "image/png" ? "\x89PNG\r\n\x1a\n" : "\xff\xd8\xff",
      )
    ) return null;
    size += data.length;
    if (size > 20971520) return null;
    media.push({ role, alt, contentType, base64 });
  }
  return {
    title,
    slug,
    description,
    markdown,
    seo_title: seoTitle,
    images: media,
  };
}
async function store(path: string, body?: string) {
  const key =
    JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default ||
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!key) throw Error();
  const headers = new Headers({
    apikey: key,
    "Content-Type": "application/json",
  });
  if (!key.startsWith("sb_secret_")) {
    headers.set("Authorization", "Bearer " + key);
  }
  const res = await fetch(
    Deno.env.get("SUPABASE_URL") + "/rest/v1/onejuan_" + path,
    { method: body ? "POST" : "GET", headers, body, redirect: "error" },
  );
  if (!res.ok && !(body && res.status === 409)) throw Error();
  return res;
}
async function rows(path: string): Promise<Article[]> {
  return (await store(path)).json();
}
type Revision = Omit<Article, "images" | "published_at"> & {
  bundled: boolean;
  revision: number;
  modified_at: string;
};
async function changes(path: string): Promise<Revision[]> {
  return (await store(path)).json();
}
function address(slug: string, bundled: boolean) {
  return ORIGIN + (bundled ? "/blog/" : "/blog/articles/") + slug;
}
async function resolve(slug: string) {
  // The production site verifies this manifest against its static build.
  // Service-to-service page loads may receive an interactive browser challenge.
  const guides: {
    slug: string;
    title: string;
    published: string;
    version: string;
  }[] = catalog.guides;
  if (
    catalog.site !== "caloriecue" || !Array.isArray(guides) || !guides.length ||
    !guides.every((g) =>
      validSlug(g.slug) && /^[0-9a-f]{64}$/.test(g.version) && g.title &&
      g.published
    ) ||
    new Set(guides.map((g) => g.slug)).size !== guides.length
  ) throw Error();
  const guide = guides.find((g) => g.slug === slug);
  const [article] = await rows(
    "articles?select=slug,title,published_at,payload_hash&slug=eq." + slug,
  );
  const [latest] = await changes(
    "latest?select=slug,revision,bundled,title,payload_hash,request_id&slug=eq." +
      slug,
  );
  if (
    (guide && article) ||
    (latest && (!guide && !article || latest.bundled !== !!guide))
  ) return null;
  const url = address(slug, !!guide);
  const capability = "caloriecue.revisions.v1";
  if (!guide && !article) {
    return { url, capability, available: true, revision: 0 };
  }
  const source = guide?.version ?? article.payload_hash;
  return {
    url,
    capability,
    available: false,
    revision: latest?.revision ?? 0,
    title: latest?.title ?? guide?.title ?? article.title,
    published: guide?.published ?? article.published_at.slice(0, 10),
    version: await digest(
      JSON.stringify([url, source, latest?.request_id, latest?.payload_hash]),
    ),
  };
}
function receipt(
  row: Pick<Article, "request_id" | "slug"> & { bundled?: boolean },
  status = 200,
) {
  return reply({
    status: "published",
    id: row.request_id,
    url: address(row.slug, row.bundled === true),
    operation: row.bundled === undefined ? "create" : "update",
  }, status);
}
export async function handle(req: Request) {
  try {
    const { searchParams: q } = new URL(req.url);
    const slug = q.get("slug") || "";
    if (q.has("slug") && !validSlug(slug)) return reply({}, 400);
    const filter = "slug=eq." + slug;
    if (req.method === "GET" && q.get("public") === "catalog") {
      return reply({
        site: "caloriecue",
        version: await digest(JSON.stringify(catalog)),
      });
    }
    if (req.method === "GET" && q.get("public") === "changes") {
      return reply(
        await changes(
          "latest?select=slug,bundled,title,description,modified_at&limit=1000",
        ),
      );
    }
    if (req.method === "GET" && q.get("public") === "guide" && slug) {
      const [change] = await changes(
        "latest?select=slug,title,description,seo_title,markdown,modified_at&bundled=eq.true&" +
          filter,
      );
      return change ? reply(change) : reply({}, 404);
    }
    if (req.method === "GET" && q.get("public") === "list") {
      return reply(
        await rows(
          "articles?select=slug,title,description,published_at&order=published_at.desc&limit=1000",
        ),
      );
    }
    if (req.method === "GET" && q.get("public") === "article" && slug) {
      const [row] = await rows(
        "articles?select=slug,title,description,seo_title,markdown,published_at,images&" +
          filter,
      );
      if (!row) return reply({}, 404);
      const [change] = await changes(
        "latest?select=title,description,seo_title,markdown,modified_at&bundled=eq.false&" +
          filter,
      );
      return reply({
        ...row,
        ...change,
        images: row.images.map(({ role, alt }, index) => ({
          role,
          alt,
          index,
        })),
      });
    }
    if (req.method === "GET" && q.get("public") === "image" && slug) {
      const index = q.get("index") || "";
      if (!/^(?:[0-9]|1[0-5])$/.test(index)) return reply({}, 400);
      const [row] = await rows("articles?select=images&" + filter);
      const image = row?.images[Number(index)];
      if (!image) return reply({}, 404);
      const data = atob(image.base64);
      const bytes = new Uint8Array(data.length);
      for (let i = 0; i < bytes.length; i++) bytes[i] = data.charCodeAt(i);
      return new Response(bytes, {
        headers: {
          "Content-Type": image.contentType,
          "Cache-Control": "public, max-age=86400",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    const key = req.headers.get("Authorization")?.match(
      /^Bearer ([A-Za-z0-9+/]{43}=)$/,
    )?.[1];
    if (
      !key ||
      !(await rows(
        "publishers?select=created_at&fingerprint=eq." + await digest(key),
      )).length
    ) return reply({}, 401);
    if (req.method === "GET") {
      const id = q.get("id");
      if (id) {
        if (!uuid.test(id)) return reply({}, 400);
        const [row] = await rows(
          "articles?select=request_id,slug&request_id=eq." + id,
        );
        if (row) return receipt(row);
        const [change] = await changes(
          "revisions?select=request_id,slug,bundled&request_id=eq." + id,
        );
        return change ? receipt(change) : reply({}, 404);
      }
      if (slug) {
        const target = await resolve(slug);
        return target ? reply(target) : reply({}, 409);
      }
      return reply({
        protocol,
        id: "caloriecue",
        name: "CalorieCue · caloriecue.app/blog",
      });
    }
    const updating = req.method === "PATCH";
    if ((!updating && req.method !== "POST") || q.size) return reply({}, 405);
    const id = req.headers.get("Idempotency-Key")?.toLowerCase();
    if (
      !id || !uuid.test(id) ||
      req.headers.get("content-type")?.split(";")[0] !== "application/json"
    ) return reply({}, 400);
    if (Number(req.headers.get("content-length")) > max) return reply({}, 413);
    const reader = req.body?.getReader();
    if (!reader) return reply({}, 400);
    let total = 0, text = "";
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > max) {
        await reader.cancel();
        return reply({}, 413);
      }
      text += decoder.decode(value, { stream: true });
    }
    const body = JSON.parse(text + decoder.decode()) ?? {};
    if (body.status !== (updating ? "update" : "publish")) {
      return reply({}, 422);
    }
    const content = validate({ ...body, status: "publish" });
    if (
      !content ||
      (updating &&
        (content.images.length || typeof body.expectedVersion !== "string")) ||
      (!updating && body.expectedVersion !== undefined)
    ) return reply({}, 422);
    const payload_hash = await digest(
      JSON.stringify(
        updating ? [content, body.url, body.expectedVersion] : content,
      ),
    );
    const lookup = "request_id=eq." + id;
    const [prior] = await changes(
      "revisions?select=request_id,slug,bundled,payload_hash&" + lookup,
    );
    if (prior) {
      return updating && prior.payload_hash === payload_hash
        ? receipt(prior)
        : reply({}, 409);
    }
    const [created] = await rows(
      "articles?select=request_id,slug,payload_hash&" + lookup,
    );
    if (created) {
      return !updating && created.payload_hash === payload_hash
        ? receipt(created)
        : reply({}, 409);
    }
    const target = await resolve(content.slug);
    if (!target || target.available === updating || body.url !== target.url) {
      return reply({}, 409);
    }
    if (updating) {
      if (target.version !== body.expectedVersion) return reply({}, 409);
      const { title, slug, markdown, description, seo_title } = content;
      const record = {
        title,
        slug,
        markdown,
        description,
        seo_title,
        request_id: id,
        payload_hash,
        revision: target.revision + 1,
        base_version: target.version,
        bundled: target.url === address(slug, true),
      };
      const saved = await store("revisions", JSON.stringify(record));
      if (saved.ok) return receipt(record, 201);
      const [retry] = await changes(
        "revisions?select=request_id,slug,bundled,payload_hash&" + lookup,
      );
      return retry?.payload_hash === payload_hash
        ? receipt(retry)
        : reply({}, 409);
    }
    const record = { ...content, payload_hash, request_id: id };
    const saved = await store("articles", JSON.stringify(record));
    if (saved.ok) return receipt(record, 201);
    const [old] = await rows(
      "articles?select=slug,request_id,payload_hash&request_id=eq." + id,
    );
    return old?.payload_hash === payload_hash ? receipt(old) : reply({}, 409);
  } catch (error) {
    return reply({}, error instanceof SyntaxError ? 400 : 503);
  }
}
if (import.meta.main) Deno.serve(handle);
