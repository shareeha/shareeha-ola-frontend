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

test("mount, visibility and page restoration issue no verification requests", () => {
  const window = new EventTarget(), document = new EventTarget();
  let cleanup, refreshes = 0;
  const component = load("app/components/StorefrontRefresh.tsx", {
    react: { useEffect(fn) { cleanup = fn(); } },
    "next/navigation": { useRouter: () => ({ refresh() { refreshes++; } }) },
    "../lib/companyUpdates": { COMPANY_UPDATED_EVENT: "company", COMPANY_UPDATED_KEY: "company-key" },
    "../lib/catalogUpdates": { CATALOG_UPDATED_EVENT: "catalog", CATALOG_UPDATED_KEY: "catalog-key", CATALOG_REFRESH_EVENT: "refresh" },
  }, { window, document, fetch: () => assert.fail("unexpected request") });
  for (let i = 0; i < 20; i++) {
    component.default();
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("pageshow"));
    window.dispatchEvent(new Event("focus"));
    cleanup();
  }
  assert.equal(refreshes, 0);
  component.default();
  window.dispatchEvent(new Event("company"));
  assert.equal(refreshes, 1);
  cleanup();
});

test("admin writes invalidate matching tags only after successful saves", async () => {
  const tags = [], paths = [];
  const invalidate = load("app/api/admin/_lib.ts", {
    "next/cache": { revalidateTag: key => tags.push(key), revalidatePath: path => paths.push(path) },
  });
  const proxy = { ...invalidate, getBackend: () => "https://example.invalid", forwardCookies: (_, opts) => opts };
  const cases = {
    "brands-settings": ["brands/settings/toggle", "brands/banner/[brand]", "brands/max"],
    reviews: ["reviews/admin-add", "reviews/[id]", "reviews/[id]/toggle"],
    categories: ["main-categories", "main-categories/rename", "main-categories/remove", "sub-categories/remove",
      "sub-categories/max", "sub-categories/settings/max", "sub-categories/settings/image", "sub-categories/settings/toggle"],
    company: ["company", "company/upload/[key]", "company/image/[key]", "company/footer-image/[key]", "company/footer-file/[key]", "company/footer-media/[key]"],
    products: ["products", "products/bulk-delete", "products/bulk-stock", "products/[id]"],
  };
  const req = {
    headers: new Headers(), nextUrl: new URL("https://example.invalid/?name=sample"),
    json: async () => ({ ids: [id], name: "sample" }), text: async () => "{}",
    formData: async () => { const form = new FormData(); form.set("category", "A & B"); return form; },
  };
  let status, url;
  for (const [tag, routes] of Object.entries(cases)) for (const path of routes) {
    const route = load("app/api/admin/" + path + "/route.ts", {
      "next/server": { NextResponse: Response },
      "../_lib": proxy, "../../_lib": proxy, "../../../_lib": proxy,
    }, { fetch: async target => { url = target; return Response.json({ _id: id }, { status }); } });
    const writes = Object.keys(route).filter(method => ["PUT", "POST", "PATCH", "DELETE"].includes(method));
    assert.ok(writes.length, path);
    for (const method of writes) for (status of [400, 200]) {
      tags.length = paths.length = 0;
      await route[method](req, { params: Promise.resolve({ id, key: "logo", brand: "STC" }) });
      assert.ok(!paths.includes("/"), path);
      if (status === 400) {
        assert.deepEqual(tags, [], path);
        assert.deepEqual(paths, [], path);
        continue;
      }
      assert.ok(tags.includes(tag), path + " " + method);
      if (tag === "brands-settings") assert.deepEqual(tags, ["brands-settings", "home_sections"]);
      if (tag === "reviews" || tag === "company") assert.deepEqual(tags, [tag]);
      if (path.endsWith("/settings/image")) assert.ok(url.endsWith("/sub-categories/image/A%20%26%20B"));
      if (path.endsWith("/rename") || path.endsWith("/remove")) assert.ok(tags.includes("product-details"));
    }
  }
});

test("public Next reads keep long tagged caches and refill from fresh backend data", async () => {
  const calls = [];
  const fetch = async (url, opts) => { calls.push({ url, opts }); return Response.json([]); };
  const imports = {
    "next/server": { NextResponse: Response },
    "../admin/_lib": { getBackend: () => "https://example.invalid" },
    "../../admin/_lib": { getBackend: () => "https://example.invalid" },
  };
  const company = load("app/lib/getCompany.ts", {
    react: { cache: fn => fn }, "./companyBrand": { updateCompanyBrand: data => data },
  }, { fetch });
  await company.getCompany();
  assert.deepEqual(calls.pop().opts.next, { revalidate: 2592000, tags: ["company"] });
  for (const [route, tag] of [["products", "products"], ["products/[id]", "product_" + id],
      ["products/featured", "featured"], ["reviews", "reviews"], ["sub-categories-home", "categories"]]) {
    const api = load("app/api/" + route + "/route.ts", imports, { fetch });
    const res = await api.GET({ nextUrl: new URL("https://example.invalid/") }, { params: Promise.resolve({ id }) });
    assert.doesNotMatch(res.headers.get("cache-control") || "", /s-maxage|stale-while-revalidate/);
    assert.ok(calls.length, route);
    for (const { url, opts } of calls.splice(0)) {
      assert.equal(opts.next.revalidate, tag === "categories" ? 2592000 : 604800);
      assert.ok(opts.next.tags.includes(tag), route);
      if (route.startsWith("products")) assert.equal(new URL(url).searchParams.get("fresh"), "1");
    }
  }
});

