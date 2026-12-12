import { useCallback, useEffect, useState } from 'react'
import type { FilterId } from './data/products'
import { scrollToId } from './lib/scroll'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Shop } from './components/Shop'
import { ProductModal } from './components/ProductModal'
import { DropSignup } from './components/DropSignup'
import { Footer } from './components/Footer'

export default function App() {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [heroProgress, setHeroProgress] = useState(0)
  const [introNonce, setIntroNonce] = useState(0)
  const chrome = heroProgress < 0.84 ? 0 : Math.min(1, (heroProgress - 0.84) / 0.16)
  const onHeroProgress = useCallback((value: number) => setHeroProgress(value), [])

  function replayIntro() {
    setActiveId(null)
    setIntroNonce((value) => value + 1)
  }

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual'
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [])

  useEffect(() => {
    document.body.style.overflow = activeId ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [activeId])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && activeId) setActiveId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeId])

  function browse(_next: FilterId) {
    scrollToId('shop')
  }

  return (
    <div className="min-h-screen bg-ink text-bone">
      <a
        href="#shop"
        className="absolute left-3 top-3 z-[90] -translate-y-24 bg-signal px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-ink focus:translate-y-0"
      >
        Skip to Drop 001
      </a>
      <div className="fixed inset-x-0 top-0 z-50">
        <Header onHome={replayIntro} chrome={chrome} />
      </div>
      <div className={activeId ? 'pointer-events-none' : undefined} aria-hidden={activeId ? true : undefined}>
        <main>
          <Hero onProgress={onHeroProgress} introNonce={introNonce} />
          <Shop onOpen={setActiveId} />
          <DropSignup />
        </main>
        <Footer onBrowse={browse} />
      </div>
      <ProductModal productId={activeId} onClose={() => setActiveId(null)} />
    </div>
  )
}
