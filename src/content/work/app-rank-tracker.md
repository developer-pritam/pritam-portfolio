---
title: App rank tracker
code: L-09
summary: Records the app's store ranking in 112 countries every three hours and feeds it to the operations agent.
line: lingopanda
visibility: company
status: live
year: 2026
spec:
  - { label: Coverage, value: "112 countries, iOS and Android, free and grossing charts" }
  - { label: Cadence, value: "Every 3 hours, by cron" }
  - { label: Storage, value: "Bulk inserts in chunks; years of history in a small database" }
featured: false
onMap: false
order: 261
---

## What it does

Every three hours it collects the app's category position across both stores and 112 countries, plus store-listing
metadata, and stores the snapshot. The operations agent reads this database, so anyone can ask "where did we rank in
Brazil last week?" in plain English.

## Notable

The data source rate-limits aggressively. The tracker falls back to a hand-rolled proxy tunnel built directly on raw
TCP sockets at the edge, which was the most fun fifty lines of the year.
