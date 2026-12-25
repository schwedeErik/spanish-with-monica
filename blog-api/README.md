# Putting the website on Cloudflare

Everything runs in one free Cloudflare Worker called `spanishteacher`:

- **The website** is delivered as plain files. Cloudflare builds them again after every push to `main`.
- **The blog service** in this folder answers only `/api/blog`. It checks Mónica's password and saves each story as a commit in the GitHub repository. That commit is a push too, so the website rebuilds itself with the new story.

The settings are in [`wrangler.jsonc`](../wrangler.jsonc). Visitors keep seeing the current website on GitHub Pages until step 5.

## 1. Push to `main`

This no longer changes the website on GitHub Pages, because its deploy workflow is gone.

## 2. Create the Worker

In the [Cloudflare dashboard](https://dash.cloudflare.com), in the account that already holds the domain: Workers & Pages → Create application → GitHub → choose this repository.

| Setting | Value |
| --- | --- |
| Name | `spanishteacher` (has to match `wrangler.jsonc`) |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Save and deploy. The website is then at `https://spanishteacher.<your account>.workers.dev`.

## 3. Add the password and the GitHub key

**Make the key.** On GitHub: Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.

- Repository access: only this repository
- Permissions: Contents → Read and write. Nothing else.
- Note the expiry date. After that day saving stops until you add a new key.

**Add both to Cloudflare.** Open the Worker → Settings → Variables and Secrets → Add. Choose the type **Secret** for each:

- `BLOG_PASSWORD`: the password Mónica will use. At least 12 characters, for example four random words, not used anywhere else.
- `GITHUB_TOKEN`: the key you just made.

## 4. Try it at the workers.dev address

Open every page once. Then open `/write/`, sign in, publish a short test story, wait until it says it's on the site, and take it down again.

## 5. Move the domain

1. Domain `spanishteacher.mx` → DNS → Records: delete the four `A` records that point to GitHub (`185.199.…`) and the `www` record. **Leave `MX` and `TXT` alone, they are for the email.**
2. Worker → Settings → Domains & Routes → Add → Custom domain: `spanishteacher.mx`. Then add `www.spanishteacher.mx` the same way.
3. Domain → SSL/TLS → Edge Certificates: turn on **Always Use HTTPS**, so the password never travels unprotected.
4. Domain → Rules → Redirect Rules: send `https://www.*` to `https://${1}`, status 301, keep the query string.

Check the website, `/write/` and one email in each direction.

## 6. Close the old door

1. GitHub repository → Settings → Pages: remove the custom domain and unpublish the site.
2. GitHub repository → Settings → General → Danger Zone → Change visibility → Private.
3. Publish and take down one more test story, to be sure that builds still work with the private repository.

## Good to know

- **New password:** change `BLOG_PASSWORD` in the same place. Everyone is signed out at once.
- **Wrong passwords:** about five tries per minute, then the visitor has to wait.
- **Signed in:** for 12 hours per device, or until "Sign out".
- **Mistakes:** every change is a commit, so any earlier version can be restored. This also means a story that was taken down stays in the repository's history.
- **Photos** are made smaller in the browser before they are sent, which also removes hidden data such as the place they were taken.
- **Deploying from your computer** is refused while example stories or the stand-in photo are there, because they would be published too. Push to GitHub instead.
