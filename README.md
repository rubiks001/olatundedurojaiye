# Rubiks: portfolio website

Live at **https://rubiks.website** (`www.rubiks.website` redirects there). Also reachable at https://rubiks-website.olat-duro.workers.dev.

Built from the *Rubiks Portfolio Website PRD v1.1*, *Website Content v1.1*, *Brand Guidelines v1.2* and the *Rubiks Asset Kit*.

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · MDX content · Resend (contact) · Kit (The Solve) · Umami (cookie-free analytics).

## Run it

```bash
npm install
cp .env.example .env.local   # fill in what you have; forms work without keys in dev (they log instead of sending)
npm run dev                  # http://localhost:3000
```

## Add a project (PRD F2)

1. Create `content/work/<slug>.mdx` (copy an existing one). Set `published: true` for a full case study, or `false` for a card marked "Write-up in January".
2. Optional: add a photo to `public/images/` and set `image` and `imageAlt` in the frontmatter. Without a photo, a branded cover is shown.
3. Push. The project appears on /work after the deploy, and `##` headings become the sticky side menu.

Products live in `content/products/`. Site-wide contacts are in `src/lib/site.ts`.

## Before launch

- `npm run check:content` lists every `[ADD: …]` / `[CHECK: …]` fill-in still on the site (they show highlighted in yellow). Launch when it prints none.
- Get written OK from CITS before publishing UniSchedule. If you don't get it, set `published: false` in `content/work/unischedule.mdx`.
- About photo: save it as `public/images/olatunde-portrait.jpg`, then set `HAS_PORTRAIT = true` in `src/app/about/page.tsx`.
- Kit: turn on double opt-in ("incentive email") for the form, and set its confirmation redirect to `https://rubiks.website/the-solve/confirmed`.
- Resend: verify `rubiks.website`, then set `CONTACT_FROM_EMAIL` to an address on it (e.g. `site@rubiks.website`). The domain currently has SPF `-all` and DMARC `p=reject` (no mail allowed), so update both to include Resend when you verify.
- Set the env vars in Cloudflare (see Deploy below). Never commit `.env.local`.
- The downloadable CV is built from `cv/cv.html`: edit it, then run `npm run cv` (uses Chrome) to regenerate `public/cv/rubiks-cv-olatunde-durojaiye.pdf`. No phone number on it; it's public.

## Notes

- `npm run dev` builds into `.next-dev` and `npm run build` into `.next`, so building never breaks a running dev server.

- Logo animation (F8) follows Brand Guidelines p.16, with timing checked against the MP4. The blocks tumble in, orbit and are locked by 2.8 s. The mark then slides left as "Rubiks" and the descriptor fade in beside it, complete by 4.5 s. It ends at 6.5 s. Built in pure CSS from the supplied SVGs (`src/lib/mark.ts`, `src/components/IntroLoader.tsx`).
  - The loader sits on a faint veil (55% page colour, slight blur; Night in dark mode). It floats over the page while the page fills in underneath, and leaves only once the page has fully loaded.
  - **Header logo** (`src/components/HeaderLogo.tsx`): a short version of the same motion on the supplied horizontal lockup. It holds its first frame while the loader is up, then assembles in the top-left corner.
  - **Full**: the first load of a visit.
  - **Reload**: every later load in the same visit plays the Settle beat only, mark alone with no wordmark (~1.3 s).
  - The small blocks tumble as they fly in and orbit, then unwind to 0° as they lock in. The logo as a whole never spins.
  - **Broken**: on 404 and error pages the blocks fly in and keep flying round the core, never locking. "Solve it" (404) or "Try again" (error) catches them mid-flight and locks them in (`src/components/useSolve.ts`).
  - All variants can be skipped with a tap or key and are skipped for reduced motion. The intro has a hard cap (6.8 s full, 1.7 s reload).
  - If you replace the mark SVGs, run `node scripts/gen-mark.mjs`.
  - The MP4 still appears on /brand/rubiks.
- Brand work lives in `content/brand/*.mdx`, with page images in `public/brand-work/<slug>/`.
- Dark theme (F9) is a toggle in the header. Light is the default.
- The rate limit (5 sends per 10 min per visitor) is in-memory, so it applies per server instance. For a strict global limit, swap `src/lib/rate-limit.ts` to Upstash or Vercel KV.
- Security headers (CSP, HSTS, X-Frame-Options and others) are in `next.config.ts`.

## Deploy (Cloudflare Workers)

Runs on Cloudflare Workers through the OpenNext adapter (`wrangler.jsonc`, `open-next.config.ts`). Every page is prerendered, so cached pages are served from the deployed assets and no R2 bucket is needed.

```bash
npm run preview   # build and run it locally in the Workers runtime
npm run deploy    # build and deploy (needs `npx wrangler login` first)
```

Workers Builds is connected to this repo (Worker `rubiks-website`): a push to `main` deploys to production, and other branches get a preview version (preview command `npx opennextjs-cloudflare upload`). Build command `npx opennextjs-cloudflare build`, deploy command `npx opennextjs-cloudflare deploy`.

Variables: the `NEXT_PUBLIC_*` ones are baked in at build time, so set them as **build variables**. `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `KIT_API_KEY` and `KIT_FORM_ID` are read at runtime, so set them as Worker **variables/secrets**.

Nothing that renders at request time can read files with `fs` (Workers have no filesystem); embed them at build time instead, like `scripts/gen-mark.mjs` does for the logo.

### Domains

| Address | What it does |
|---|---|
| `rubiks.website` | The site. Custom domain on the `rubiks-website` Worker. |
| `www.rubiks.website` | Proxied CNAME to `rubiks.website`, plus a 301 Redirect Rule ("Redirect from WWW to root") that keeps the path and query string. |
| `rubiks-website.olat-duro.workers.dev` | Cloudflare's default address for the Worker. |

- The domain is registered at Hostinger; its nameservers point to Cloudflare (`daniella` / `dean.ns.cloudflare.com`), so DNS is managed in Cloudflare, not Hostinger.
- **Always Use HTTPS** is on, so `http://` requests are redirected to `https://`.

