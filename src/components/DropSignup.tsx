import { eyebrow } from '../lib/styles'
import { WaitlistForm } from './WaitlistForm'

export function DropSignup() {
  return (
    <section id="waitlist" className="border-t border-white/10 bg-ink text-bone">
      <div className="grid gap-8 px-5 py-16 md:px-8 md:py-20 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-5">
          <p className={eyebrow}>Get in</p>
          <h2 className="mt-3 font-display text-6xl leading-[0.84] tracking-wide md:text-8xl">
            Decentralize it.
          </h2>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="mb-6 max-w-md text-base leading-relaxed md:text-lg">
            Drop 001 is 100 pieces — one Matrix Tee, one Matrix Hoodie. Black or white body. Black,
            white, or blue print. IT mark. NFT with every unit. One note when it cuts.
          </p>
          <WaitlistForm
            source="bottom"
            appearance="bottom"
            inputId="bottom-waitlist-email"
            submitLabel="Join Drop 001"
            testId="bottom-waitlist"
          />
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-bone/50">
            No weekly mail. One note when the drop is real.
          </p>
        </div>
      </div>
    </section>
  )
}
