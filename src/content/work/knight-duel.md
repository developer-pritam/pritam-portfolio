---
title: Knight Duel
code: G-01
summary: A two-player browser game with real-time rooms. Share a link, play a friend.
line: games
visibility: private
status: live
year: 2026
live: https://mini-games.developerpritam.workers.dev
spec:
  - { label: Players, value: "Two, over a shared room link" }
  - { label: Install, value: "None, runs in the browser" }
  - { label: Latency, value: "Rooms live at the edge, close to both players" }
featured: false
order: 120
---

## What it does

Open the link, send it to someone, play. Each room is its own small real-time server that both players connect to,
so moves arrive in a few milliseconds and a dropped connection rejoins the same room.

## Status

Playable. It is the first game in a "mini games" shell that is meant to hold more; the shell exists, the other games
do not yet.