test("catalog errors stay errors and never fetch data from a different deployment", async () => {
  const calls = [];
  const api = load("app/api/products/route.ts", {
    "next/server": { NextResponse: Response }, "../admin/_lib": { getBackend: () => "https://example.invalid" },
  }, { fetch: async url => { calls.push(url); return new Response(null, { status: 503 }); } });
  const response = await api.GET({ nextUrl: new URL("https://example.invalid/?brand=STC") });
  assert.equal(response.status, 502);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(calls.length, 1);
});

test("exports continue past 1000 items and reject repeated pages", async () => {
  const rows = Array.from({ length: 1001 }, (_, i) => ({ _id: String(i) }));
  let ignore = false;
  const api = load("app/lib/exportProducts.ts", {}, { fetch: async url => {
    const params = new URL(url).searchParams;
    const offset = ignore ? 0 : Number(params.get("offset"));
    return Response.json(rows.slice(offset, offset + Number(params.get("limit"))));
  } });
  assert.deepEqual(await api.exportProducts("https://example.invalid", "_id"), rows);
  ignore = true;
  await assert.rejects(api.exportProducts("https://example.invalid", "_id"), /Inconsistent/);
});

test("a brand page requests only its brand and requested page", async () => {
  const calls = [];
  const api = load("app/lib/catalogGrid.ts", {
    "../api/admin/_lib": { getBackend: () => "https://example.invalid" },
  }, { fetch: async url => { calls.push(new URL(url)); return Response.json({ products: [], total: 0, page: 1 }); } });
  await api.getCatalogGrid({ brand: "A & B" }, 2);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].searchParams.get("brand"), "A & B");
  assert.equal(calls[0].searchParams.get("page"), "2");
});

test("scoped invalidation skips unrelated routers and featured lists with conservative fallback", () => {
  const tags = [];
  const api = load("app/api/admin/_lib.ts", {
    "next/cache": { revalidateTag: tag => tags.push(tag), revalidatePath() {} },
  });
  api.revalidateProducts(id, false, "group-old,group-new,products");
  assert.ok(tags.includes("group-old") && tags.includes("group-new") && !tags.includes("related-categories"));
  assert.ok(tags.includes("products") && !tags.includes("routers") && !tags.includes("featured"));
  api.revalidateProducts(id, false);
  assert.ok(tags.includes("routers") && tags.includes("featured") && tags.includes("related-categories"));
});

test("search carries filter, offset and sort and never caches typed terms", async () => {
  let request;
  const route = load("app/api/products/route.ts", {
    "next/server": { NextResponse: Response },
    "../admin/_lib": { getBackend: () => "https://example.invalid" },
  }, { fetch: async (url, options) => { request = { url: new URL(url), options }; return Response.json([]); } });
  await route.GET({ nextUrl: new URL("https://store.example/?view=search&q=باقة&offset=24&sort=price_asc&brand=STC") });
  const params = request.url.searchParams;
  assert.equal(params.get("view"), "search");
  assert.equal(params.get("offset"), "24");
  assert.equal(params.get("sort"), "price_asc");
  assert.equal(params.get("brand"), "STC");
  assert.equal(request.options.cache, "no-store");
});

test("Bytespider can read catalog landing pages but stays blocked elsewhere", () => {
  const { middleware } = load("middleware.ts", { "next/server": { NextResponse: class extends Response {
    static next() { return new Response(); }
  } } });
  const page = "/product/" + id;
  const status = (pathname, method = "GET", agent = "Bytespider") => middleware({
    method, nextUrl: { pathname }, headers: new Headers({ "user-agent": agent }),
  }).status;
  assert.equal(status(page), 200);
  assert.equal(status(page, "HEAD"), 200);
  assert.equal(status("/tiktok-catalog.xml"), 200);
  assert.equal(status(page, "POST"), 403);
  assert.equal(status("/account/"), 403);
  assert.equal(status(page, "GET", "AhrefsBot"), 403);
});

test("catalog feeds publish JPG or PNG for main and extra product images", () => {
  const storefront = load("app/lib/storefront.ts");
  const feed = load("app/lib/catalogFeed.ts", { "./storefront": storefront, "./exportProducts": {} });
  const cdn = "https://res.cloudinary.com/vjk72vce/image/upload/";
  const products = [{ _id: id, name: "Plan", image: cdn + "plan.webp",
    images: [cdn + "plan.webp", cdn + "detail.webp"] },
    { _id: other, name: "Virgin", image: "/virgin-internet.webp" }];
  const xml = feed.buildTikTokXmlFeed(products);
  for (const data of [xml, feed.buildTikTokCsvFeed(products)]) {
    assert.ok(data.includes(cdn + "plan.jpg"));
    assert.ok(data.includes(storefront.SITE_URL + "/catalog/virgin-internet.jpg"));
    assert.ok(!data.includes(".webp"));
  }
  assert.ok(xml.includes(cdn + "detail.jpg"));
});
