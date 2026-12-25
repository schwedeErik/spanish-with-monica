// The website on Cloudflare. Pages, pictures and stories are served as files without running
// this code. It only answers /api/blog, where the writing page signs in and saves.
import { handle } from "./api.ts";
import { githubStore } from "./github.ts";

type Env = {
  /** The exported website, see "assets" in wrangler.jsonc */
  ASSETS: { fetch(address: URL): Promise<Response> };
  BLOG_PASSWORD?: string;
  GITHUB_TOKEN?: string;
  REPO: string;
  BRANCH: string;
  LOGIN_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
  GITHUB_API?: string;
};

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Anything else that ends up here has no file. The error page is sent from here and not by
    // Cloudflare, because public/_headers would let browsers keep it for a year in place of a photo
    // or script that is only missing for a second, while a new version spreads.
    if (!new URL(request.url).pathname.startsWith("/api/blog/")) {
      const page = await env.ASSETS.fetch(new URL("/404/", request.url));
      return new Response(page.body, {
        status: 404,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
      });
    }
    return handle(request, {
      store: githubStore({ repo: env.REPO, branch: env.BRANCH, token: env.GITHUB_TOKEN ?? "", api: env.GITHUB_API }),
      password: env.BLOG_PASSWORD,
      secret: env.GITHUB_TOKEN,
      mayTry: async (visitor) => (await env.LOGIN_LIMIT.limit({ key: visitor })).success,
    });
  },
};
export default worker;
