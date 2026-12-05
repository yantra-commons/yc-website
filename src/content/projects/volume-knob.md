---
title: volume-knob
slug: volume-knob
tagline: "A plug-and-play USB volume knob from a Digispark ATtiny85 and a rotary encoder."
status: shipped
category: input-device
maker:
  name: Venky
  github: Venkata-Sai-Vishwanath-robo
cover: ../../assets/projects/volume-knob/desk.jpg
coverAlt: "The volume knob, a knurled grey and black cylinder, plugged into a laptop by a short USB cable on a wooden desk"
gallery:
  - src: ../../assets/projects/volume-knob/cover.jpg
    alt: The electronics inside, an aluminium knob on a rotary encoder soldered onto a Digispark USB board
  - src: ../../assets/projects/volume-knob/side.jpg
    alt: The knob, the encoder and the Digispark board stacked together, seen from the side
  - src: ../../assets/projects/volume-knob/parts.jpg
    alt: The parts laid out before assembly
  - src: ../../assets/projects/volume-knob/wiring.jpg
    alt: Wiring between the KY-040 encoder and the Digispark board
repo: https://github.com/yantra-commons/volume-knob
license:
  hardware: CC BY-SA 3.0
  firmware: CC BY-SA 3.0 (V-USB under GPL v2/v3)
bom:
  - { part: Digispark ATtiny85 USB board, qty: 1, costINR: 170 }
  - { part: KY-040 rotary encoder module, qty: 1, costINR: 85 }
  - { part: Female-to-female jumper wires, qty: 5, costINR: 17 }
  - { part: Knob cap, 6 mm D-shaft, qty: 1, costINR: 40 }
buildable: true
publishedDate: 2026-06-04
featured: true
tags: [attiny85, usb-hid, digispark, encoder]
---

## The problem

Commercial desk volume knobs cost many times their parts and often need a companion app. The parts for this one come to under ₹400.

## How it works

The ATtiny85 runs the V-USB software USB stack and shows up as a standard USB HID consumer-control device. Turning the encoder sends the media keys every OS already understands: `0xE9` for volume up, `0xEA` for volume down. No drivers, no software, no setup. It works on Windows, Linux and Android over OTG.

## Build notes

Before flashing, plug the Digispark in and turn the encoder. If the computer plays a USB disconnect sound on every turn, you have a clone board: wire the encoder's CLK to P0, not P5. Original Digistump boards can use P5 and keep the push-to-mute button.

## What went wrong

On most cheap clones, P5 is still the hardware reset pin, so every encoder pulse on P5 reset the chip. Moving CLK to P0 fixed it for every board we tried.

The firmware builds on Stefan Wagner's tinyKnob (CC BY-SA 3.0), with V-USB and the Micronucleus uploader under the GPL.
