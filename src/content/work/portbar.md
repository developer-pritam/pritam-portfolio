---
title: PortBar
code: M-01
summary: A menu-bar app that shows every open port, the process behind it, and which tool started it (Claude Code, Codex, Cursor, VS Code, a terminal).
line: apps
visibility: public
status: shipped
year: 2026
live: https://portbar.developerpritam.in
repo: https://github.com/developer-pritam/mac-open-port
stack: [Swift, SwiftUI, AppKit, SwiftPM]
spec:
  - { label: Size, value: "~1 MB, native" }
  - { label: Hotkey, value: "⌃⌥P from anywhere" }
  - { label: Requires, value: "macOS 14+ (Liquid Glass panel on macOS 26)" }
  - { label: Launcher detection, value: "walks the parent-process chain" }
video: portbar
featured: true
order: 50
---

## What it does

Click the menu-bar icon and see every listening port with its process name and project folder. The column that
matters is *launched by*: PortBar walks the parent-process chain (and falls back to the inherited environment when the
shell has already exited) to say whether a server was started by Claude Code, Codex, Cursor, VS Code, iTerm or Docker.
Stop it with two clicks, or force-kill if it ignores you. Ports exposed on all interfaces get a `network` tag.

## Why

AI coding agents are good at starting dev servers and bad at stopping them. After the third "port 3000 already in
use" of the day I wanted a list, and I wanted to know who to blame.

## Notes

Icons are drawn in code. Updates come from GitHub Releases. No permissions needed for the hotkey.
