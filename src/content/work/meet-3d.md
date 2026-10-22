---
title: 3D avatar camera for Meet
code: X-02
summary: Your webcam drives a 3D character that joins Google Meet as your camera. Head, nods and arm movement are tracked live.
line: lab
alsoOn: [ai]
visibility: private
status: wip
year: 2026
spec:
  - { label: Tracking, value: "Head pose, nods and arm landmarks from the webcam" }
  - { label: Output, value: "A virtual camera any meeting app can select" }
  - { label: Latency, value: "Low enough to nod in conversation" }
featured: false
onMap: false
order: 141
---

## What it does

A browser page tracks your face and arms from the webcam and retargets the motion onto a rigged 3D character. That
scene is captured as a virtual camera, so Meet, Zoom or anything else sees the character instead of you, moving as
you move, with a little idle sway when you sit still.

## Status

Works on my machine. The character needs swapping for a public-friendly one before a demo goes online.
