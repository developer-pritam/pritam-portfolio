---
title: Lesson report evaluation bench
code: A-04
summary: A workbench that generates synthetic learner conversations, scores them with the AI report prompt, and checks the result against a deterministic grammar scorer.
line: ai
alsoOn: [lingopanda]
visibility: company
status: shipped
year: 2026
spec:
  - { label: Input, value: "Synthetic transcripts at chosen skill levels" }
  - { label: Compared, value: "Model report vs a rule-based linguistic scorer" }
  - { label: Output format, value: "Strict schema, so every report has the same shape" }
featured: false
onMap: false
order: 215
---

## The problem

After a spoken lesson the app gives the learner a report. If the report is wrong, nobody notices until a learner
complains. We needed a way to measure report quality before shipping a prompt change.

## The approach

Generate transcripts that look like real learners at known levels, run the report prompt on them with a strict output
schema, and compare its scores with a deterministic scorer built on part-of-speech analysis. Disagreements point at
either a prompt problem or a scorer blind spot, and both are useful.
