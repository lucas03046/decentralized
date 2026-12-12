import pg from 'pg'

const databaseUrl = process.env.DATABASE_URL?.trim() ?? ''
const published = (process.env.CURSOR_APP_ID?.trim() ?? '') !== ''
const onVercel = (process.env.VERCEL ?? '') !== ''
const cache = globalThis as unknown as {
  dbPool?: pg.Pool
  schemaReady?: Promise<void>
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (databaseUrl !== '') {
    await ensurePgSchema()
    cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 })
    return (await cache.dbPool.query(text, params)).rows as T[]
  }

  const building =
    process.env.npm_lifecycle_event === 'build' || process.env.NEXT_PHASE === 'phase-production-build'
  if ((published || onVercel) && !building) {
    throw new Error(
      onVercel
        ? 'DATABASE_URL is not set: add a Postgres URL in the Vercel project env'
        : 'DATABASE_URL is not set: declare the database in cursor-app.json and publish again',
    )
  }

  // Dynamic import keeps @electric-sql/pglite out of the serverless waitlist bundle.
  const { sqlLocal } = await import('./db-local')
  return sqlLocal<T>(text, params)
}

async function ensurePgSchema() {
  if (cache.schemaReady) {
    await cache.schemaReady
    return
  }

  cache.schemaReady = (async () => {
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
  })().catch((error: unknown) => {
    cache.schemaReady = undefined
    throw error
  })

  await cache.schemaReady
}
