---
title: Operations agent
short: "Ops agent"
code: L-05
summary: A chat interface where the team asks questions of production data in plain language. Reads are role-gated; every write needs a human to approve it.
line: lingopanda
alsoOn: [ai]
visibility: company
status: live
year: 2026
spec:
  - { label: Access, value: "Each role sees only its own tools; checked again at execution" }
  - { label: Writes, value: "Proposed by the model, approved by a person, logged" }
  - { label: Reach, value: "Users, content, analytics, app rankings, cloud spend" }
  - { label: Also, value: "Exposed to Claude Code as an MCP server" }
video: ops-agent
featured: true
order: 230
---

## The problem

Every question about a user, a lesson, a metric or a store ranking went through an engineer. We had a dozen
single-purpose dashboards and still a queue of questions.

## The approach

One chat interface backed by a model that can call tools over production systems. The rules are what make it safe:

- Tools outside your role are never shown to the model, and permissions are checked again when a tool runs.
- Nothing can delete. Writes are two-phase: the model proposes a change with a before-and-after snapshot, a person
  reviews that snapshot (not the model's description of it) and clicks approve, and the write re-checks that the
  record hasn't changed in the meantime.
- Content edits go to a staging copy first and are published to production as one reviewed change set.
- Every call is audited, rate-limited and time-boxed.

## What moved the needle

An editable glossary of analytics events, injected into the model's context, fixed more wrong answers than any
prompt tuning. The agent is also available from Claude Code, so an engineer can ask the same questions from the
terminal.
