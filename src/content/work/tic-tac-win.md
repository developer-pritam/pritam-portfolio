---
title: Tic-Tac-Win
code: G-03
summary: Tic-tac-toe where your oldest move disappears after your third, so every game has a winner. Real-time multiplayer rooms.
line: games
visibility: public
status: shipped
year: 2024
repo: https://github.com/developer-pritam/tic-tac-win
stack: [HTML, Tailwind, Firestore real-time]
spec:
  - { label: Rule change, value: "A player can only have three marks on the board" }
  - { label: Draws, value: "Impossible" }
  - { label: Multiplayer, value: "Room codes, moves sync in real time" }
featured: false
order: 122
---

## The idea

Tic-tac-toe is solved; two decent players always draw. Limit each player to three marks on the board, remove the
oldest when a fourth is placed, and the game becomes a chase that always ends.

## Status

Finished and playable from the repo. A small game, but a complete one.
