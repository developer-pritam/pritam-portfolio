---
title: Peer speaking calls
short: "Peer calls"
code: L-04
summary: Live voice calls between learners, with instant matching, conversation topics and safety controls. Launched in three weeks in 2023.
line: lingopanda
visibility: company
status: live
year: 2023
spec:
  - { label: Launch, value: "First commit to production in ~3 weeks" }
  - { label: Matching, value: "Never the same partner twice in a row; short waits" }
  - { label: Safety, value: "Report and block, partner-left and connection events" }
video: peer-calls
featured: false
order: 220
---

## The problem

The fastest way to learn to speak is to speak with a person. That needs matching in seconds, a call that just works,
and a way out when it doesn't.

## The approach

A matchmaking lobby pairs learners, generates a conversation topic, and opens an audio room. The server watches for
the awkward cases (a partner leaves, a network drops, someone matched while leaving) and tells the app what happened
so it can react instead of hanging. Reporting and blocking are built into the flow, and a live dashboard shows what is
happening across all calls.

## Later

In 2026 the stateful call server was moved from virtual machines to containers at the edge without a rewrite, which
simplified scaling and deployment.
