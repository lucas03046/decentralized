import { WaitlistForm } from './WaitlistForm'

export function DropSignup() {
  return (
    <section id="waitlist" className="border-t border-white/10 bg-ink text-bone">
      <div className="px-5 py-16 md:px-8 md:py-20">
        <h2 className="font-display text-6xl leading-[0.84] tracking-wide md:text-8xl">
          Join the waitlist
        </h2>
        <div className="mt-8 max-w-xl">
          <WaitlistForm
            source="bottom"
            appearance="bottom"
            inputId="bottom-waitlist-email"
            submitLabel="Join Drop 001"
            testId="bottom-waitlist"
          />
        </div>
      </div>
    </section>
  )
}
