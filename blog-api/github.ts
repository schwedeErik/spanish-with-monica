// Saves entries as commits in the GitHub repository. Every commit starts the normal
// deploy, so a story is a real page on the site one or two minutes later.
import { ENTRY_DIR, readEntry } from "../app/lib/entry.ts";
import type { Store } from "./api.ts";

type Options = { repo: string; branch: string; token: string; api?: string };

export function githubStore({ repo, branch, token, api = "https://api.github.com" }: Options): Store {
  const headers = {
    authorization: `Bearer ${token}`,
    accept: "application/vnd.github+json",
    "x-github-api-version": "2022-11-28",
    "user-agent": "blog-service",
  };
  const call = (method: string, path: string, body?: ArrayBuffer | object | null, accept?: string) =>
    fetch(api + path, {
      method,
      headers: { ...headers, ...(accept && { accept }), ...(body && { "content-type": "application/json" }) },
      body: body == null ? undefined : body instanceof ArrayBuffer ? body : JSON.stringify(body),
    });
  async function json<T>(method: string, path: string, body?: ArrayBuffer | object | null): Promise<T> {
    const response = await call(method, path, body);
    if (!response.ok) throw new Error(`GitHub ${method} ${path}: ${response.status} ${(await response.text()).slice(0, 300)}`);
    return response.json() as Promise<T>;
  }
  const git = `/repos/${repo}/git`;

  return {
    async entries() {
      type Reply = {
        data?: { repository?: { object?: { entries?: { name: string; object?: { text?: string } }[] } | null } | null };
        errors?: unknown;
      };
      const [owner, name] = repo.split("/");
      const reply = await json<Reply>("POST", "/graphql", {
        query: `query($owner:String!,$name:String!,$at:String!){repository(owner:$owner,name:$name){object(expression:$at){... on Tree{entries{name object{... on Blob{text}}}}}}}`,
        variables: { owner, name, at: `${branch}:${ENTRY_DIR}` },
      });
      if (reply.errors || !reply.data?.repository) throw new Error(`GitHub entries: ${JSON.stringify(reply.errors)}`);
      return (reply.data.repository.object?.entries ?? [])
        .filter((f) => f.name.endsWith(".json"))
        .flatMap((f) => readEntry(f.object?.text ?? "") ?? []);
    },
    // Passed straight through: unpacking a photo here would use up the free plan's time limit.
    addPhoto: async (body) => (await json<{ sha: string }>("POST", `${git}/blobs`, body)).sha,
    async photo(id) {
      const response = await call("GET", `${git}/blobs/${id}`, null, "application/vnd.github.raw+json");
      if (!response.ok) return Response.json({ error: "This photo is gone." }, { status: 404 });
      return new Response(response.body, { headers: { "content-type": "image/jpeg" } });
    },
    async save(message, changes) {
      const tree = changes.map(({ path, text, photo }) => ({
        path,
        mode: "100644",
        type: "blob",
        ...(text === undefined ? { sha: photo ?? null } : { content: text }),
      }));
      // Someone may push at the same moment. Then start again from the newest version.
      for (let attempt = 1; ; attempt += 1) {
        const parent = (await json<{ object: { sha: string } }>("GET", `${git}/ref/heads/${branch}`)).object.sha;
        const base = (await json<{ tree: { sha: string } }>("GET", `${git}/commits/${parent}`)).tree.sha;
        const next = (await json<{ sha: string }>("POST", `${git}/trees`, { base_tree: base, tree })).sha;
        const commit = (await json<{ sha: string }>("POST", `${git}/commits`, { message, tree: next, parents: [parent] })).sha;
        const moved = await call("PATCH", `${git}/refs/heads/${branch}`, { sha: commit });
        if (moved.ok) return;
        if (attempt === 3 || (moved.status !== 409 && moved.status !== 422))
          throw new Error(`GitHub branch: ${moved.status} ${(await moved.text()).slice(0, 300)}`);
      }
    },
  };
}
