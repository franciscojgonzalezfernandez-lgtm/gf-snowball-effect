/**
 * Minimal migration runner for the Supabase database behind blog comments.
 *
 *   npm run db -- migrate   # apply supabase/migrations/*.sql not yet applied
 *   npm run db -- test      # run supabase/tests/*.sql (each rolls back)
 *
 * Needs POSTGRES_URL_NON_POOLING (from `vercel env pull`). Applied files are recorded in public._migrations.
 */
import { readdir, readFile } from 'node:fs/promises';
import pg from 'pg';

const url = process.env.POSTGRES_URL_NON_POOLING;
if (!url) {
  console.error('Set POSTGRES_URL_NON_POOLING (vercel env pull).');
  process.exit(1);
}

const cmd = process.argv[2];
const client = new pg.Client({
  connectionString: url.replace(/[?&]sslmode=[^&]*/, ''),
  ssl: { rejectUnauthorized: false },
});
await client.connect();

try {
  if (cmd === 'migrate') {
    await client.query('create table if not exists public._migrations (name text primary key, applied_at timestamptz not null default now())');
    await client.query('alter table public._migrations enable row level security');
    await client.query('revoke all on public._migrations from anon, authenticated');
    const done = new Set((await client.query('select name from public._migrations')).rows.map((r) => r.name));
    const files = (await readdir('supabase/migrations')).filter((f) => f.endsWith('.sql')).sort();
    for (const f of files) {
      if (done.has(f)) continue;
      const sql = await readFile(`supabase/migrations/${f}`, 'utf8');
      await client.query('begin');
      try {
        await client.query(sql);
        await client.query('insert into public._migrations (name) values ($1)', [f]);
        await client.query('commit');
        console.log(`applied ${f}`);
      } catch (e) {
        await client.query('rollback');
        throw e;
      }
    }
    console.log('migrations up to date');
  } else if (cmd === 'test') {
    const files = (await readdir('supabase/tests')).filter((f) => f.endsWith('.sql')).sort();
    for (const f of files) {
      const res = await client.query(await readFile(`supabase/tests/${f}`, 'utf8'));
      const rows = (Array.isArray(res) ? res : [res]).flatMap((r) => r.rows ?? []);
      console.log(`${f}: ${rows.at(-1)?.result ?? 'ok'}`);
    }
  } else {
    console.error('Usage: node scripts/db.mjs migrate|test');
    process.exitCode = 1;
  }
} finally {
  await client.end();
}
