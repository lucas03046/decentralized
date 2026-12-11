import { useCallback, useEffect, useState } from 'react'
import type { FilterId } from './data/products'
import { scrollToId } from './lib/scroll'
import { Ticker } from './components/Ticker'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Shop } from './components/Shop'
import { ProductModal } from './components/ProductModal'
import { Lookbook } from './components/Lookbook'
import { Dispatches } from './components/Dispatches'
import { Manifesto } from './components/Manifesto'
import { DropSignup } from './components/DropSignup'
import { Footer } from './components/Footer'

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [category, setCategory] = useState<FilterId>('all')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [heroProgress, setHeroProgress] = useState(0)
  const [introNonce, setIntroNonce] = useState(0)
  const overlay = menuOpen || activeId !== null
  const chrome = heroProgress < 0.84 ? 0 : Math.min(1, (heroProgress - 0.84) / 0.16)
  const onHeroProgress = useCallback((value: number) => setHeroProgress(value), [])

  function replayIntro() {
    setActiveId(null)
    setMenuOpen(false)
    setIntroNonce((value) => value + 1)
  }

  useEffect(() => {
    document.body.style.overflow = overlay ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [overlay])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (activeId) setActiveId(null)
      else if (menuOpen) setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeId, menuOpen])

  function browse(next: FilterId) {
    setCategory(next)
    setMenuOpen(false)
    scrollToId('shop')
  }

  return (
    <div className="min-h-screen bg-ink text-bone">
      <a
        href="#shop"
        className="absolute left-3 top-3 z-[90] -translate-y-24 bg-signal px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-ink focus:translate-y-0"
      >
        Skip to the drop
      </a>
      <div
        className="fixed inset-x-0 top-0 z-50"
        style={{ opacity: menuOpen ? 1 : chrome, pointerEvents: menuOpen || chrome > 0.9 ? 'auto' : 'none' }}
      >
        <Ticker />
        <Header
          menuOpen={menuOpen}
          onMenuToggle={() => setMenuOpen((open) => !open)}
          onHome={replayIntro}
        />
      </div>
      <div className={activeId ? 'pointer-events-none' : undefined} aria-hidden={activeId ? true : undefined}>
        <div inert={menuOpen || undefined}>
          <main>
            <Hero onProgress={onHeroProgress} introNonce={introNonce} />
            <Shop category={category} onCategory={setCategory} onOpen={setActiveId} />
            <Lookbook onOpen={setActiveId} />
            <Dispatches />
            <Manifesto />
            <DropSignup />
          </main>
          <Footer onBrowse={browse} />
        </div>
      </div>
      <ProductModal productId={activeId} onClose={() => setActiveId(null)} onSwitch={setActiveId} />
    </div>
  )
}
