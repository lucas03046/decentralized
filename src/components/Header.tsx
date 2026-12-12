import type { MouseEvent } from 'react'
import { openWaitlist } from '../lib/scroll'

type Props = {
  onHome: () => void
  /** Fade only the chrome/logo; the waitlist CTA stays solid signal when shown. */
  chrome?: number
}

export function Header({ onHome, chrome = 1 }: Props) {
  function goHome(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    onHome()
  }

  const interactive = chrome > 0.9

  return (
    <header className="relative text-bone">
      <div
        className="pointer-events-none absolute inset-0 border-b border-bone/10 bg-ink/55 backdrop-blur-md"
        style={{ opacity: chrome }}
        aria-hidden
      />
      <div className="relative flex items-center justify-between gap-3 px-4 py-3 md:px-8">
        <a
          href="#top"
          className="shrink-0"
          style={{
            opacity: 0.9 * chrome,
            pointerEvents: interactive ? 'auto' : 'none',
          }}
          aria-label="DECENTRALIZED home"
          onClick={goHome}
        >
          <img
            src="/logo-hero.webp"
            alt=""
            width={297}
            height={76}
            className="block h-5 w-auto sm:h-6 md:h-7"
          />
        </a>
        <button
          type="button"
          data-testid="join-waitlist"
          onClick={() => openWaitlist()}
          className="shrink-0 bg-signal px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:bg-bone sm:px-4 sm:tracking-[0.16em]"
          style={{
            opacity: interactive ? 1 : 0,
            pointerEvents: interactive ? 'auto' : 'none',
          }}
        >
          Join waitlist
        </button>
      </div>
    </header>
  )
}
