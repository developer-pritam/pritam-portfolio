---
title: Nexus API hub
short: "Nexus"
code: L-06
summary: One hub in front of every AI vendor. Services ask for a use case, not a provider; Nexus picks, fails over, rotates keys and tracks cost per feature.
line: lingopanda
alsoOn: [ai]
visibility: company
status: live
year: 2026
spec:
  - { label: Failover, value: "Retries on the next provider if nothing has reached the client yet" }
  - { label: Keys, value: "Rotates across multiple keys per provider; stored encrypted" }
  - { label: Observability, value: "Latency and cost per user and per feature" }
  - { label: Compatibility, value: "OpenAI-style endpoint, so existing SDKs only change a base URL" }
  - { label: Tests, value: "88 unit tests against a mock upstream that can fail, stall or return garbage" }
video: ai-gateway
featured: true
order: 240
---

## The problem

The app depends on several AI vendors. Outages, rate limits and quota exhaustion reached learners directly, and
nobody could say what a single feature cost.

## The approach

Callers name a use case ("tutor reply", "pronunciation feedback") and Nexus maps it to a provider and model. If a
provider fails before the first token has been streamed to the client, the request is retried elsewhere; after that
point the error is reported in-stream rather than silently swapped. Health is computed continuously and, if the
health data is stale, routing falls back to plain weights so a broken health check never means a failed request.
Keys rotate on rate limits without counting against provider health. Everything is recorded per user and per feature.

## The admin side

A dashboard for routing rules, keys and spend that talks only to the hub's own API, so there is exactly one audit
path. Config is read from memory first and refreshed in the background, so it never blocks a request.
