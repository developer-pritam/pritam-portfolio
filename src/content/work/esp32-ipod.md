---
title: ESP32 iPod
code: X-01
summary: A Node server decodes a song and streams it over Wi-Fi to an ESP32, which plays it on Bluetooth headphones.
line: lab
visibility: public
status: wip
year: 2026
repo: https://github.com/developer-pritam/esp32-ipod
stack: [ESP32, ESP-IDF, Bluetooth A2DP, Node.js, FFmpeg]
spec:
  - { label: Transport, value: "Custom binary TCP protocol: audio, metadata, play/pause, volume, ping" }
  - { label: Audio path, value: "FFmpeg → PCM → Wi-Fi → ESP32 → A2DP → headphones" }
  - { label: Also on the bench, value: "nRF24L01 radio experiments" }
featured: false
order: 140
---

## What it does

The laptop does the heavy lifting (decoding with FFmpeg) and ships raw audio frames over a small versioned packet
protocol. The ESP32 buffers them and acts as a Bluetooth audio source, so any headphones pair to it like they would to
a phone. Control packets handle play, pause and volume.

## Why

Partly nostalgia, partly to find out how much audio an ESP32 can push over Bluetooth while also receiving it over
Wi-Fi. Enough, with a careful buffer.
