---
title: AI tutor, spoken
short: "AI tutor"
code: L-03
summary: The real-time service behind spoken conversation with Lingopanda's AI tutor. Speech in, model, speech out, fast enough to feel like talking.
line: lingopanda
alsoOn: [ai]
visibility: company
status: live
year: 2026
spec:
  - { label: Goal, value: "Low time-to-first-audio, not just low total latency" }
  - { label: Input, value: "Text or audio over one connection" }
  - { label: Voices, value: "Can switch voice or language mid-reply" }
video: ai-tutor-voice
featured: true
order: 210
---

## The problem

A chain of request-and-wait calls (transcribe, think, speak) feels like leaving voicemails. People stop talking.

## The approach

One persistent connection carries the whole turn. Speech is transcribed as it arrives, the model's reply streams
sentence by sentence, and each sentence is voiced the moment it completes, so the learner hears the first words while
the rest is still being written. Quoted text inside a reply can be spoken in a different voice or language, which is
how a tutor can say an English sentence and then its Spanish version. Conversation history lives on the server so the
app never re-sends it. The tutor's personality can change mid-session, and an assessment mode scores the conversation
afterwards.

## What it took

A typed wire protocol, an incremental parser for streaming replies, provider throttling detection, and versioned
routes so a new version can roll out without dropping active sessions.
