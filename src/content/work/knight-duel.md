---
title: Knight Duel
code: G-01
summary: "Two knights share one board, and every square a knight leaves is gone. Play a stranger, a friend or the bot."
line: games
visibility: public
status: live
year: 2026
live: https://games.developerpritam.in/knight-duel/
repo: https://github.com/developer-pritam/games
stack: [Cloudflare Workers, Durable Objects, WebSockets, TypeScript]
spec:
  - { label: Players, value: "Two: quick match, a friend's link or the bot" }
  - { label: Install, value: "None, runs in the browser" }
  - { label: Turn clock, value: "30 seconds a move" }
featured: false
order: 120
---

## What it does

Two knights share an 8×8 board. Each move is a normal knight's jump, and the square you leave is removed. The player
with no square left to jump to loses, so a game is short and never drawn.

## How you play it

Quick match pairs you with another player; if nobody arrives within 10 seconds, a bot named "Bot" takes the seat. A
friend's link opens a private room. The server checks every move, runs the turn clock and gives a dropped player 20
seconds to come back to the same seat.

## Status

Live on the [games site](/work/games), next to seven other games.
