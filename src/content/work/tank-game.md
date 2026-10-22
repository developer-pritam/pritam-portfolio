---
title: Tank game (netcode lab)
short: "Tank game"
code: G-02
summary: A multiplayer tank game built to learn real netcode. An authoritative server, client prediction, lag compensation and interest management.
line: games
alsoOn: [lab]
visibility: private
status: wip
year: 2026
spec:
  - { label: Server, value: "Authoritative, with a tick rate that adapts to load" }
  - { label: Client, value: "Predicts its own movement and reconciles with the server" }
  - { label: Fairness, value: "Lag compensation rewinds hits to what the shooter saw" }
  - { label: Scale, value: "Each client only receives updates for what it can see" }
featured: false
order: 121
---

## What it is

Less a game than a test bench for the four techniques every real-time multiplayer game needs. The tanks are
placeholders; the server loop, the prediction, the rewind-on-hit and the per-client interest filtering are the point.

## Status

Unfinished. The networking works; the game around it does not exist yet. Listed because it taught me more about
real-time systems than any production project, and I would rather show the half-built thing than hide it.
