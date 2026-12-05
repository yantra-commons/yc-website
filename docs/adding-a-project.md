# Adding a device

A device is one markdown file plus its photographs. No code changes.

1. Put the photographs in `src/assets/projects/<slug>/` (JPG, PNG or WebP). Astro resizes and converts them at build time, so full-size photos are fine. Use real photographs only. Until one exists, leave `cover` and `coverAlt` out and the card shows the name in type.
2. Copy the template below to `src/content/projects/<slug>.md` and fill it in.
3. Run `npm run build`. If a field is missing or wrong, the build stops and names the field.
4. Open a pull request. CI builds it; merge to `main` and it deploys.

Files whose name starts with `_` are ignored, so you can keep a draft as `_my-project.md`.

```markdown
---
title: Project name
slug: project-name               # lowercase, dashes; becomes /projects/project-name/
tagline: One line saying what it is and does.
status: shipped                  # shipped | in-progress | proposed
category: input-device           # input-device | tooling | payments | actuator | other
maker:
  name: Full Name
  github: their-username         # username only
cover: ../../assets/projects/project-name/cover.jpg   # optional, a real photograph
coverAlt: What the cover photo shows                  # required with cover
gallery:                         # optional
  - src: ../../assets/projects/project-name/inside.jpg
    alt: What this photo shows
repo: https://github.com/yantra-commons/project-name
repos:                           # optional extra repos
  - label: Hardware
    url: https://github.com/yantra-commons/project-name-hardware
docs: https://yantro.mintlify.app/hardware/project-name   # optional
license:
  hardware: CERN-OHL-S-2.0
  firmware: MIT
bom:                             # use [] for software-only projects
  - { part: ESP32 DevKit, qty: 1, costINR: 400, link: https://example.com/part }
  - { part: SG90 servo, qty: 2, costINR: 120 }
buildable: true                  # can someone build it from the repo today?
forSale: false
priceINR: 1499                   # optional, only when forSale is true
publishedDate: 2026-12-01
featured: false                  # optional, puts it first on the home page
sponsor: Bitshala                # optional
tags: [esp32, servo]
---

## The problem

## How it works

## Build notes

## What went wrong
```

The schema lives in `src/content.config.ts`.
