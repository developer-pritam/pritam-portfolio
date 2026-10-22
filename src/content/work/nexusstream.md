---
title: NexusStream
code: T-05
summary: A video platform where huge uploads resume if they break, and every video comes out as adaptive streams for any connection.
line: tools
visibility: private
status: wip
year: 2026
spec:
  - { label: Uploads, value: "Resumable, up to 30 GB per file" }
  - { label: Output, value: "Adaptive streaming ladder from 360p to 1080p" }
  - { label: Status, value: "Code complete; the demo deployment is down" }
featured: false
onMap: false
order: 108
---

## What it does

Drop a video of any size; the upload resumes after a dropped connection instead of starting over. Once it lands, the
platform transcodes it into a ladder of qualities and serves whichever one the viewer's connection can handle.

## Status

Built as an experiment in handling very large media at the edge. The demo site needs redeploying before it can be
shown, so it is listed as unfinished.
