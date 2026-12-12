import { useEffect, useState, type FormEvent } from 'react'
import {
  clearEntries,
  isValidEmail,
  latestEmail,
  matchingEntry,
  readEntries,
  removeMatches,
  submitWaitlist,
  subscribeWaitlist,
  type WaitlistSource,
} from '../lib/waitlist'
import { btnEmber } from '../lib/styles'

type Appearance = 'hero' | 'bottom' | 'product' | 'bar'

type Props = {
  source: WaitlistSource
  appearance: Appearance
  inputId: string
  submitLabel: string
  testId: string
  item?: string
  size?: string
}

export function WaitlistForm({
  source,
  appearance,
  inputId,
  submitLabel,
  testId,
  item,
  size,
}: Props) {
  const [version, setVersion] = useState(0)
  const [email, setEmail] = useState(latestEmail)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    return subscribeWaitlist(() => setVersion((value) => value + 1))
  }, [])

  const saved =
    appearance === 'product' ? matchingEntry(item, size) : readEntries().at(-1)
  void version

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (loading) return
    if (!isValidEmail(email)) {
      setError('Enter a valid email.')
      return
    }
    setLoading(true)
    setError('')
    const result = await submitWaitlist({
      email,
      source,
      item: appearance === 'product' ? item : undefined,
      size: appearance === 'product' ? size : undefined,
    })
    setLoading(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setEmail(email.trim())
  }

  if (saved && appearance === 'bar') {
    return (
      <div data-testid={`${testId}-success`} className="flex flex-wrap items-center gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em]">You’re on the list</p>
      </div>
    )
  }

  if (saved && appearance !== 'product') {
    return (
      <div data-testid={`${testId}-success`}>
        <p className="font-display text-5xl leading-[0.85] tracking-wide">You’re on the list</p>
        <button
          type="button"
          onClick={() => {
            clearEntries()
            setEmail('')
            setError('')
          }}
          className="mt-6 font-cond text-sm font-semibold uppercase tracking-[0.16em] underline underline-offset-4"
        >
          Use a different email
        </button>
      </div>
    )
  }

  if (saved && appearance === 'product') {
    return (
      <div className="mt-6" data-testid={`${testId}-success`}>
        <p className="font-display text-4xl leading-none tracking-wide">You’re on the list</p>
        <button
          type="button"
          onClick={() => removeMatches(item, size)}
          className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] underline underline-offset-4"
        >
          Use a different email
        </button>
      </div>
    )
  }

  const inputClass =
    'min-w-0 flex-1 bg-bone px-4 py-3.5 text-ink outline-none placeholder:text-ink/40'

  const buttonClass =
    appearance === 'product' ? `${btnEmber} w-full` : `${btnEmber} shrink-0`

  const pending = appearance === 'product' ? 'Sending…' : 'Joining…'

  return (
    <form onSubmit={onSubmit} noValidate data-testid={testId} className={appearance === 'product' ? 'mt-6' : ''}>
      <div
        className={
          appearance === 'product'
            ? 'flex flex-col gap-2'
            : appearance === 'bar'
              ? 'flex w-full flex-col gap-px bg-bone/15 sm:w-auto sm:flex-row'
              : 'flex max-w-xl flex-col gap-px bg-ink sm:flex-row'
        }
      >
        <label className="sr-only" htmlFor={inputId}>
          Email address
        </label>
        <input
          id={inputId}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Email address"
          value={email}
          disabled={loading}
          onChange={(event) => {
            setEmail(event.target.value)
            if (error) setError('')
          }}
          aria-invalid={error ? true : undefined}
          className={appearance === 'product' ? `${inputClass} w-full border border-ink/25` : inputClass}
        />
        <button type="submit" className={buttonClass} disabled={loading}>
          {loading ? pending : submitLabel}
        </button>
      </div>
      {error && (
        <p
          role="alert"
          className={`mt-3 font-mono text-[11px] uppercase tracking-[0.12em] ${
            appearance === 'product' ? 'text-crimson' : 'text-bone/80'
          }`}
        >
          {typeof error === 'string' ? error : 'Something went wrong. Try again.'}
        </p>
      )}
    </form>
  )
}
