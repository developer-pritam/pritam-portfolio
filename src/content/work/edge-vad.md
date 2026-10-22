---
title: Voice activity detection at the edge
short: "Edge VAD"
code: A-01
summary: A speech-detection model running inside the edge runtime itself, per connection, so speech start and end are decided in under a millisecond per frame.
line: ai
alsoOn: [lab]
visibility: company
status: beta
year: 2026
spec:
  - { label: Per frame, value: "~0.5 ms of compute" }
  - { label: Cold start, value: "~0.6 s" }
  - { label: Hardware, value: "None. No GPU, no separate inference server." }
  - { label: Modes, value: "Live stream over a socket, or batch detection on a file" }
featured: false
order: 212
---

## The problem

Spoken-practice features need to know the moment a learner stops talking. Sending audio to a separate inference
service adds a round trip before the tutor can even start thinking.

## The approach

The detection model is small enough to run inside the same edge runtime that handles the connection. Each session
keeps its own model state, so the stream is scored frame by frame as it arrives and the app receives "speech started"
and "speech ended" events with almost no delay. A batch endpoint scores whole recordings the same way.

## What it took

Getting a model runtime to work in an environment that forbids loading code at runtime, and documenting the model's
input quirks so the next person does not lose a day to them.
