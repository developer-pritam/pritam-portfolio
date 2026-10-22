---
title: Support console
code: L-10
summary: A safe-by-construction console for fixing learner accounts in production. No delete path, every change previewed and reasoned, all of it audited.
line: lingopanda
visibility: company
status: live
year: 2026
spec:
  - { label: Delete path, value: "None exists in the code" }
  - { label: Writes, value: "Preview → reason → role check → apply, with a concurrency check" }
  - { label: Scope, value: "Look up users, repair streaks, browse all app content" }
featured: false
onMap: false
order: 262
---

## The problem

Support needed to fix things like a broken streak without an engineer, and engineers needed to sleep knowing nobody
could break a learner's account by accident.

## The approach

The console talks to production through a minimal client that can only read and do field-level updates; there is no
delete method to misuse. Every write shows a preview, requires a reason, checks the person's role, verifies the
record hasn't changed since the preview, and writes an audit entry. This safety model later became the foundation of
the operations agent.
