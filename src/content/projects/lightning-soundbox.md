---
title: Lightning Soundbox
slug: lightning-soundbox
tagline: "A Bitcoin Lightning point-of-sale box that says the amount out loud."
status: shipped
category: payments
maker:
  name: Venky
  github: Venkata-Sai-Vishwanath-robo
cover: ../../assets/projects/lightning-soundbox/counter.jpg
coverAlt: "The Lightning Soundbox on a counter: a white printed case with a colour screen above a round speaker grille"
repo: https://github.com/yantra-commons/Lightning-Soundbox
repos:
  - label: Cashu plugin
    url: https://github.com/yantra-commons/lightning-soundbox-cashu
docs: https://yantro.mintlify.app/hardware/lightning-soundbox
license:
  hardware: MIT
  firmware: MIT
bom:
  - { part: ESP32-WROOM-32 dev board, qty: 1, costINR: 400 }
  - { part: "ST7735 1.8\" TFT, 128x160, SPI", qty: 1, costINR: 250 }
  - { part: DFPlayer Mini audio module, qty: 1, costINR: 150 }
  - { part: microSD card, 1 GB or more, qty: 1, costINR: 150 }
  - { part: 8 ohm 1 W speaker, qty: 1, costINR: 120 }
  - { part: MP1584EN 5 V buck converter, qty: 1, costINR: 60 }
  - { part: Momentary 6x6 mm buttons, qty: 3, costINR: 10 }
  - { part: "Passives: resistors, 100 uF capacitor, LED", qty: 1, costINR: 40 }
buildable: true
forSale: false
publishedDate: 2026-10-15
featured: true
sponsor: Bitshala
tags: [bitcoin, lightning, esp32, btcpay, audio]
---

## The problem

UPI soundboxes took over Indian shopfronts because a shopkeeper serving a queue cannot watch a screen or take the customer's word for it. Bitcoin had no equivalent. A Lightning payment needed the merchant to look at a phone.

## How it works

The box sits on the counter showing a Lightning payment QR all day. A customer scans it with their own wallet, types any amount and pays. Within a couple of seconds the box says the amount aloud in English, Hindi or Kannada. The merchant never touches it.

The merchant runs their own BTCPay Server with the Lightning Soundbox plugin. The device always dials out over HTTPS on port 443 and long-polls; the server answers the instant a payment settles. Nothing ever connects to the device, so it works on shop WiFi or a phone hotspot with no port forwarding.

- **No merchant fees.** The sender pays Lightning routing, typically 0.01 to 0.1%.
- **Self-custodial.** The merchant holds their own keys.
- **Same firmware on every unit.** WiFi, server and device secret are learned at pairing and kept in flash.
- **Payments survive downtime.** A sale made while the box is unplugged is announced when it comes back.

Measured delivery from server to device is 36 to 59 ms. End to end, from tapping pay to hearing the amount, takes 2 to 5 seconds, almost all of it the Lightning payment itself.

## Build notes

The spoken numbers are pre-generated clips on the SD card, in Indian convention with lakh before thousand. Folder and file names must be exactly two and three digits (`/01/001.mp3`), or the DFPlayer silently plays nothing.

Budget an evening for the electronics and an evening for the server. The full guide is in `docs/BUILD.md` in the repo.

## What went wrong

- **Brown-outs.** The ESP32's 3.3 V regulator can run the TFT or the DFPlayer, not both. The amplifier's current spikes produced crackling, skipped words and silence until the DFPlayer got its own 5 V buck converter.
- **A wrong pin cost weeks.** An early schematic put the DFPlayer's ground on pin 8, which is actually a speaker pin. The module stayed unpowered and silent with no error. Pins 7 and 10 are ground; a continuity check between them confirms the numbering.
- **Chopped announcements.** A 25-second network request could cut a spoken amount in half, so the firmware now pauses its poll while it speaks.

Built with support from Bitshala.
