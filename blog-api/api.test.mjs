// npm test: the same checks run against the project-folder store and a simulated GitHub.
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { cleanInput, readEntry, slugify } from "../app/lib/entry.ts";
import { handle } from "./api.ts";
import { fakeGithub, idOf } from "./fake-github.mjs";
import { fileStore } from "./files.ts";
import worker from "./worker.ts";

const PASSWORD = "only-for-these-tests";
const SITE = "https://spanishteacher.mx";
const jpeg = (n) => Buffer.from([0xff, 0xd8, 0xff, n]);
const story = (more = {}) => ({
  title: "Café y pan",
  summary: "One sentence.",
  category: "Places",
  blocks: [{ type: "text", text: "Hello" }],
  ...more,
});

const github = fakeGithub();
const root = mkdtempSync(path.join(tmpdir(), "blog-test-"));
let api;
before(async () => { await new Promise((r) => github.server.listen(0, "127.0.0.1", r)); api = `http://127.0.0.1:${github.server.address().port}`; });
after(() => github.server.close());

const setups = {
  "project folder": {
    call: (r, settings = {}) => handle(r, { store: fileStore(root), password: PASSWORD, secret: "s", mayTry: async () => true, ...settings }),
    has: (p) => existsSync(path.join(root, p)),
    read: (p) => readFileSync(path.join(root, p)),
    count: () => { try { return readdirSync(path.join(root, "public/blog")).length; } catch { return 0; } },
  },
  "GitHub worker": {
    call: (r, env = {}) => worker.fetch(r, { BLOG_PASSWORD: env.password ?? PASSWORD, GITHUB_TOKEN: "token", REPO: "o/r", BRANCH: "main", ASSETS: { fetch: async (url) => new Response(`file ${url.pathname}`) }, GITHUB_API: api, LOGIN_LIMIT: { limit: async () => ({ success: env.mayTry ? await env.mayTry() : true }) } }),
    has: (p) => github.state.files.has(p),
    read: (p) => github.state.blobs.get(github.state.files.get(p)),
    count: () => [...github.state.files.keys()].filter((p) => p.startsWith("public/blog/")).length,
  },
};

