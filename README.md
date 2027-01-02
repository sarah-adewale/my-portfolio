# Sarah Adewale — Portfolio

npm workspaces monorepo:

| Path | What |
| --- | --- |
| `apps/web` | Next.js frontend (new design, JWT tool at `/tools/jwt`) |
| `apps/web/public/v1` | The original 2022–2025 portfolio, served as-is at `/v1` |
| `apps/api` | NestJS backend: `GET /projects`, `GET /projects/:slug`, `GET /articles` (dev.to), `GET /health` |

The last version of the old site before the move is tagged `v1-final`.

## Development

```sh
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
npm run dev          # web on :3000, api on :4000
```

"Send a message" on the site is a `mailto:` link (address in `apps/web/src/content/profile.ts`), so the API sends no email.

```sh
npm test                              # all workspaces
npm run test:e2e -w @portfolio/api    # API end-to-end tests
npm run build
```

## Deploying (Vercel)

Both apps deploy to Vercel from this one repo, as two projects. Vercel runs Next.js natively and runs NestJS
with zero config (it picks up `apps/api/src/main.ts` and serves the whole API as one function).

| Vercel project | Root directory | Serves |
| --- | --- | --- |
| `sarah-portfolio` | `apps/web` | the site, `/tools/jwt` and the old site at `/v1` |
| `sarah-portfolio-api` | `apps/api` | `/projects`, `/articles`, `/health` |

Needs Vercel CLI 48.4 or newer (`npm i -g vercel@latest`).

**1. Create and link both projects.** From the repo root (not a subfolder):

```sh
vercel link --repo
```

Choose to create a new project for `apps/api` and another for `apps/web`, and accept the detected frameworks
(NestJS and Next.js). If it doesn't offer both folders, import the repo twice in the Vercel dashboard instead
(Add New → Project), setting **Root Directory** to `apps/api` and then `apps/web`.

**2. API environment variable.** In `apps/api`, add it for Production (the CLI prompts for the value):

```sh
cd apps/api
vercel env add WEB_ORIGIN production       # the site's URL, e.g. https://sarah-portfolio.vercel.app
```

`WEB_ORIGIN` must match the address people visit exactly (scheme, no trailing slash) (list several, comma-separated, e.g. while moving to a new domain), or the browser blocks the
site's requests to the API. Use your custom domain once you add one. `PORT` and `DEVTO_USERNAME` have defaults.

**3. Deploy the API** and note its URL:

```sh
vercel --prod                              # still in apps/api
curl https://<api-url>/health              # {"status":"ok"}
```

**4. Point the site at the API and deploy it:**

```sh
cd ../web
vercel env add NEXT_PUBLIC_API_URL production   # https://<api-url>, no trailing slash
vercel --prod
```

`NEXT_PUBLIC_API_URL` is baked in at build time, so redeploy the web project whenever it changes.

**5. Automatic deploys.** Connect the GitHub repo (`vercel git connect`, or project Settings → Git) on both
projects. Every push to `master` then deploys production, other branches get preview URLs, and Vercel skips
a project whose folder didn't change.

**Custom domain:** add it to the web project (Settings → Domains), then set the API's `WEB_ORIGIN` to it and
redeploy the API. To serve the API under the same domain, add `api.yourdomain.com` to the API project and use
that for `NEXT_PUBLIC_API_URL`.

Notes:
- The API's rate limit (60 requests a minute per client) and the dev.to article cache live in memory, so they reset when Vercel starts a
  fresh instance. That's fine at portfolio traffic.
- The API fetches dev.to at request time, so new articles show up within the hour without a redeploy.
