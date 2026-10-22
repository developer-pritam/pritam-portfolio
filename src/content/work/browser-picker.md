---
title: Browser Picker
code: M-03
summary: Choose which browser opens each link. A keyboard-first picker appears on every click; star a default to skip it.
line: apps
visibility: public
status: shipped
year: 2026
live: https://browserpicker.developerpritam.in
repo: https://github.com/developer-pritam/browser-picker
stack: [Swift, AppKit, SwiftUI, Sparkle]
spec:
  - { label: Keys, value: "1–9 to pick, ⏎ for the starred default, Esc to cancel" }
  - { label: Requires, value: "macOS 14+" }
  - { label: Telemetry, value: "None" }
  - { label: Version, value: "1.0.5, auto-updates" }
video: browser-picker
featured: false
order: 70
---

## What it does

Browser Picker registers as your default browser. When anything opens a link, a small floating panel lists the
browsers you have installed; press a number and the link opens there. Star one browser and the panel stops appearing
until you want it back. Reorder or hide browsers you never use.

## Why

Work profile in one browser, personal in another, a third for testing. Every link from Slack or Mail went to the wrong
one. Now it goes where I point.
