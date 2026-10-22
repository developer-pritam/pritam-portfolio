---
title: AI video variant pipeline
code: L-08
summary: Turns one creator video into many on-screen character variants for marketing, with human review gates at every stage.
line: lingopanda
alsoOn: [ai]
visibility: company
status: live
year: 2026
spec:
  - { label: Stages, value: "Cut detection → first-frame generation → motion-matched video → merge → subtitles → caption" }
  - { label: Orchestration, value: "Queue-driven; long steps run asynchronously and call back" }
  - { label: Review, value: "A person approves the split and the generated frame before anything renders" }
  - { label: Resilience, value: "Stalled jobs resume; any artifact can be regenerated with history kept" }
featured: false
onMap: false
order: 260
---

## The problem

Marketing wanted many versions of a creator's video with different on-screen characters, without reshooting each one.

## The approach

The pipeline splits the video at cuts, generates a new first frame with the chosen character, drives that character
with the original motion and audio, merges it back into the timeline, transcribes and burns in subtitles, and writes
a social caption. Each stage is a job; long steps hand off to a video service and call back when done, so nothing
blocks. Humans review the split and the frame before the expensive steps run, and can regenerate any artifact.

## What it took

A per-job state machine that survives restarts, handling vendors that return success for business errors, and
designing the system so media never streams through the orchestrator itself.

## Team

I built the pipeline; a teammate contributed the face-detection research tools and the subtitle designer.
