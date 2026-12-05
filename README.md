# Yantra Commons website

The site for [Yantra Commons](https://yantra-commons.github.io/yc-website/), an open-source hardware lab. It designs small devices, publishes every schematic, firmware file and parts list, and sells finished units to pay for the next device.

Docs live on [Mintlify](https://yantro.mintlify.app/). Code lives in the [GitHub org](https://github.com/yantra-commons).

## Run it

```bash
npm install
npm run dev        # http://localhost:4321/yc-website/
npm run build      # type-checks every device file, then builds to dist/
npm run preview
```

Node 22 or later.

## Add a device

One markdown file in `src/content/projects/` plus photographs in `src/assets/projects/<slug>/`. See [docs/adding-a-project.md](docs/adding-a-project.md) for the template. The build fails with a clear message if a field is wrong.

## How the forms work

There is no backend.

| What | Where it goes |
| --- | --- |
| Orders and sponsor contact | A form service at `PUBLIC_FORM_ENDPOINT` (Formspree or similar), because these hold private details. |

Every form has an email fallback through `PUBLIC_CONTACT_EMAIL`. With no endpoint set, the forms open the visitor's mail app instead.

Set both as repository variables (Settings → Secrets and variables → Actions → Variables). See `.env.example` for local use.

## Sponsor logos

Logos live in `public/sponsors/`, named by slug (`pcbway.svg`, `bitshala.png`, `ihub-divyasampark.png`, `mintlify.svg`). They sit on dark tiles, so use a light or reversed version. Sources: PCBWay's logo file from its own blog (green recoloured white), Bitshala's and iHub DivyaSampark's from their sites, Mintlify's dark-mode wordmark from mintlify.com. A sponsor without a file shows its name in text.

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. In the repo settings, set Pages → Source to **GitHub Actions**.

The site builds for `https://yantra-commons.github.io/yc-website/` by default. For a custom domain, set the repository variables `SITE_URL=https://your.domain` and `BASE_PATH=/`, and add the domain under Pages settings.

`.github/workflows/ci.yml` builds every pull request.

## Stack

- Astro with content collections and a Zod schema (`src/content.config.ts`). Static output.
- Plain CSS with custom properties in `src/styles/global.css`. No framework.
- About 1 KB of inline JavaScript in total: the devices filter and preselecting a device on the order form. Everything works without it.
- Fonts self-hosted: Host Grotesk and JetBrains Mono.
- Photographs only, no drawn product art. A device without a photograph shows its name in type.

## Licence

Code under [MIT](LICENSE). Content (text, photographs, project writeups) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Each device keeps its own hardware and firmware licence, shown on its page.
