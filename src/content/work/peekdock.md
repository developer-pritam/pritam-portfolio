---
title: PeekDock
code: M-02
summary: Live window previews when you hover a Dock icon, including minimized windows and windows on other Spaces.
line: apps
visibility: public
status: shipped
year: 2026
live: https://peekdock.developerpritam.in
repo: https://github.com/developer-pritam/peek-dock
stack: [Swift, AppKit, Accessibility API, ScreenCaptureKit]
spec:
  - { label: Idle cost, value: "No polling; it reacts to Dock hover events" }
  - { label: Requires, value: "macOS 14+, Accessibility and Screen Recording permissions" }
  - { label: Privacy, value: "Captures live in memory only, nothing written to disk" }
  - { label: Version, value: "1.0.5" }
video: peekdock
featured: false
order: 60
---

## What it does

Hover an app in the Dock and a row of live thumbnails appears, one per window. Click one to focus that window, even
if it is minimized or on another Space. It is the Windows taskbar preview, for the Mac.

## How it works

Dock hover events come from the Accessibility API, so the app does nothing until you hover. Thumbnails are captured
with ScreenCaptureKit and kept in memory. Reaching windows on other Spaces uses private Dock APIs, which is why the
app is not sandboxed and why it is open source: you can read what it does.
