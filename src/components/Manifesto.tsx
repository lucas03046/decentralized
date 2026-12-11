import { eyebrow } from '../lib/styles'

const LINES = [
  {
    index: '01',
    title: 'Single point of failure',
    copy: 'One center. One switch. The lights go out for everyone else.',
  },
  {
    index: '02',
    title: '2008',
    copy: 'The books were in one room. Then the room was gone.',
  },
  {
    index: '03',
    title: 'Frozen',
    copy: 'An account can stop because a person you will never meet said so.',
  },
  {
    index: '04',
    title: 'The feed',
    copy: 'A sentence disappears. A city doesn’t. Film it before the center edits it.',
  },
]

export function Manifesto() {
  return (
    <section id="manifesto" className="bg-bone text-ink">
      <div className="grid gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-5">
          <p className={`${eyebrow} text-ink/45`}>Manifesto</p>
          <h2 className="mt-4 max-w-xl font-display text-6xl leading-[0.84] tracking-wide md:text-8xl">
            Decentralize it.
          </h2>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="space-y-5 text-base leading-relaxed text-ink/85 md:text-lg">
            <p>No headquarters. No permission. Singapore, Lisbon, Berlin, the next roof.</p>
            <p>The films are the work. The clothes are the uniform you wear while you make them.</p>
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
