import { eyebrow } from '../lib/styles'
import type { FilterId } from '../data/products'
import { LogoMark } from './LogoMark'

type Props = {
  onBrowse: (category: FilterId) => void
}

const SHOP_LINKS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'Drop 001' },
  { id: 'tees', label: 'Tee' },
  { id: 'hoodies', label: 'Hoodie' },
]

export function Footer({ onBrowse }: Props) {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-ink text-bone">
      <div className="grid gap-10 px-5 py-14 md:grid-cols-2 md:px-8 lg:grid-cols-3">
        <div>
          <LogoMark className="block h-16 w-auto text-bone" />
        </div>
        <div>
          <h2 className={eyebrow}>Shop</h2>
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
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-bone/45">
            © {year} DECENTRALIZED
          </p>
        </div>
      </div>
    </footer>
  )
}
