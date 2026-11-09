# Spanish with Monica

Conversion-focused landing page for Monica’s online Spanish lessons (CEFR A1–C1).

Built with Next.js (App Router), TypeScript, Tailwind CSS, and a Cal.com booking embed.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Static build

GitHub Pages serves a static export (no Node server):

```bash
npm run build
```

Output lands in `out/`.

If you need a subpath deploy (no custom domain), set `BASE_PATH=/spanish-with-monica`.

## Deploy on GitHub Pages

1. Push this repo to GitHub (public or with Pages enabled).
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. For a custom domain: **Settings → Pages → Custom domain**, then point DNS as GitHub instructs.
4. Push to `main`/`master` (or run the **Deploy to GitHub Pages** workflow manually).
