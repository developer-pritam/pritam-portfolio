---
title: Pronunciation scoring
short: "Pronunciation"
code: A-02
summary: Phoneme-level pronunciation scores from a recording and the sentence the learner was trying to say. Per sound, per word, overall.
line: ai
alsoOn: [lingopanda]
visibility: company
status: beta
year: 2026
spec:
  - { label: Granularity, value: "Each phoneme, each word, the whole sentence (0–100)" }
  - { label: Method, value: "Goodness-of-pronunciation over a forced alignment" }
  - { label: Deployment, value: "A containerised API with tests and a CLI" }
featured: false
order: 213
---

## The problem

"Say it again" is not feedback. A learner needs to know which sound in which word went wrong.

## The approach

The expected sentence is turned into its phoneme sequence; the recording is aligned against it so every expected
sound has a time span; each span is scored by how confidently a speech model recognises that sound there. Low scores
point at the exact sound to work on, and the same numbers roll up into word and sentence scores for the app.

## Status

Working service with a test suite and a fine-tuning playbook. Used for research into replacing third-party scoring.
