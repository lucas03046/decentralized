import { eyebrow } from '../lib/styles'

const LINES = [
  {
    index: '01',
    title: 'One switch',
    copy: 'Centralization puts the whole system behind one door. When that door locks, everyone else is dark.',
  },
  {
    index: '02',
    title: 'Trust fails upward',
    copy: 'Banks, feeds, platforms — the center decides. You wait. Decentralization keeps the power at the edge.',
  },
  {
    index: '03',
    title: 'Frozen out',
    copy: 'An account can die because a stranger flipped a switch. That is not safety. That is control.',
  },
  {
    index: '04',
    title: 'No single point',
    copy: 'Spread the nodes. Spread the voice. When nothing owns the middle, nothing can shut the whole thing down.',
  },
]

export function Manifesto() {
  return (
    <section id="manifesto" className="bg-bone text-ink">
      <div className="grid gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-5">
          <p className={`${eyebrow} text-ink/45`}>Why // centralization fails</p>
          <h2 className="mt-4 max-w-xl font-display text-6xl leading-[0.84] tracking-wide md:text-8xl">
            Decentralize it.
          </h2>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="space-y-5 text-base leading-relaxed text-ink/85 md:text-lg">
            <p>
              Centralization feels efficient until it breaks. One room. One feed. One bank. One
              kill switch for everyone else.
            </p>
            <p>
              We live for the opposite charge — speed at the edge, no permission from the middle,
              a culture that cannot be paused by a single hand.
            </p>
          </div>
          <ol className="mt-10 border-t border-ink/15">
            {LINES.map((item) => (
              <li key={item.index} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-ink/15 py-5">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink">
                  {item.index}
                </span>
                <div>
                  <h3 className="font-display text-3xl leading-none tracking-wide">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/75 md:text-base">{item.copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
