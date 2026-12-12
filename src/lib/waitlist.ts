export type WaitlistSource = 'hero' | 'bottom' | 'product'

export type WaitlistPayload = {
  email: string
  item?: string
  size?: string
  source: WaitlistSource
  submittedAt: string
}

const STORAGE_KEY = 'dz-waitlist-v1'
const listeners = new Set<() => void>()

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function readEntries(): WaitlistPayload[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return []
    return data.filter(isPayload)
  } catch {
    return []
  }
}

export function subscribeWaitlist(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function matchingEntry(item?: string, size?: string) {
  const wantedSize = size ?? ''
  const matches = readEntries().filter(
    (entry) => entry.item === item && (entry.size ?? '') === wantedSize,
  )
  return matches.at(-1)
}

export function passCode(email: string, submittedAt: string) {
  let hash = 0x811c9dc5
  const value = `${email.toLowerCase()}|${submittedAt}|DROP_001`
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return `0x${(hash >>> 0).toString(16).padStart(8, '0').toUpperCase()}`
}

export function latestEmail() {
  const entries = readEntries()
  return entries.length ? entries[entries.length - 1].email : ''
}

export async function submitWaitlist(input: {
  email: string
  item?: string
  size?: string
  source: WaitlistSource
}): Promise<{ ok: true; mode: 'remote' | 'local' } | { ok: false; error: string }> {
  const email = input.email.trim()
  if (!isValidEmail(email)) return { ok: false, error: 'Enter a valid email.' }

  const payload: WaitlistPayload = {
    email,
    source: input.source,
    submittedAt: new Date().toISOString(),
  }
  if (input.item) payload.item = input.item
  if (input.size) payload.size = input.size

  try {
    const response = await fetch('/api/waitlist', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    })
    if (!response.ok) {
      const raw = await response.text().catch(() => '')
      let parsed: { error?: string | { message?: string; code?: string } } | null = null
      try {
        parsed = raw ? (JSON.parse(raw) as { error?: string | { message?: string; code?: string } }) : null
      } catch {
        parsed = null
      }
      const fromJson = readErrorMessage(parsed?.error)
      if (fromJson) return { ok: false, error: fromJson }
      if (/function_invocation_failed|server error has occurred/i.test(raw)) {
        return { ok: false, error: 'Signup service is restarting. Try again in a minute.' }
      }
      return {
        ok: false,
        error: 'The list didn’t take that. Try again in a moment.',
      }
    }
    persist(payload)
    return { ok: true, mode: 'remote' }
  } catch {
    return { ok: false, error: 'Couldn’t reach the list. Check the connection and try again.' }
  }
}

export function clearEntries() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
  emit()
}

export function removeMatches(item?: string, size?: string) {
  const wantedSize = size ?? ''
  const next = readEntries().filter(
    (entry) => !(entry.item === item && (entry.size ?? '') === wantedSize),
  )
  writeEntries(next)
  emit()
}

function persist(payload: WaitlistPayload) {
  const next = readEntries().filter((entry) => !sameSlot(entry, payload))
  next.push(payload)
  writeEntries(next)
  emit()
}

function sameSlot(a: WaitlistPayload, b: WaitlistPayload) {
  if (a.source === 'product' || b.source === 'product') {
    return a.item === b.item && (a.size ?? '') === (b.size ?? '') && a.email === b.email
  }
  return a.email === b.email
}

function writeEntries(entries: WaitlistPayload[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    /* ignore quota / private mode */
  }
}

function emit() {
  listeners.forEach((listener) => listener())
}

function isPayload(value: unknown): value is WaitlistPayload {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  return (
    typeof entry.email === 'string' &&
    typeof entry.source === 'string' &&
    typeof entry.submittedAt === 'string'
  )
}

function readErrorMessage(error: unknown) {
  if (typeof error === 'string' && error.trim()) return error
  if (error && typeof error === 'object') {
    const message = (error as { message?: unknown }).message
    if (typeof message === 'string' && message.trim()) return message
  }
  return ''
}
