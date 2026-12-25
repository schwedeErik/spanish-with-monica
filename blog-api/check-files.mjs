// Runs before every deploy. Example stories and the stand-in photo exist on this computer only and
// are ignored by git, but a build made here contains them. This keeps them off the website.
import { execFileSync } from "node:child_process";

// Cloudflare builds from a fresh copy of the repository, where such files can't exist.
if (process.env.WRANGLER_COMMAND === "deploy" && !process.env.WORKERS_CI) {
  const list = execFileSync("git", ["ls-files", "--others", "--ignored", "--exclude-standard", "content", "public"], { encoding: "utf8" });
  if (list) {
    console.error(`Not published. These files are for this computer only:\n${list}`);
    console.error("Push to GitHub instead: Cloudflare then builds the website without them.");
    process.exit(1);
  }
}
