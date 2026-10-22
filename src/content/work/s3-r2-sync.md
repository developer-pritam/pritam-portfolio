---
title: Storage migration mirror
code: L-15
summary: An event-driven mirror that copies every new or changed object from the old object store to the new one, and invalidates the CDN, so a migration could happen without a cutover day.
line: lingopanda
visibility: company
status: shipped
year: 2026
spec:
  - { label: Trigger, value: "Object-store events, so new files arrive within seconds" }
  - { label: Full resync, value: "One endpoint to re-mirror everything" }
  - { label: CDN, value: "Invalidates changed paths automatically" }
featured: false
onMap: false
order: 267
---

## What it does

Keeps two object stores identical while traffic moves from one to the other. Uploads to the old store fire an event;
the mirror copies the object and tells the CDN to drop its cached copy. A resync endpoint handles anything that
happened before the mirror existed.
