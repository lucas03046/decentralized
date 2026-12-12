import { readdir, readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

let localDb: Promise<PGlite> | undefined

/** Local-only PGlite backend. Kept separate so serverless bundles never load WASM. */
export async function sqlLocal<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  localDb ??= startLocal().catch((error: unknown) => {
    localDb = undefined
    throw error
  })
  return (await (await localDb).query<T>(text, params)).rows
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
