---
title: ClawClick
slug: clawclick
tagline: "A three-button macro pad that sends your most-used AI agent prompts in one press."
status: shipped
category: input-device
maker:
  name: Venky
  github: Venkata-Sai-Vishwanath-robo
cover: ../../assets/projects/clawclick/desk.jpg
coverAlt: "The ClawClick macro pad, a grey 3D-printed box with three black keys, on a desk in front of a laptop"
repo: https://github.com/yantra-commons/ClawClick
repos:
  - label: Hardware and case
    url: https://github.com/yantra-commons/ClawClick-Hardware
license:
  hardware: Not yet specified
  firmware: Not yet specified
bom:
  - { part: ESP32 DevKit, qty: 1, costINR: 350 }
  - { part: Tactile push buttons, qty: 3, costINR: 10 }
  - { part: Jumper wires, qty: 4, costINR: 5 }
  - { part: 3D-printed case (STL in repo), qty: 1, costINR: 100 }
buildable: true
forSale: true
publishedDate: 2026-02-16
featured: true
tags: [esp32, macro-pad, ai-agents, 3d-printed]
---

## The problem

Half of what people type into AI agents is the same prompt they typed yesterday: the standup, the end-of-day report, the cab home. Copying it from a notes file every time is the slow part, not the agent.

## How it works

Each of the three buttons maps to a full prompt you write. Press one and your agent runs it.

```
Button press → ESP32 → WiFi → bridge server → WebSocket → agent chat → runs
```

The ESP32 sends a button ID over HTTP. A small Python bridge server looks up the mapped prompt and pushes it into the agent's browser tab over a WebSocket, where an injector script types it and presses Send. Prompts are edited on a local dashboard at `localhost:5000`, so changing one never needs a reflash.

## Build notes

- Buttons go to GPIO 12, 14 and 27, with no resistors needed.
- The case is a single STL file in the hardware repo.
- Total hardware cost is under ₹500.
