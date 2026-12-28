# Pool Board

Job schedule board for a pool contractor. First user: the owner, on an Android phone.
Also a portfolio piece, so quality and evidence matter more than features.

## Stack
Next.js (App Router) + TypeScript, Supabase (Postgres, Auth), installable PWA,
Vitest (logic), Playwright (flows), GitHub Actions, Vercel.

## Version 1 scope
- Sign in; owner and helper share the same data
- Jobs: customer, address, pool type, status
- Steps per job: order, done, inspection required (yes/no)
- Today screen: active steps needing a check-in; daily check-in with a note
- Permit approval date, with dig start date added at that point or later
- Warning when an inspection step is coming up

## Not in version 1
Permit auto-detection, address autocomplete, push notifications, AI features, native apps.

## Quality bar
- Row Level Security on every table, with a test proving an outsider reads nothing
- Input validated on the server; loading, empty and error states on each screen
- Schema changes only through migrations
- Tests and type check pass in CI before merge
- No real customer data or secrets in the repo; seed with fake jobs
- README (screenshots, setup, decisions), docs/TEST_PLAN.md, bugs logged as GitHub issues

## Milestones (one branch and pull request each)
1. Skeleton: app, CI, deploy
2. Schema, auth, Row Level Security
3. Jobs and steps
4. Today screen and check-ins
5. Playwright tests, test plan, bug pass
6. PWA install, README, demo account

## How to work
- Plan first and wait for approval before writing code (Superpowers).
- Keep code minimal (Ponytail). Run Code Review on each pull request.
- Stephen writes the core logic (Today selection, inspection warning, RLS policies);
  explain and review it rather than writing it for him.
- End each task with a summary: what changed, how to verify, what is next.
