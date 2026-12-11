import type { MouseEvent } from 'react'
import { openWaitlist, scrollToId } from '../lib/scroll'

const LINKS = [
  { href: '#shop', label: 'Drop' },
  { href: '#lookbook', label: 'Lookbook' },
  { href: '#dispatches', label: 'Dispatches' },
  { href: '#manifesto', label: 'Why' },
  { href: '#waitlist', label: 'Waitlist' },
]

type Props = {
  menuOpen: boolean
  onMenuToggle: () => void
  onHome: () => void
}

export function Header({ menuOpen, onMenuToggle, onHome }: Props) {
  function onNavigate(event: MouseEvent<HTMLAnchorElement>) {
    const href = event.currentTarget.getAttribute('href')
    if (!href) return
    if (!menuOpen) return
    event.preventDefault()
    document.body.style.overflow = ''
    onMenuToggle()
    const id = href.replace('#', '')
    requestAnimationFrame(() => scrollToId(id))
  }

  function goHome(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    if (menuOpen) {
      document.body.style.overflow = ''
      onMenuToggle()
    }
    onHome()
  }

  function join() {
    if (menuOpen) {
      document.body.style.overflow = ''
      onMenuToggle()
    }
    openWaitlist()
  }

  return (
    <>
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
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-cond text-[15px] font-semibold uppercase tracking-[0.16em] text-bone/80 transition-colors hover:text-ember"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="join-waitlist"
              onClick={join}
              className="shrink-0 bg-[#6B7340]/80 px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:bg-signal sm:px-4 sm:tracking-[0.16em]"
            >
              Join waitlist
            </button>
            <button
              type="button"
              className="border border-bone/35 bg-transparent px-3 py-2 font-cond text-sm font-semibold uppercase tracking-[0.16em] text-bone/90 lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={onMenuToggle}
            >
              {menuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </header>
      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full z-40 flex h-[calc(100dvh-100%)] flex-col overflow-y-auto border-t border-bone/10 bg-ink/95 px-5 py-6 backdrop-blur-md lg:hidden"
        >
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className="border-b border-bone/15 py-4 font-display text-5xl tracking-wide text-bone transition-colors hover:text-ember"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </>
  )
}
