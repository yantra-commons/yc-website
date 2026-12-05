# Yantra Commons website

The site for [Yantra Commons](https://yantra-commons.github.io/yc-website/), an open-source hardware lab. It designs small devices and publishes every schematic, firmware file, parts list and case file.

Docs live on [Mintlify](https://yantro.mintlify.app/). Code lives in the [GitHub org](https://github.com/yantra-commons).

## Run it

```bash
npm install
npm run dev        # http://localhost:4321/yc-website/
npm run build      # type-checks, then builds to dist/
npm run preview
```

Node 22 or later.

## Edit the words

The site is one page: the name, the mission and the vision. The two statements live in `src/lib/site.ts` (`mission`, `vision`). Change them there.

## The 3D board

`src/scripts/board.ts` builds the circuit board in three.js from a fixed seed: traces, parts, silkscreen and the field of boards. The scroll drives one value from 0 (the board) through 1 (taken apart, at the mission) to 2 (the field, at the vision). Under reduced motion it shows one still frame; without WebGL the page shows a still glow instead. Phones get a lighter board.

## Contact

Set the repository variable `PUBLIC_CONTACT_EMAIL` (Settings → Secrets and variables → Actions → Variables) and the footer shows it. See `.env.example` for local use.

## Sponsor logos

Logos live in `public/sponsors/`, named by slug (`pcbway.svg`, `bitshala.png`, `ihub-divyasampark.png`, `mintlify.svg`). They sit on the dark footer, so use a light or reversed version. Sources: PCBWay's logo file from its own blog (green recoloured white), Bitshala's and iHub DivyaSampark's from their sites, Mintlify's dark-mode wordmark from mintlify.com. A sponsor without a file shows its name in text.

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. In the repo settings, set Pages → Source to **GitHub Actions**.

The site builds for `https://yantra-commons.github.io/yc-website/` by default. For a custom domain, set the repository variables `SITE_URL=https://your.domain` and `BASE_PATH=/`, and add the domain under Pages settings.

`.github/workflows/ci.yml` builds every pull request.

## Stack

- Astro, static output.
- Plain CSS with custom properties in `src/styles/global.css`. No framework.
- three.js for the board, loaded after the words, so the page reads before the scene arrives.
- Fonts self-hosted: Martian Mono and Instrument Sans.

## Licence

Code under [MIT](LICENSE). Content under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Each device keeps its own hardware and firmware licence in its repository.
