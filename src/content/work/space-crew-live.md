---
title: Space Crew Live
short: "Space Crew"
code: G-04
summary: "A 10-hour interactive YouTube livestream where chat flies a spaceship: colours paint the nebula, votes steer, quizzes score."
line: games
alsoOn: [lab]
visibility: private
status: live
year: 2026
spec:
  - { label: Episode, value: "10 hours, one journey, archived as a normal video" }
  - { label: Inputs, value: "Live chat only" }
  - { label: Overlays, value: "16:9 and 9:16 at the same time" }
featured: false
order: 110
---

## What it does

Viewers type a colour and the nebula shifts toward it. Waypoint votes bank the ship toward the leader. Quiz rounds
score speed and streaks on a live leaderboard. When nobody is typing, an autopilot keeps space moving. It runs
unattended on a Mac mini.

## Why

I wanted to know what a stream looks like when the audience is the controller, and whether a game can be built on
nothing but a chat feed. Yes, with care around rate limits, late-arriving messages and moderation.
