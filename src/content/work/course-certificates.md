---
title: Course certificates
code: L-12
summary: Completion and milestone certificates generated as PNG and PDF, with branded share pages, cached forever at the edge.
line: lingopanda
visibility: company
status: live
year: 2026
spec:
  - { label: Formats, value: "PNG for sharing, PDF for printing" }
  - { label: Idempotent, value: "Same learner + same course = same certificate, always" }
  - { label: Delivery, value: "Immutable edge caching; a share page per certificate" }
featured: false
onMap: false
order: 264
---

## What it does

When a learner finishes a course or hits a milestone, a certificate is rendered from a template, stored, and served
through a share page that looks right when posted on LinkedIn or WhatsApp.

## How

Certificates are keyed by a content hash, so repeat requests return the same file instead of rendering again, and
the file can be cached indefinitely at the edge.
