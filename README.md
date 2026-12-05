# Yantra Commons website

The site for [Yantra Commons](https://yantra-commons.github.io/yc-website/), an open-source hardware project from Bengaluru. We fund components for Indian students with hardware ideas, review their builds, publish the good ones openly, and sell some as products to fund the next round.

Docs live on [Mintlify](https://yantro.mintlify.app/). Code lives in the [GitHub org](https://github.com/yantra-commons).

## Run it

```bash
npm install
npm run dev        # http://localhost:4321/yc-website/
npm run build      # type-checks every project file, then builds to dist/
npm run preview
```

Node 22 or later.

## Add a project

One markdown file in `src/content/projects/` plus images in `src/assets/projects/<slug>/`. See [docs/adding-a-project.md](docs/adding-a-project.md) for the template. The build fails with a clear message if a field is wrong.

## How the forms work

There is no backend.

| What | Where it goes |
| --- | --- |
| Project submissions | GitHub Issue Forms in `.github/ISSUE_TEMPLATE/`, labelled `submission`. Public and reviewable. |
| Build reviews | Issue form labelled `review`. |
| Buy enquiries and sponsor contact | A form service at `PUBLIC_FORM_ENDPOINT` (Formspree or similar), because these hold private details. |

Every form has an email fallback through `PUBLIC_CONTACT_EMAIL`. With no endpoint set, the buy and sponsor forms open the visitor's mail app instead.

Set both as repository variables (Settings → Secrets and variables → Actions → Variables). See `.env.example` for local use.

## Sponsor logos

Drop `bitshala.svg`, `pcbway.svg`, `ihub-divyasampark.svg` or `mintlify.svg` (PNG and WebP also work) into `public/sponsors/`. Until a file exists, the name shows as text. The same file appears on the dark strip and on the light sponsor section, so pick a version that reads on both, or a single-colour mark.

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. In the repo settings, set Pages → Source to **GitHub Actions**.

The site builds for `https://yantra-commons.github.io/yc-website/` by default. For a custom domain, set the repository variables `SITE_URL=https://your.domain` and `BASE_PATH=/`, and add the domain under Pages settings.

`.github/workflows/ci.yml` builds every pull request.

## Stack

- Astro with content collections and a Zod schema (`src/content.config.ts`). Static output.
- Plain CSS with custom properties in `src/styles/global.css`. No framework.
- About 1 KB of inline JavaScript in total: the projects filter and preselecting a project on the buy form. Everything works without it.
- Fonts self-hosted: Mona Sans and Geist Mono.

## Licence

Code under [MIT](LICENSE). Content (text, photographs, project writeups) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Each project keeps its own hardware and firmware licence, shown on its page.
