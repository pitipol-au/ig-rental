// scripts/create-ig-tokens.mjs
//
// Creates the ig_tokens table (see lib/db/schema.ts). Run once:
//
//   node scripts/create-ig-tokens.mjs
//
// Plain SQL with IF NOT EXISTS instead of `npm run db:push`, because
// this Neon database is shared with other shops' deployments. push
// diffs the WHOLE database against this repo's schema and can offer to
// drop what another deployment uses. This only ever adds one table, and
// running it twice is harmless.

import { config } from 'dotenv';
import { neon } from '@neondatabase/serverless';

config({ path: '.env.local', quiet: true });
config({ quiet: true });

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set (looked in .env.local and .env).');
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

await sql`
  create table if not exists ig_tokens (
    shop_id      integer primary key references shops(id) on delete cascade,
    token        text not null,
    env_hash     text not null,
    expires_at   timestamptz not null,
    refreshed_at timestamptz not null default now()
  )
`;

const [{ count }] = await sql`select count(*)::int as count from ig_tokens`;
console.log(`ig_tokens ready (${count} row(s)).`);
