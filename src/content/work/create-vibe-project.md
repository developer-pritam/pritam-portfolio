---
title: create-vibe-project
short: "create-vibe"
code: T-02
summary: Answer 13 questions in the terminal and get a wired full-stack monorepo with dev, deploy and CI already set up.
line: tools
visibility: public
status: shipped
year: 2026
live: https://vibestack.developerpritam.in
repo: https://github.com/developer-pritam/create-vibe-project
npm: https://www.npmjs.com/package/create-vibe-project
stack: [TypeScript, "@clack/prompts", Mustache templates, GitHub Actions]
spec:
  - { label: Run, value: "npx create-vibe-project" }
  - { label: npm downloads, value: "500+" }
  - { label: Frontend options, value: "React + Vite · Next.js · static" }
  - { label: Backend options, value: "Hono · FastAPI · Go" }
video: create-vibe-project
featured: false
order: 90
---

## What it does

The CLI asks what you want (frontend, backend, database, auth, storage, jobs, realtime, AI, email, payments) and
generates `apps/web` and `apps/api` with the glue code written: environment file, CI workflow, one command to run
locally and one to deploy.

## Why

Every side project started with the same two hours of setup. Now they start at the interesting part.
