---
title: DabBot
slug: dabbot
tagline: "A Bluetooth button-pusher that makes ordinary switches controllable from your phone."
status: shipped
category: actuator
maker:
  name: Venky
  github: Venkata-Sai-Vishwanath-robo
cover: ../../assets/projects/dabbot/cover.svg
coverAlt: "How DabBot works, from the Android app over Bluetooth to an ESP32 driving an SG90 servo that presses a switch"
repo: https://github.com/yantra-commons/DabBot-Hardware
repos:
  - label: Android app and firmware
    url: https://github.com/yantra-commons/DabBot-AndroidApp
license:
  hardware: Not yet specified
  firmware: MIT
bom:
  - { part: ESP32 dev board, qty: 1, costINR: 400 }
  - { part: SG90 servo motor, qty: 1, costINR: 120 }
  - { part: Jumper wires, qty: 3, costINR: 10 }
  - { part: Micro-USB cable, qty: 1, costINR: 120 }
  - { part: "3D-printed box, bracket, gear and pusher (STL in repo)", qty: 1, costINR: 150 }
buildable: true
forSale: true
publishedDate: 2026-01-29
tags: [esp32, servo, bluetooth, android, smart-home]
---

## The problem

Commercial button-pushers like the SwitchBot cost several thousand rupees and depend on a cloud account. Most homes are full of switches and appliances that will never be smart.

## How it works

An ESP32 drives an SG90 servo that physically presses a button or flips a switch. The Android app talks to it directly over Bluetooth. There is no cloud and no account, and both the firmware and the app are open.

Wiring is three wires: servo signal to GPIO 18, power to 5 V, ground to GND.

## Build notes

- The app needs Android 7.0 or later with Bluetooth.
- Pair the DabBot in Android's Bluetooth settings first, then pick it in the app.
- The printed parts (box, bracket, gear and pusher) are in the hardware repo as STL files.
