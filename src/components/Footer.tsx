import { eyebrow } from '../lib/styles'
import type { FilterId } from '../data/products'
import { LogoMark } from './LogoMark'

type Props = {
  onBrowse: (category: FilterId) => void
}

const SHOP_LINKS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'The drop' },
  { id: 'tees', label: 'Matrix Tee' },
  { id: 'hoodies', label: 'Matrix Hoodie' },
]

export function Footer({ onBrowse }: Props) {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-ink text-bone">
      <div className="grid gap-10 px-5 py-14 md:grid-cols-2 md:px-8 lg:grid-cols-3">
        <div>
          <LogoMark className="block h-16 w-auto text-bone" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-bone/70">
            Drop 001. Matrix Tee and Matrix Hoodie — power at the edge.
          </p>
        </div>
        <div>
          <h2 className={eyebrow}>Drop</h2>
          <ul className="mt-4 space-y-2">
            {SHOP_LINKS.map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => onBrowse(link.id)}
                  className="font-cond text-lg uppercase tracking-[0.12em] text-bone/80 hover:text-ember"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div id="sizing">
          <h2 className={eyebrow}>Sizing</h2>
          <p className="mt-4 text-sm leading-relaxed text-bone/70">
            Cut boxy. Size down if you want it closer. Measures sit on each piece.
          </p>
        </div>
      </div>
      <div className="border-t border-bone/15 px-5 py-5 md:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-bone/50">
          © {year} DECENTRALIZED. Power at the edge.
        </p>
      </div>
    </footer>
  )
}