for (const [name, { call, has, read, count }] of Object.entries(setups)) {
  describe(name, () => {
    let session;
    const ask = (method, p, body, headers = {}, more) =>
      call(new Request(`${SITE}/api/blog/${p}`, { method, headers: { origin: SITE, ...(session && { authorization: `Bearer ${session}` }), ...headers }, body: body && JSON.stringify(body) }), more);
    const upload = async (d) => (await (await ask("POST", "photos", { content: d.toString("base64"), encoding: "base64" })).json()).id;

    test("nothing works without the password", async () => {
      for (const [m, p] of [["GET", "entries"], ["POST", "entries"], ["PUT", "entries/a"], ["DELETE", "entries/a"], ["POST", "photos"], ["GET", `photos/${"a".repeat(40)}`]])
        assert.equal((await ask(m, p, m === "GET" || m === "DELETE" ? undefined : {})).status, 401, `${m} ${p}`);
      for (const password of ["", "wrong", PASSWORD.toUpperCase(), `${PASSWORD} `, null, { a: 1 }]) assert.equal((await ask("POST", "login", { password })).status, 401);
      const soon = Date.now() + 9e6;
      for (const fake of ["", ".", `${soon}.`, `${soon}.${"0".repeat(64)}`, `NaN.${"0".repeat(64)}`]) assert.equal((await ask("GET", "entries", undefined, { authorization: `Bearer ${fake}` })).status, 401, fake);
    });
    test("refuses short passwords, too many tries and other websites", async () => {
      assert.equal((await ask("POST", "login", { password: "short" }, {}, { password: "short" })).status, 503);
      assert.equal((await ask("POST", "login", { password: PASSWORD }, {}, { mayTry: async () => false })).status, 429);
      const other = await ask("POST", "login", { password: PASSWORD }, { origin: "https://evil.example" });
      assert.equal(other.status, 403);
      assert.equal(other.headers.get("access-control-allow-origin"), null);
    });
    test("the right password opens a session that can't be altered", async () => {
      session = (await (await ask("POST", "login", { password: PASSWORD })).json()).session;
      assert.equal((await ask("GET", "entries")).status, 200);
      const [until, mac] = session.split(".");
      assert.equal((await ask("GET", "entries", undefined, { authorization: `Bearer ${Number(until) + 1}.${mac}` })).status, 401);
      assert.equal((await ask("GET", "entries", undefined, {}, { password: "another-password" })).status, 401);
    });
    test("publish, edit, photos, take down", async () => {
      const [a, b] = [jpeg(1), jpeg(2)];
      const [ida, idb] = [await upload(a), await upload(b)];
      assert.equal(ida, idOf(a));
      assert.deepEqual(Buffer.from(await (await ask("GET", `photos/${ida}`)).arrayBuffer()), a);
      const cover = { id: ida, w: 4, h: 3, alt: "x" };
      const one = (await (await ask("POST", "entries", { entry: story({ cover }) })).json()).entry;
      assert.equal(one.slug, "cafe-y-pan");
      assert.deepEqual(read(`public/blog/${ida}.jpg`), a);
      assert.deepEqual(readEntry(read("content/oaxaca/cafe-y-pan.json").toString()), one);
      const two = (await (await ask("POST", "entries", { entry: story({ cover }) })).json()).entry;
      assert.equal(two.slug, "cafe-y-pan-2");

      assert.equal((await ask("PUT", "entries/cafe-y-pan", { entry: story(), basedOn: "older" })).status, 409);
      const next = story({ title: "New title", cover: { ...cover, id: idb } });
      const edited = (await (await ask("PUT", "entries/cafe-y-pan", { entry: next, basedOn: one.updated })).json()).entry;
      assert.deepEqual([edited.slug, edited.date, edited.title], ["cafe-y-pan", one.date, "New title"]);
      assert.ok(has(`public/blog/${ida}.jpg`), "still used by the second story");
      assert.equal((await ask("DELETE", "entries/cafe-y-pan-2")).status, 200);
      assert.ok(!has(`public/blog/${ida}.jpg`) && has(`public/blog/${idb}.jpg`));
      assert.deepEqual((await (await ask("GET", "entries")).json()).entries.map((e) => e.slug), ["cafe-y-pan"]);
      assert.equal((await ask("DELETE", "entries/cafe-y-pan")).status, 200);
      assert.equal(count(), 0);
      assert.equal((await ask("DELETE", "entries/cafe-y-pan")).status, 404);
      assert.equal((await ask("POST", "entries", { entry: story({ title: "Back again", cover }) })).status, 200, "photo of a removed story can return");
    });
    test("bad stories and sneaky addresses are refused", async () => {
      assert.equal((await ask("POST", "entries", { entry: {} })).status, 422);
      assert.equal((await ask("POST", "entries", { entry: story({ map: "javascript:alert(1)" }) })).status, 422);
      assert.equal((await ask("POST", "entries", { entry: story({ blocks: [{ type: "text", text: "x".repeat(300_000) }] }) })).status, 413);
      for (const p of ["entries/..%2F..%2Fpackage", "entries/a/../../x", "entries/%2e%2e", "photos/..%2Fa"]) assert.ok([404, 405].includes((await ask("DELETE", p)).status), p);
      assert.equal((await ask("POST", "photos", { content: "" }, { "content-length": "9000000" })).status, 413);
      assert.equal((await ask("POST", "photos", { content: "A".repeat(6_100_000) })).status, 413);
      const missing = await ask("POST", "entries", { entry: story({ title: "Lost photo", cover: { id: "b".repeat(40), w: 1, h: 1, alt: "" } }) });
      assert.deepEqual([missing.status, has("content/oaxaca/lost-photo.json")], [502, false]);
    });
  });
}

test("GitHub: a push at the same moment is retried", async () => {
  const login = await setups["GitHub worker"].call(new Request(`${SITE}/api/blog/login/`, { method: "POST", body: JSON.stringify({ password: PASSWORD }) }));
  const { session } = await login.json();
  github.state.failNext = 2;
  const response = await setups["GitHub worker"].call(new Request(`${SITE}/api/blog/entries/`, { method: "POST", headers: { authorization: `Bearer ${session}` }, body: JSON.stringify({ entry: story({ title: "Busy" }) }) }));
  assert.equal(response.status, 200);
  assert.ok(github.state.files.has("content/oaxaca/busy.json"));
  assert.deepEqual([...github.state.tokens], ["Bearer token"]);
});

test("GitHub worker: a missing file is never kept, and missing keys are named", async () => {
  const { call } = setups["GitHub worker"];
  const missing = await call(new Request(`${SITE}/blog/x.jpg`));
  assert.deepEqual([missing.status, await missing.text(), missing.headers.get("cache-control")], [404, "file /404/", "no-store"]);
  const bare = await worker.fetch(new Request(`${SITE}/api/blog/entries/`), { BLOG_PASSWORD: PASSWORD, REPO: "o/r", BRANCH: "main" });
  assert.deepEqual([bare.status, /GitHub key/.test((await bare.json()).error)], [503, true]);
});

test("entry rules", () => {
  assert.equal(slugify("¿Dónde comer en Jalatlaco? Año Nuevo!"), "donde-comer-en-jalatlaco-ano-nuevo");
  assert.equal(slugify("¡¿?!"), "story");
  const { input, problems } = cleanInput(story({ category: "x", extra: 1, verdict: { answer: "constructor" }, blocks: [{ type: "script" }, null, { type: "text", text: " a\r\nb\u0000 " }] }));
  assert.deepEqual([problems, input.category, input.verdict, input.blocks, "extra" in input], [[], "Food and drink", undefined, [{ type: "text", text: "a\nb" }], false]);
  assert.equal(readEntry("{broken"), undefined);
});
