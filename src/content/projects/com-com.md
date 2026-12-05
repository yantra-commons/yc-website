---
title: com-com
slug: com-com
tagline: "A Rust CLI that identifies, watches and names the serial ports of your boards."
status: shipped
category: tooling
maker:
  name: Venky
  github: Venkata-Sai-Vishwanath-robo
cover: ../../assets/projects/com-com/cover.svg
coverAlt: "A terminal running com-com, listing an Arduino Uno on COM3 and an ESP32 on COM7 with their nicknames"
repo: https://github.com/yantra-commons/comcom
repos:
  - label: crates.io
    url: https://crates.io/crates/com-com
license:
  hardware: Not applicable (software)
  firmware: MIT
bom: []
buildable: true
forSale: false
publishedDate: 2026-03-15
tags: [rust, cli, serial, arduino, crates-io]
---

## The problem

Plug in two boards and the operating system calls them COM3 and COM7. Which one is the ESP32? Most people unplug and replug until a port disappears.

## How it works

`com-com` detects connected boards by USB vendor and product ID and names them: Arduino Uno, Mega, Nano and R4, ESP32 with CP210x, FTDI, STM32, Teensy, Raspberry Pi Pico, Seeed XIAO, CH340 clones and more.

```sh
cargo install com-com

com-com                       # list connected boards
com-com --watch               # see boards connect and disconnect live
com-com --nickname COM3 "main-board"
com-com --history --days 7    # connection history with uptime
com-com --export json         # or csv
```

Nicknames and history live in your OS application-data folder, so they survive reboots.

## Build notes

Linux may need `libudev-dev` (Debian, Ubuntu) or `systemd-devel` (Fedora) for the `serialport` crate. On Windows, Rust needs a linker: the Visual Studio Build Tools, or GCC through MSYS2.
