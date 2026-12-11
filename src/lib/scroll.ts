export function scrollToId(id: string) {
  const behavior = motion()
  document.body.style.overflow = ''
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior })
    return
  }
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
}

export function openWaitlist() {
  const behavior = motion()
  document.body.style.overflow = ''
  const field = document.getElementById('waitlist-email')
  const target = field ?? document.getElementById('hero-waitlist')
  target?.scrollIntoView({ behavior, block: 'center' })
  if (field instanceof HTMLInputElement) {
    window.setTimeout(() => field.focus({ preventScroll: true }), behavior === 'smooth' ? 450 : 0)
  }
}

function motion(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}
