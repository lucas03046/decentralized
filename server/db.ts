import { readdir, readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import pg from 'pg'

const databaseUrl = process.env.DATABASE_URL?.trim() ?? ''
const published = (process.env.CURSOR_APP_ID?.trim() ?? '') !== ''
const cache = globalThis as unknown as {
  dbPool?: pg.Pool
  dbLocal?: Promise<PGlite>
  schemaReady?: Promise<void>
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  await ensureSchema()

  if (databaseUrl !== '') {
    cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 })
    return (await cache.dbPool.query(text, params)).rows as T[]
  }

  const building =
    process.env.npm_lifecycle_event === 'build' || process.env.NEXT_PHASE === 'phase-production-build'
  const onVercel = (process.env.VERCEL ?? '') !== ''
  if ((published || onVercel) && !building) {
    throw new Error(
      onVercel
        ? 'DATABASE_URL is not set: add a Postgres URL in the Vercel project env'
        : 'DATABASE_URL is not set: declare the database in cursor-app.json and publish again',
    )
  }

  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined
    throw error
  })
  return (await (await cache.dbLocal).query<T>(text, params)).rows
}

async function ensureSchema() {
  if (cache.schemaReady) {
    await cache.schemaReady
    return
  }

  cache.schemaReady = (async () => {
    if (databaseUrl !== '') {
      cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 })
      const client = await cache.dbPool.connect()
      try {
        await client.query(
          `create table if not exists waitlist_entries (
            id bigserial primary key,
            email text not null,
            source text not null,
            item text,
            size text,
            submitted_at timestamptz not null default now()
          )`,
        )
        await client.query(
          `create index if not exists waitlist_entries_email_idx on waitlist_entries (email)`,
        )
        await client.query(
          `create index if not exists waitlist_entries_submitted_at_idx on waitlist_entries (submitted_at desc)`,
        )
      } finally {
        client.release()
      }
      return
    }

    // Local PGlite path applies migrations in startLocal().
  })().catch((error: unknown) => {
    cache.schemaReady = undefined
    throw error
  })

  await cache.schemaReady
}

async function startLocal(): Promise<PGlite> {
  const db = new PGlite(process.env.NODE_ENV === 'production' ? undefined : '.pglite')
  try {
    await db.exec('create table if not exists schema_migrations (name text primary key)')
    const done = new Set(
      (await db.query<{ name: string }>('select name from schema_migrations')).rows.map(
        (row) => row.name,
      ),
    )
    const files = (await readdir('migrations').catch(() => []))
      .filter((file) => file.endsWith('.sql'))
      .sort()
    for (const file of files.filter((name) => !done.has(name))) {
      const migration = await readFile(`migrations/${file}`, 'utf8')
      await db.transaction(async (tx) => {
        await tx.exec(migration)
        await tx.query('insert into schema_migrations (name) values ($1)', [file])
      })
    }
    return db
  } catch (error) {
    await db.close().catch(() => undefined)
    throw error
  }
}
