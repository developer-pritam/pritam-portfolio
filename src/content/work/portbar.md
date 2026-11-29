---
title: PortBar
code: M-01
summary: A menu-bar app that shows every open port, the process behind it, and which tool started it (Claude Code, Codex, Cursor, VS Code, a terminal).
headline: "Building PortBar: a Mac menu-bar app that tells you which AI agent left your dev server running"
published: 2026-10-03
tags: [macOS, Swift, Developer tools, AI coding agents]
line: apps
visibility: public
status: shipped
year: 2026
live: https://portbar.developerpritam.in
repo: https://github.com/developer-pritam/mac-open-port
stack: [Swift, SwiftUI, AppKit, SwiftPM]
spec:
  - { label: Built in, value: "Two days (2–3 Oct 2026)" }
  - { label: Size, value: "~1 MB, native" }
  - { label: Hotkey, value: "⌃⌥P from anywhere" }
  - { label: Requires, value: "macOS 14+ (Liquid Glass panel on macOS 26)" }
video: portbar
featured: true
order: 50
---

`Error: listen EADDRINUSE: address already in use :::3000`

I was seeing that line several times a day. AI coding agents are very good at starting dev servers and not very good
at stopping them. By the afternoon I'd have a Next.js server Claude Code started, a Vite server from Codex, something
Cursor left behind, and no idea which was which. `lsof -i :3000` tells you a process ID. It doesn't tell you *who*.

So I built PortBar, a small menu-bar app that lists every port listening on your Mac and answers the question that
matters: what started it?

## What it shows

Click the icon (or press ⌃⌥P from anywhere) and you get one row per listening port:

- the **port** and the **process name**
- the **project folder** the process is running in
- **who launched it**: Claude Code, Codex, Cursor, VS Code, iTerm, Terminal, Docker, or a background service
- how long it has been running and how much memory it uses
- a `network` tag when the port is open to your whole network rather than just your machine

Each row has a stop button. The first click asks the process to quit politely; if it ignores you, the second click
force-kills it.

## Finding the ports

macOS already knows everything needed. PortBar asks two command-line tools that ship with every Mac, and parses
their output:

```bash
# every TCP socket in the LISTEN state, with its process ID, in a machine-friendly format
lsof -nP -iTCP -sTCP:LISTEN -F pn

# every process with its parent, uptime, memory and owner
ps -axo pid=,ppid=,etime=,rss=,user=
```

`lsof -F` prints one field per line with a one-letter prefix (`p` for a process, `n` for an address), which is much
easier to parse reliably than the human-readable table. A third call, `lsof -a -d cwd`, gives each process's working
directory, which is where the project folder comes from.

## Working out who started it

Every process on macOS has a parent. A dev server started by Claude Code has a chain of parents that looks something
like `node → zsh → claude → zsh → iTerm2`. PortBar walks that chain upwards, up to 30 steps, and checks each
ancestor's command line against a short list of rules:

```swift
Rule(kind: .agent,  label: "Claude Code",  pattern: #"(^|/)claude( |$)|claude-code|@anthropic-ai/claude"#),
Rule(kind: .agent,  label: "Codex",        pattern: #"(^|/)codex( |$)|@openai/codex"#),
Rule(kind: .agent,  label: "Cursor Agent", pattern: #"(^|/)cursor-agent( |$)"#),
Rule(kind: .editor, label: "Cursor",       pattern: #"Cursor\.app"#),
```

The first rule that matches wins, and agents are checked before editors, so a server started by an agent *inside*
VS Code is credited to the agent.

## When the chain is broken

This was the interesting part. Agents often start a server in a shell that exits straight away. When a parent exits,
macOS hands the orphaned process to `launchd` (process 1), and the chain is gone: the server's parent is now just
"the system".

But the server still carries the **environment variables** it inherited, and those say where it came from. Claude
Code sets `CLAUDECODE=1`. Codex sets `CODEX_THREAD_ID` and a few others. VS Code's terminal sets `TERM_PROGRAM=vscode`.
`ps -E` prints a process's environment after its command line, so when the parent chain runs out, PortBar falls back
to reading it:

```swift
if e["CLAUDECODE"] == "1" || e["CLAUDE_CODE_ENTRYPOINT"] != nil { return (.agent, "Claude Code") }
if ["CODEX_SANDBOX", "CODEX_THREAD_ID", "CODEX_MANAGED_BY_NPM"].contains(where: { e[$0] != nil }) { return (.agent, "Codex") }
if e["CURSOR_AGENT"] == "1" { return (.agent, "Cursor Agent") }
if e["TERM_PROGRAM"] == "vscode" || e["VSCODE_PID"] != nil { return (.editor, "VS Code") }
```

That fallback is what makes the "launched by" column reliable rather than mostly "unknown".

## Small Mac details

- **A global hotkey without asking for permissions.** ⌃⌥P is registered through the old Carbon hotkey API, which
  doesn't need Accessibility access.
- **Liquid Glass on macOS 26**, with a darker fallback on older systems so the text stays readable.
- **Icons drawn in code.** The menu-bar and app icons are Swift drawing code, so they stay sharp at any size.
- **Updates from GitHub Releases**, checked inside the app.
- The whole thing is a small SwiftPM package: no Xcode project, about 1,600 lines of app code.

## What it can't do (yet)

- `ps -E` can only read the environment of **your own** processes. A server started by another user, or by a system
  service, shows up as a background service rather than with its real launcher.
- The rules are a hand-written list. A new agent or editor needs a new line until it's added.

## Try it

PortBar is free and open source. The download page is at
[portbar.developerpritam.in](https://portbar.developerpritam.in), and the code is on
[GitHub](https://github.com/developer-pritam/mac-open-port).
