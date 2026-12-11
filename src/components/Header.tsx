import type { MouseEvent } from 'react'
import { openWaitlist } from '../lib/scroll'

type Props = {
  onHome: () => void
}

export function Header({ onHome }: Props) {
  function goHome(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    onHome()
  }

  return (
    <header className="border-b border-bone/10 bg-ink/55 text-bone backdrop-blur-md">
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-8">
        <a href="#top" className="shrink-0 opacity-90" aria-label="DECENTRALIZED home" onClick={goHome}>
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
          className="shrink-0 bg-[#6B7340]/80 px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:bg-signal sm:px-4 sm:tracking-[0.16em]"
        >
          Join waitlist
        </button>
      </div>
    </header>
  )
}
