---
title: Tic-Tac-Win
code: G-03
summary: "Tic-tac-toe where each player keeps only three marks, so every game has a winner. Play a stranger, a friend or the bot."
line: games
visibility: public
status: live
year: 2024
live: https://games.developerpritam.in/tic-tac-win/
repo: https://github.com/developer-pritam/games
stack: [Cloudflare Workers, Durable Objects, WebSockets, TypeScript]
spec:
  - { label: Rule change, value: "A player can only have three marks on the board" }
  - { label: Draws, value: "Impossible" }
  - { label: Players, value: "Two: quick match, a friend's link or the bot" }
featured: false
order: 122
---

## The idea

Tic-tac-toe is solved; two decent players always draw. Limit each player to three marks on the board, remove the
oldest when a fourth is placed, and the game becomes a chase that always ends. The mark that goes next is faded, so
both players can see it coming.

## Status

Live on the [games site](/work/games). I wrote the first version in 2024 with Firestore rooms
([the original repo](https://github.com/developer-pritam/tic-tac-win)). The current one runs on the games site's room
server, which added quick match, the bot and a turn clock.
