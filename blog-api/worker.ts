// The website on Cloudflare. Pages, pictures and stories are served as files without running
// this code. It only answers /api/blog, where the writing page signs in and saves.
import { handle } from "./api.ts";
import { githubStore } from "./github.ts";

type Env = {
  /** The exported website, see "assets" in wrangler.jsonc */
  ASSETS: { fetch(request: Request): Promise<Response> };
  BLOG_PASSWORD?: string;
  GITHUB_TOKEN?: string;
  REPO: string;
  BRANCH: string;
  LOGIN_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
  GITHUB_API?: string;
};

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Anything else that ends up here has no file, so this answers with the "not found" page.
    if (!new URL(request.url).pathname.startsWith("/api/blog/")) return env.ASSETS.fetch(request);
    return handle(request, {
      store: githubStore({ repo: env.REPO, branch: env.BRANCH, token: env.GITHUB_TOKEN ?? "", api: env.GITHUB_API }),
      password: env.BLOG_PASSWORD,
      secret: env.GITHUB_TOKEN,
      mayTry: async (visitor) => (await env.LOGIN_LIMIT.limit({ key: visitor })).success,
    });
  },
};
export default worker;
