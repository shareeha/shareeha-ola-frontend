import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
function load(file, fetch) {
  const source = readFileSync(new URL("../" + file, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", "require", "fetch", outputText)(exports, require, fetch);
  return exports;
}

test("the file proxy returns a stream before the upstream download ends", async () => {
  let writer;
  const stream = new ReadableStream({ start(controller) { writer = controller; } });
  const signal = new AbortController().signal;
  const { GET } = load("app/api/file-proxy/route.ts", async (_, init) => {
    assert.equal(init.signal, signal);
    assert.equal(init.cache, "no-store");
    return new Response(stream, { headers: { "Content-Type": "application/pdf" } });
  });
  const nextUrl = new URL("https://example.invalid/?url=https://res.cloudinary.com/example.pdf");
  const response = await GET({ nextUrl, signal });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-disposition"), "inline");
  assert.equal(response.headers.get("content-type"), "application/pdf");
  assert.equal(response.headers.get("cache-control"), "public, max-age=3600");
  const reader = response.body.getReader();
  writer.enqueue(Uint8Array.of(1, 2));
  assert.deepEqual((await reader.read()).value, Uint8Array.of(1, 2));
  writer.enqueue(Uint8Array.of(3));
  writer.close();
  assert.deepEqual((await reader.read()).value, Uint8Array.of(3));
  assert.equal((await reader.read()).done, true);
});

test("public pages reject malformed action headers and leave forms and plausible IDs to Next", () => {
  const { middleware } = load("middleware.ts");
  const { SERVER_REFERENCE_ID_LENGTH } = require("next/dist/shared/lib/server-reference-info");
  const run = (id, method = "POST", pathname = "/") => middleware({
    method, nextUrl: { pathname },
    headers: new Headers(id == null ? {} : { "Next-Action": id }),
  });
  for (const id of ["x", "0".repeat(40)]) {
    const res = run(id);
    assert.equal(res.status, 404);
    assert.equal(res.headers.get("x-nextjs-action-not-found"), "1");
    assert.equal(res.headers.get("cache-control"), "no-store");
  }
  for (const res of [run(null), run("a".repeat(SERVER_REFERENCE_ID_LENGTH)),
    run("x", "GET"), run("x", "POST", "/unrelated")]) {
    assert.equal(res.headers.get("x-middleware-next"), "1");
  }
});

