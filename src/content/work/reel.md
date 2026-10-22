---
title: /reel
code: T-01
summary: "A Claude Code plugin that turns a topic into a researched, narrated, captioned 9:16 video built from real archive footage. It powers a daily YouTube channel."
line: tools
alsoOn: [ai]
visibility: public
status: live
year: 2026
live: https://www.youtube.com/@impritam45
repo: https://github.com/developer-pritam/video-plugin
stack: [Claude Code plugin, HyperFrames, FFmpeg, ElevenLabs / Kokoro TTS, Wikimedia · NASA · Smithsonian · Pexels APIs]
spec:
  - { label: Output, value: "Pritam Explains: 16.6K subscribers, 92 daily shorts" }
  - { label: Deliverables, value: "1080×1920 MP4, cover, thumbnails, caption, sources.md" }
  - { label: Stages, value: "research → script → voice → visuals → compose → deliver" }
  - { label: Cost, value: "Every paid service has a free fallback" }
video: reel
featured: true
order: 80
---

## What it does

`/reel what would happen if the Moon disappeared` produces a finished short: a sourced fact sheet, a script in a
chosen tone, narration with word-level timings, real visuals pulled from licensed archives with credits generated
automatically, word-synced captions, music ducked under the voice, and a sources file for the description.

## Proof

It runs my channel, [Pritam Explains](https://www.youtube.com/@impritam45): one 60-second science answer a day.
A companion dashboard stores every reel and syncs its YouTube stats so I can see which topics work.

## Credits

Built on HyperFrames. The pipeline design is adapted from latent-spaces/brag (MIT).
