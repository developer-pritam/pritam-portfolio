---
title: The app backend
short: "App backend"
code: L-02
summary: The APIs behind AI conversation practice, pronunciation feedback, speech, social audio and subscriptions. Sole author since 2024; rewritten in TypeScript on containers.
line: lingopanda
alsoOn: [ai]
visibility: company
status: live
year: 2024
spec:
  - { label: Authorship, value: "195 of 196 commits on the backend repo, 2024 → 2026" }
  - { label: Surface, value: "AI chat, pronunciation, TTS/STT, feeds, daily tests, audio comments, accounts, billing" }
  - { label: Providers, value: "Several speech and model vendors behind one interface, swappable" }
  - { label: Compatibility, value: "Versioned routes keep old app versions working" }
featured: true
order: 205
---

## What it serves

Every AI feature in the app: conversation practice with named tutors, suggestions and corrections, pronunciation
assessment with the words you got wrong, grammar and vocabulary drills, daily tests with reports, stories and polls.
Also the social layer (audio comments, likes, notifications), accounts and sign-in, subscription webhooks and
analytics events.

## How we do it

- **Structured output over prose.** Moving model calls to function calling removed a whole class of formatting bugs.
- **Fallback providers.** When one speech or model vendor degrades, the request goes to another; the app never knows.
- **The right store for each job.** Document stores for app state, a relational database for social data, caches in
  front of anything hot.
- **Never break the installed base.** Routes are versioned; an old app version keeps working until people update.

## Evolution

Started as a Node service, grew with the app, and was rewritten in TypeScript on a container platform with custom
AI characters, flash cards, newer speech vendors and a subscription module.
