---
title: Mobile build runner
code: L-19
summary: The app's iOS and Android builds moved onto a self-hosted Mac mini runner with signing and store uploads, cutting build waits and hosted-runner costs.
line: lingopanda
visibility: company
status: live
year: 2026
spec:
  - { label: Runner, value: "A Mac mini in the office, reachable only through a private network" }
  - { label: Pipeline, value: "Build → sign → TestFlight / Play / tester distribution" }
  - { label: Control, value: "Manual triggers with inputs for channel and version" }
featured: false
onMap: false
order: 271
---

## What it does

CI for the mobile app runs on hardware we own. Builds are signed and pushed to TestFlight, Google Play or a tester
link from one workflow, and anyone on the team can trigger a build with the right inputs.
