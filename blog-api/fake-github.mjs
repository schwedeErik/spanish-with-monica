// A stand-in for GitHub, so the tests never touch the real repository.
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import path from "node:path";

export const idOf = (d) => createHash("sha1").update(`blob ${d.length}\0`).update(d).digest("hex");

/** Just enough of GitHub to commit files */
export function fakeGithub() {
  const blobs = new Map();
  let files = new Map();
  const trees = new Map();
  const commits = new Map([["c0", { message: "start", tree: "t0", parents: [] }]]);
  trees.set("t0", files);
  const state = { head: "c0", failNext: 0, commits, blobs, tokens: new Set(), get files() { return trees.get(commits.get(state.head).tree); } };
  const put = (d) => (blobs.set(idOf(d), d), idOf(d));
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks).toString();
    const body = raw ? JSON.parse(raw) : {};
    const send = (code, v) => (res.writeHead(code, { "content-type": "application/json" }), res.end(JSON.stringify(v)));
    state.tokens.add(req.headers.authorization);
    const at = `${req.method} ${req.url.replace("/repos/o/r/git", "")}`;
    if (at === "POST /graphql") {
      const dir = body.variables.at.split(":")[1];
      const entries = [...state.files].filter(([p]) => p.startsWith(`${dir}/`)).map(([p, id]) => ({ name: path.basename(p), object: { text: blobs.get(id).toString() } }));
      return send(200, { data: { repository: { object: entries.length ? { entries } : null } } });
    }
    if (at === "POST /blobs") return send(201, { sha: put(Buffer.from(body.content, body.encoding)) });
    if (at.startsWith("GET /blobs/")) {
      const d = blobs.get(at.split("/").pop());
      return d ? (res.writeHead(200), res.end(d)) : send(404, {});
    }
    if (at === "GET /ref/heads/main") return send(200, { object: { sha: state.head } });
    if (at.startsWith("GET /commits/")) return send(200, { tree: { sha: commits.get(at.split("/").pop()).tree } });
    if (at === "POST /trees") {
      const next = new Map(trees.get(body.base_tree));
      for (const f of body.tree) {
        if (f.sha === null) { if (!next.delete(f.path)) return send(422, { message: "no such path" }); }
        else if (f.sha && !blobs.has(f.sha)) return send(422, { message: "no such blob" });
        else next.set(f.path, f.sha ?? put(Buffer.from(f.content)));
      }
      const sha = `t${trees.size}`;
      return trees.set(sha, next), send(201, { sha });
    }
    if (at === "POST /commits") {
      const sha = `c${commits.size}`;
      return commits.set(sha, body), send(201, { sha });
    }
    if (at === "PATCH /refs/heads/main") {
      if (state.failNext-- > 0) return send(422, { message: "Update is not a fast forward" });
      return (state.head = body.sha), send(200, {});
    }
    send(404, { at });
  });
  return { state, server };
}
