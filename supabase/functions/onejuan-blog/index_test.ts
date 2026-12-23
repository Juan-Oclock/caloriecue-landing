import { handle } from "./index.ts";
function check(ok: unknown) {
  if (!ok) throw Error("unexpected response");
}
type Row = Record<string, string | number | boolean>;
const setup = () => {
  const tables: Record<string, Row[]> = {
    articles: [],
    revisions: [],
    publishers: [{}],
  };
  const key = btoa("x".repeat(32));
  let offline = false;
  const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    if (offline || url.hostname !== "local.invalid") throw Error();
    const name = url.pathname.split("onejuan_")[1];
    if (init?.method === "POST") {
      const row = JSON.parse(String(init.body));
      if (
        tables[name].some((item) =>
          item.request_id === row.request_id ||
          item.slug === row.slug && item.revision === row.revision
        )
      ) return Response.json({}, { status: 409 });
      tables[name].push(row);
      return Response.json({}, { status: 201 });
    }
    const source = name === "latest"
      ? [...tables.revisions].reverse()
      : tables[name];
    const matched = source.filter((r) =>
      [...url.searchParams].every(([k, v]) =>
        !v.startsWith("eq.") || k === "fingerprint" ||
        String(r[k]) === v.slice(3)
      )
    );
    const select = url.searchParams.get("select")!.split(",");
    return Response.json(
      matched.map((r) => Object.fromEntries(select.map((k) => [k, r[k]]))),
    );
  };
  const api = (
    query = "",
    body?: Record<string, unknown>,
    id = crypto.randomUUID(),
    method = "PATCH",
  ) =>
    handle(
      new Request("https://local.invalid/" + query, {
        method: body ? method : "GET",
        headers: {
          "authorization": "Bearer " + key,
          "idempotency-key": id,
          "content-type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      }),
    );
  return { tables, api, fetch, disconnect: () => offline = true };
};
const content = {
  siteID: "caloriecue",
  protocol: "onejuan.blog.v1",
  slug: "best-free-calorie-counter-apps",
  status: "update",
  title: "New",
  markdown: "## Revised",
  description: "New description",
  seoTitle: "New SEO",
  images: [],
};
Deno.test("bundled guide cannot be cloned, stale, replayed with other copy or written without a verified site", async () => {
  const old = globalThis.fetch;
  const { tables, api, fetch, disconnect } = setup();
  globalThis.fetch = fetch;
  try {
    const snapshot = await (await api("?slug=best-free-calorie-counter-apps"))
      .json();
    check(
      snapshot.available === false &&
        snapshot.url ===
          "https://caloriecue.app/blog/best-free-calorie-counter-apps",
    );
    const body = {
      ...content,
      url: snapshot.url,
      expectedVersion: snapshot.version,
    };
    const id = crypto.randomUUID();
    check(
      (await api(
        "",
        {
          ...content,
          status: "publish",
          url:
            "https://caloriecue.app/blog/articles/best-free-calorie-counter-apps",
        },
        id,
        "POST",
      )).status === 409,
    );
    check((await api("", { ...body, slug: "missing" })).status === 409);
    check(
      (await api("", { ...body, url: body.url + "/wrong" })).status === 409,
    );
    check((await api("", body, id, "POST")).status === 422);
    const result = await api("", body, id);
    check(result.status === 201 && (await result.json()).url === snapshot.url);
    check((await api("", body, id)).status === 200);
    check((await api("", { ...body, title: "Changed" }, id)).status === 409);
    check((await api("", body)).status === 409);
    const now = await (await api("?slug=best-free-calorie-counter-apps"))
      .json();
    check(
      now.version !== snapshot.version && now.published === "2026-04-25" &&
        now.title === "New",
    );
    const next = { ...body, expectedVersion: now.version, title: "Next" };
    const race = await Promise.all([
      api("", next),
      api("", { ...next, title: "Other" }),
    ]);
    check(race.map((r) => r.status).sort().join(",") === "201,409");
    check(tables.revisions.length === 2 && tables.articles.length === 0);
    check((await (await api("?id=" + id)).json()).url === snapshot.url);
    check(
      (await api("?public=article&slug=best-free-calorie-counter-apps"))
        .status === 404,
    );
    const view =
      await (await api("?public=guide&slug=best-free-calorie-counter-apps"))
        .json();
    check(
      view.markdown === content.markdown && !view.payload_hash &&
        !view.request_id,
    );
    disconnect();
    check((await api("?slug=best-free-calorie-counter-apps")).status === 503);
  } finally {
    globalThis.fetch = old;
  }
});
Deno.test("a studio article stays on its original nested route", async () => {
  const old = globalThis.fetch;
  const { tables, api, fetch } = setup();
  globalThis.fetch = fetch;
  try {
    const first = await (await api("?slug=new")).json();
    check(
      first.available &&
        first.url === "https://caloriecue.app/blog/articles/new",
    );
    const create = {
      ...content,
      slug: "new",
      status: "publish",
      url: first.url,
    };
    check((await api("", create, crypto.randomUUID(), "POST")).status === 201);
    tables.articles[0].published_at = "2026-07-16T00:00:00Z";
    const snap = await (await api("?slug=new")).json();
    const response = await api("", {
      ...create,
      title: "Revised",
      expectedVersion: snap.version,
      status: "update",
    });
    check((await response.json()).url === first.url);
    const row = await (await api("?public=article&slug=new")).json();
    check(
      row.title === "Revised" &&
        row.published_at === tables.articles[0].published_at,
    );
    check(tables.articles.length === 1 && tables.revisions.length === 1);
  } finally {
    globalThis.fetch = old;
  }
});
