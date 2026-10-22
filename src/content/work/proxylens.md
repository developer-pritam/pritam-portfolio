---
title: ProxyLens
code: P-01
summary: A public URL for your localhost in one command, plus a hosted proxy and a live inspector for every request that passes through.
line: products
alsoOn: [tools]
visibility: private
status: live
year: 2025
live: https://proxylens.dev
npm: https://www.npmjs.com/package/node-proxylens
spec:
  - { label: npm downloads, value: "2.5k+ (node-proxylens, 17 releases)" }
  - { label: First release, value: "Dec 2025" }
  - { label: Setup, value: "npm i -g node-proxylens · proxylens 3000" }
  - { label: Plans, value: "Free · Pro · Team · Enterprise" }
video: proxylens
featured: true
order: 10
---

## What it does

Run `proxylens 3000` and your local server gets a public HTTPS address, no signup. Log in and the address becomes
permanent, or bring your own domain. A hosted proxy mode needs no CLI at all: point a service at ProxyLens and it
forwards to your backend. Everything that passes through shows up in a live inspector with the full request and
response timeline, WebSocket transcripts, replay, and an OpenAPI spec generated from real traffic.

## Where it came from

It started in December 2024 as a local HTTP inspector I built for myself, grew a tunnel server a year later, and was
rebuilt in 2026 as a hosted product with teams and usage-based billing.

## Who it is for

Developers testing webhooks (Stripe, Razorpay, GitHub) against localhost, teams sharing a dev server, and anyone who
wants to see exactly what an API client sent.
