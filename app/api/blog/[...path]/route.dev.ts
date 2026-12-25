// The blog service on this computer. Files ending in .dev.ts only exist in `npm run dev`
// (see next.config.ts), so nothing here is ever part of the published site.
import { handle } from "../../../../blog-api/api.ts";
import { fileStore } from "../../../../blog-api/files.ts";

const store = fileStore(process.cwd());
const tries: number[] = [];

const run = (request: Request) =>
  handle(request, {
    store,
    password: process.env.BLOG_PASSWORD,
    secret: "local",
    async mayTry() {
      const now = Date.now();
      while (tries.length && tries[0] < now - 60_000) tries.shift();
      if (tries.length >= 5) return false;
      tries.push(now);
      return true;
    },
  });
export { run as DELETE, run as GET, run as POST, run as PUT };
