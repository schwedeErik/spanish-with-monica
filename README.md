# Spanish with Monica

Conversion-focused landing page for Monica’s online Spanish lessons (CEFR A1–C1).

Built with Next.js (App Router), TypeScript, Tailwind CSS, and a Cal.com booking embed.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## The Oaxaca blog

Mónica writes at `/write/` with her password. Stories are saved as files in `content/oaxaca/`, their photos in `public/blog/`, and every story becomes a normal page at `/oaxaca/<title>/`.

- On this computer: `npm run dev`, then open [http://localhost:3000/write/](http://localhost:3000/write/). The password is in `.env.local` (`BLOG_PASSWORD=…`, at least 12 characters). Stories written here go online with the next commit and push.
- Online: every story is saved as a commit, and the website rebuilds itself, see [blog-api/README.md](blog-api/README.md).
- `npm test` checks the password service (needs Node 22.18 or newer).
- Files named `content/oaxaca/example-*.json` are samples. Git ignores them, so they never reach the website.

## Build

```bash
npm run build
```

This writes the finished website as plain files to `out/`.

## Hosting

The website runs on Cloudflare and is rebuilt after every push to `main`. The steps to set it up, and to move the domain from GitHub Pages, are in [blog-api/README.md](blog-api/README.md).
