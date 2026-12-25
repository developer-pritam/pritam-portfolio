---
title: Tank Arena
code: G-02
summary: "A live tank arena for up to eight players, built to learn real netcode: an authoritative server, client prediction, lag compensation and interest management."
line: games
alsoOn: [lab]
visibility: public
status: live
year: 2026
live: https://games.developerpritam.in/tanks/
repo: https://github.com/developer-pritam/games
stack: [Cloudflare Workers, Durable Objects, WebSockets, TypeScript, Canvas]
spec:
  - { label: Server, value: "Authoritative, 15 to 30 ticks a second depending on load" }
  - { label: Client, value: "Predicts its own movement and reconciles with the server" }
  - { label: Fairness, value: "Lag compensation rewinds a shot by up to 300 ms, to what the shooter saw" }
  - { label: Scale, value: "Each player is only sent the tanks and bullets near them" }
featured: false
order: 121
---

## What it is

It started as a test bench for the four techniques every real-time multiplayer game needs: a server that owns the
truth, a client that predicts its own movement, hit detection that rewinds to what the shooter saw, and updates
filtered to what each player can see. It is now a game you can play: drive, aim and fire, four hits destroy a tank, and
it comes back after three seconds.

## How it runs

Each arena holds up to eight players. While fewer than four tanks are in it, bots named "Bot 1", "Bot 2" and so on fill
the gap, and they leave as people join. A player who does nothing for 90 seconds is removed, and the arena stops
running when the last person leaves. The "Netcode" button on the page shows the live numbers: tick rate, round trip,
how far a shot was rewound, and the prediction error.

## Status

Live on the [games site](/work/games). Tested with simulated lag of about 230 ms, not yet with a full arena of real
players. It taught me more about real-time systems than any production project.
