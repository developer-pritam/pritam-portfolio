---
title: Pingohub IAM
short: "Pingohub IAM"
code: L-07
summary: Single sign-on and access management for every internal tool. One login, per-tool signed tokens, team-based access, one-click off-boarding.
line: lingopanda
visibility: company
status: live
year: 2026
repo: https://github.com/developer-pritam/global-iam
npm: https://www.npmjs.com/package/pingohub-sdk
spec:
  - { label: Tools protected, value: "8+ internal apps" }
  - { label: Versions, value: "Built three times: 2025, early 2026, mid 2026" }
  - { label: Tokens, value: "Short-lived, signed per tool with that tool's own secret" }
  - { label: Integration, value: "A few lines with the SDK; a reusable skill for new tools" }
video: pingohub
featured: true
order: 250
---

## The problem

Each internal tool had its own login, or none. Access reviews and off-boarding did not scale as the number of tools
grew.

## The approach

A tool redirects to Pingohub; Pingohub checks the person's direct and team access and sends them back with a token
signed with that tool's own secret. The tool verifies it locally and stores it in a cookie. Because every tool has its
own key, a leak in one tool cannot be used against another. Access is default-deny and is the union of personal and
team grants. Secrets rotate per tool. Sign-in is email and password or Google.

## Why three versions

The first was a portal with ops tools bolted on. The second added proper roles and audit logs. The third moved to the
edge as a standalone identity provider, which is when it became something other services could adopt in minutes. The
integration pattern is now a reusable skill, so new tools get login on day one.
