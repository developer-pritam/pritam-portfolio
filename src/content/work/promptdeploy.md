---
title: PromptDeploy
code: P-02
summary: Version, review and deploy LLM prompts like code, with environments, rollback, and SDKs that pick up changes live.
line: products
alsoOn: [ai]
visibility: private
status: live
year: 2026
live: https://prompt-deploy.vercel.app
npm: https://www.npmjs.com/package/promptdeploy
spec:
  - { label: SDKs, value: "JavaScript/TypeScript (npm) and Python" }
  - { label: npm downloads, value: "770+" }
  - { label: Environments, value: "dev · staging · prod, pinned per version" }
  - { label: Roles, value: "owner · editor · viewer, with an audit log" }
video: prompt-deploy
featured: true
order: 20
---

## What it does

Every prompt is an immutable version with a diff against the last one. You pin a version to dev, staging or prod and
roll back with one click. The SDK fetches the pinned version at runtime, so changing a prompt never means redeploying
the app. Variables use a Mustache-style syntax with defaults, conditionals and loops, and the editor previews them
live.

## Why I built it

I kept redeploying a whole backend to change one word in a prompt, and nobody could tell which prompt version produced
which answer. PromptDeploy makes prompts a first-class artifact with history, environments and an audit trail.
