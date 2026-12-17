import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const id = "12345678901234567890abcd";
const other = "abcdefabcdefabcdefabcdef";
function load(file, imports = {}, globals = {}) {
  const code = readFileSync(new URL("../" + file, import.meta.url), "utf8");
  const js = ts.transpileModule(code, {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const mod = { exports: {} };
  const get = name => {
    assert.ok(Object.hasOwn(imports, name), "Unexpected dependency: " + name);
    return imports[name];
  };
  const run = new Function("module", "exports", "require", ...Object.keys(globals), js);
  run(mod, mod.exports, get, ...Object.values(globals));
  return mod.exports;
}


test("price edits keep unrelated details, while group changes renew recommendations", async () => {
  const tags = [], paths = [];
  const invalidation = load("app/api/admin/_lib.ts", {
    "next/cache": { revalidateTag: key => tags.push(key), revalidatePath: path => paths.push(path) },
  });
  let status = 400, moved = "0";
  const api = load("app/api/admin/products/[id]/route.ts", {
    "next/server": { NextResponse: Response },
    "../../_lib": { ...invalidation, getBackend: () => "https://example.invalid", forwardCookies: (_, opts) => opts },
  }, { fetch: async () => Response.json({}, { status, headers: { "X-Product-Group-Changed": moved } }) });
  const req = { json: async () => ({ originalPrice: 49 }) };
  const ctx = { params: Promise.resolve({ id }) };
  await api.PUT(req, ctx);
  assert.deepEqual(tags, []);
  status = 200;
  await api.PUT(req, ctx);
  assert.deepEqual(paths, ["/product/" + id]);
  assert.ok(tags.includes("products") && tags.includes("product_" + id));
  assert.ok(!tags.includes("related-selection") && !tags.includes("product-details"));
  assert.ok(!tags.includes("product_" + other));
  await api.PATCH(req, ctx);
  assert.ok(!tags.includes("related-selection"));
  moved = "1";
  await api.PUT(req, ctx);
  assert.ok(tags.includes("related-selection"));
  invalidation.revalidateProducts();
  assert.ok(tags.includes("product-details"));
  assert.ok(!paths.includes("/"));
});

test("company, footer image, document and removal invalidate after success only", async () => {
  const tags = [];
  const invalidate = load("app/api/admin/_lib.ts", {
    "next/cache": { revalidateTag: key => tags.push(key), revalidatePath: path => assert.notEqual(path, "/") },
  });
  const proxy = { ...invalidate, getBackend: () => "https://example.invalid", forwardCookies: (_, opts) => opts };
  let status;
  for (const path of ["", "footer-image/[key]/", "footer-file/[key]/", "footer-media/[key]/"]) {
    const route = load("app/api/admin/company/" + path + "route.ts", {
      "next/server": { NextResponse: Response },
      "../_lib": proxy, "../../../_lib": proxy,
    }, { fetch: async () => Response.json({}, { status }) });
    const write = route.POST || route.DELETE || route.PUT;
    const req = { json: async () => ({}), formData: async () => new FormData() };
    const params = { params: Promise.resolve({ key: "vatPdf" }) };
    status = 400;
    await write(req, params);
    assert.deepEqual(tags, []);
    status = 200;
    await write(req, params);
    assert.deepEqual(tags.splice(0), ["company"]);
  }
});

test("search and forced refresh bypass persistent caching, catalog uses product tags", async () => {
  const calls = [];
  const route = load("app/api/products/route.ts", {
    "next/server": { NextResponse: Response }, "../admin/_lib": { getBackend: () => "https://example.invalid" },
  }, { fetch: async (_, opts) => { calls.push(opts); return Response.json([]); } });
  for (const query of ["q=sample", "fresh=1", "brand=STC&cardOnly=true"]) {
    const response = await route.GET({ nextUrl: new URL("https://store.example/?" + query) });
    assert.equal(response.status, 200);
    assert.doesNotMatch(response.headers.get("cache-control"), /stale-while-revalidate/);
  }
  assert.equal(calls[0].cache, "no-store");
  assert.equal(calls[1].cache, "no-store");
  assert.deepEqual(calls[2].next.tags, ["products"]);
});

test("live catalog batches edits, replays missed revisions, and uses a public origin", async () => {
  const streams = [], requests = [], timers = new Map();
  let refreshes = 0;
  const document = Object.assign(new EventTarget(), { hidden: false });
  const window = Object.assign(new EventTarget(), {
    setTimeout(fn) { timers.set(1, fn); return 1; },
    clearTimeout(n) { timers.delete(n); },
  });
  const flush = () => { for (const fn of [...timers.values()]) { timers.clear(); fn(); } };
  class EventSource {
    constructor(url, opts) {
      assert.equal(url, "https://api.example/api/products/storefront-events");
      assert.equal(opts.withCredentials, false);
      streams.push(this);
    }
    close() { this.closed = true; }
    send(data) { this.onmessage({ data: JSON.stringify(data) }); }
  }
  const live = load("app/lib/storefrontLive.ts", {
    react: {}, "./catalogUpdates": { CATALOG_REFRESH_EVENT: "changed" },
  }, {
    window, document, EventSource, location: { origin: "https://store.example" },
    fetch: async (url, opts) => { requests.push([url, opts]); return Response.json([]); },
  });
  window.addEventListener("changed", () => refreshes++);
  assert.equal(live.connectStorefront("https://store.example"), undefined);
  const companyEvents = [];
  const disconnect = live.connectStorefront("https://api.example", stamp => companyEvents.push(stamp));
  streams[0].send({ catalog: 20, products: [[id, 20, false]] });
  flush();
  assert.equal(refreshes, 0);
  streams[0].send({ company: 99 });
  assert.deepEqual(companyEvents, [99]);
  assert.equal(timers.size, 0);
  streams[0].send({ catalog: 21, products: [[id, 21, false]] });
  streams[0].send({ catalog: 22, products: [[other, 22, true]] });
  flush();
  assert.equal(refreshes, 1);
  const controller = new AbortController();
  await live.fetchCatalog("q=test", controller.signal);
  assert.equal(requests[0][0], "https://api.example/api/products?q=test");
  assert.equal(requests[0][1].credentials, "omit");
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  assert.ok(streams[0].closed);
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  streams[1].send({ catalog: 23, products: [[id, 23, false]] });
  flush();
  assert.equal(refreshes, 2);
  disconnect();
  assert.ok(streams[1].closed && !live.hasLiveStream());
  await live.fetchCatalog("q=test", controller.signal);
  assert.equal(requests[1][0], "/api/products?q=test");
});

test("catalog streams serialized JSON and still validates responses from older backends", async () => {
  let writer;
  const stream = new ReadableStream({ start(controller) { writer = controller; } });
  const route = load("app/api/products/route.ts", {
    "next/server": { NextResponse: Response },
    "../admin/_lib": { getBackend: () => "https://example.invalid" },
  }, { fetch: async (_, opts) => {
    assert.equal(opts.headers["X-Catalog-Stream"], "1");
    return new Response(stream, { headers: { "X-Catalog-JSON": "1", "Content-Type": "application/json" } });
  } });
  const response = await route.GET({ nextUrl: new URL("https://store.example/?q=sample") });
  assert.equal(response.headers.get("content-type"), "application/json");
  assert.equal(response.headers.has("X-Catalog-JSON"), false);
  assert.match(response.headers.get("cache-control"), /no-store/);
  writer.enqueue(new TextEncoder().encode('[{"name":"منتج"}]'));
  writer.close();
  assert.deepEqual(await response.json(), [{ name: "منتج" }]);

  const legacy = load("app/api/products/route.ts", {
    "next/server": { NextResponse: Response },
    "../admin/_lib": { getBackend: () => "https://example.invalid" },
  }, { fetch: async () => Response.json({ products: [1] }) });
  const cached = await legacy.GET({ nextUrl: new URL("https://store.example/?brand=STC") });
  assert.deepEqual(await cached.json(), { products: [1] });
  assert.match(cached.headers.get("cache-control"), /must-revalidate/);
});

test("catalog sorting preserves duration, manual, brand and price priorities and stable ties", () => {
  const { sortProducts } = load("app/lib/sortProducts.ts");
  const products = [
    { name: "شهر", brand: "زين", originalPrice: 200 },
    { name: "سنة", brand: "STC", sortOrder: 2 },
    { name: "شهر", brand: "STC", originalPrice: 100, salePrice: 40 },
    { name: "شهر", brand: "STC", originalPrice: 60 },
    { name: "شهر", brand: "STC", originalPrice: 60 },
  ];
  const original = products.slice();
  const order = duration => sortProducts(products, duration).map(row => products.indexOf(row));
  assert.deepEqual(order(false), [3, 4, 2, 0, 1]);
  assert.deepEqual(order(true), [1, 3, 4, 2, 0]);
  assert.deepEqual(products, original);
});
