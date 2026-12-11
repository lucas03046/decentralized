import { eyebrow } from '../lib/styles'

const CHANNELS = [
  {
    href: 'https://x.com',
    label: 'X',
    note: 'Short hits when a center fails.',
  },
  {
    href: 'https://instagram.com',
    label: 'Instagram',
    note: 'Night cuts. Cities. The edge in frame.',
  },
  {
    href: 'https://www.youtube.com',
    label: 'YouTube',
    note: 'Longer dispatches. Same raw charge.',
  },
]

export function Dispatches() {
  return (
    <section id="dispatches" className="border-t border-white/10 bg-ink text-bone">
      <div className="px-5 py-14 md:px-8 md:py-20">
        <p className={`${eyebrow} text-signal`}>Dispatches / channels</p>
        <h2 className="mt-3 max-w-3xl font-display text-5xl leading-[0.86] tracking-wide md:text-7xl">
          Decentralize it.
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-bone/70">
          Films on what happens when one switch runs the whole system — and why spreading the
          power feels better than waiting on the middle.
        </p>
        <div className="mt-10 grid gap-px bg-white/15 md:grid-cols-3">
          {CHANNELS.map((channel) => (
            <a
              key={channel.label}
              href={channel.href}
              target="_blank"
              rel="noreferrer"
              className="bg-ink px-5 py-6 transition-colors hover:bg-bone hover:text-ink"
            >
              <span className="font-display text-4xl tracking-wide">{channel.label}</span>
              <span className="mt-3 block font-mono text-[11px] uppercase leading-relaxed tracking-[0.12em] text-current/70">
                {channel.note}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
