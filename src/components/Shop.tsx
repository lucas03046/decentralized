import {
  familyOf,
  formatPrice,
  products,
  type FilterId,
  type Product,
} from '../data/products'
import { eyebrow } from '../lib/styles'
import { useEffect, useState } from 'react'

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'tees', label: 'Matrix Tee' },
  { id: 'hoodies', label: 'Matrix Hoodie' },
]

type Props = {
  category: FilterId
  onCategory: (category: FilterId) => void
  onOpen: (id: string) => void
}

export function Shop({ category, onCategory, onOpen }: Props) {
  const visible =
    category === 'all' ? products : products.filter((product) => product.category === category)

  return (
    <section id="shop" className="bg-bone text-ink">
      <div className="px-5 pb-2 pt-12 md:px-8 md:pt-16">
        <p className={`${eyebrow} text-ink/50`}>The drop</p>
        <div className="mt-3 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="font-display text-6xl leading-none tracking-wide md:text-8xl">Drop 001</h2>
          <p className="max-w-xs font-display text-3xl leading-none tracking-wide text-ink/80">
            Matrix Tee. Matrix Hoodie. Colorways next.
          </p>
        </div>
      </div>
      <div className="mt-6 flex gap-6 overflow-x-auto border-b border-ink/15 px-5 md:px-8">
        {FILTERS.map((filter) => {
          const count =
            filter.id === 'all'
              ? products.length
              : products.filter((product) => product.category === filter.id).length
          const selected = category === filter.id
          return (
            <button
              key={filter.id}
              type="button"
              data-testid={`filter-${filter.id}`}
              aria-pressed={selected}
              onClick={() => onCategory(filter.id)}
              className={`shrink-0 border-b-2 py-4 font-cond text-sm font-semibold uppercase tracking-[0.16em] ${
                selected ? 'border-ember text-ink' : 'border-transparent text-ink/45 hover:text-ink'
              }`}
            >
              {filter.label}
              <span className="ml-2 font-mono text-[10px] tracking-normal text-ink/40">{count}</span>
            </button>
          )
        })}
      </div>
      <div
        data-testid="shop-grid"
        className="grid grid-cols-1 border-b border-ink/15 sm:grid-cols-2"
      >
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} onOpen={onOpen} />
        ))}
      </div>
    </section>
  )
}

function ProductCard({ product, onOpen }: { product: Product; onOpen: (id: string) => void }) {
  const family = familyOf(product)
  return (
    <article
      className="group relative flex h-full flex-col border-r border-ink/15 bg-bone sm:[&:nth-child(2n)]:border-r-0"
      data-testid={`card-${product.id}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#cfcbc4]">
        <img
          src={product.image}
          alt=""
          width={864}
          height={1152}
          style={{ objectPosition: product.focus }}
          className="photo-grade h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-ink py-2.5 text-center font-cond text-xs font-semibold uppercase tracking-[0.2em] text-bone transition-transform duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0">
          Quick view
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 md:p-4">
        <div className="flex items-start justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/55">
          <CipherText value={product.sku} />
          <span className={`inline-flex items-center gap-1.5 text-right ${product.signal ? 'text-ink' : ''}`}>
            {product.signal && <span className="h-1.5 w-1.5 bg-signal" />}
            {product.status}
          </span>
        </div>
        <h3 className="font-display text-[1.65rem] leading-[0.86] tracking-wide md:text-[1.85rem]">
          {product.name}
        </h3>
        <p className="font-cond text-sm uppercase tracking-[0.16em] text-ink/60">{product.color}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <p className="font-mono text-[11px] tabular-nums text-ink/40">{formatPrice(product.price)}</p>
          {!product.colorwaysPending && family.length > 1 ? (
            <div className="relative z-20 flex items-center gap-1.5">
              {family.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={item.color}
                  aria-label={`View ${item.name} in ${item.color}`}
                  aria-pressed={item.id === product.id}
                  onClick={() => onOpen(item.id)}
                  className={`h-4 w-4 border ${
                    item.id === product.id
                      ? 'border-ink ring-1 ring-ink ring-offset-2 ring-offset-bone'
                      : 'border-ink/30'
                  }`}
                  style={{ backgroundColor: item.swatch }}
                />
              ))}
            </div>
          ) : (
            <p className="relative z-20 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/40">
              TBA
            </p>
          )}
        </div>
      </div>
      <button
        type="button"
        className="absolute inset-0 z-10"
        aria-label={`Quick view ${product.name}, ${product.color}, ${formatPrice(product.price)}`}
        onClick={() => onOpen(product.id)}
      />
    </article>
  )
}

const GLYPHS = '0123456789ABCDEF'

function CipherText({ value }: { value: string }) {
  const [shown, setShown] = useState(value)

  useEffect(() => {
    setShown(value)
  }, [value])

  function scramble() {
    let step = 0
    const timer = window.setInterval(() => {
      step += 1
      setShown(
        value
          .split('')
          .map((character, index) =>
            index < step || character === 'x' ? character : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
          )
          .join(''),
      )
      if (step >= value.length) window.clearInterval(timer)
    }, 32)
  }

  return (
    <span onMouseEnter={scramble} onFocus={scramble}>
      {shown}
    </span>
  )
}
