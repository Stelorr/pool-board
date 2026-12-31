# Pool Board

Job schedule board for a pool contractor. Next.js (App Router) + TypeScript.

## Setup

Requires Node 22, Docker and the [Supabase CLI](https://supabase.com/docs/guides/cli).

```sh
npm install
supabase start     # local Postgres + Auth; applies supabase/migrations
cp .env.example .env.local   # then fill in the publishable key from `supabase status`
npm run dev        # http://localhost:3000
```

`supabase start` loads three fake jobs from `supabase/seed.sql` (local only; `db push` never runs it).
To sign in locally, open Studio at http://127.0.0.1:54323, add a user under Authentication (auto confirm),
then run in its SQL editor: `insert into members (user_id) select id from auth.users where email = 'you@example.test';`

Public signups are off. Create users with the Supabase dashboard (hosted) or the local
Studio/API, then add their ids to the `members` table; only members can read or write data.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

`npm test` needs the local stack running (`supabase start`): the Row Level Security
tests sign in as a member and as an outsider and check what each can read and write.

CI runs all four on every pull request.
