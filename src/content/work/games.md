---
title: Games
short: "Games site"
code: G-06
summary: "Eight small browser games on one site: three against other players, five solo. No sign-up and no install."
line: games
visibility: public
status: live
year: 2026
live: https://games.developerpritam.in
repo: https://github.com/developer-pritam/games
stack: [Cloudflare Workers, Durable Objects, WebSockets, TypeScript, "HTML, CSS and JavaScript with no build step"]
image: /shots/games.png
spec:
  - { label: Games, value: "8: three with other players, five solo" }
  - { label: Quick match, value: "Pairs two players. A bot joins after 10 seconds alone" }
  - { label: Sign-up, value: "None. Open the page and play" }
featured: false
onMap: false
order: 105
---

## What it is

One site for the small games I have made, which used to sit in four separate repos. Three are played against other
people: [Knight Duel](/work/knight-duel), [Tic-Tac-Win](/work/tic-tac-win) and [Tank Arena](/work/tank-game). Five are
solo: Memory Match, Reaction, Gap Flyer, Typing Sprint and Country Clicker. Every game opens straight from its link and
works on a phone.

## How a match works

- **Quick match** puts you in a queue for that game. When a second player arrives, both land in the same room.
- **Alone for 10 seconds?** A bot takes the other seat. It is always named "Bot", so nobody is told they are playing a
  person when they are not.
- **Play a friend** makes a private room and a link to send.
- **A dropped connection** gets 20 seconds to come back to the same seat before the game is forfeited.

## How it is built

One Cloudflare Worker serves the pages and the WebSockets. Each room is a Durable Object that holds one game, checks
every move on the server and sleeps between moves. The tank arena is a second kind of object that runs its simulation
up to 30 times a second while someone is playing. A turn-based game is one rules file (five functions, one of them its
bot) plus a page, so adding one does not touch the room or matchmaking code.
