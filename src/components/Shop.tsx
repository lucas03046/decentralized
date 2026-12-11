import {
  BASE_COLORS,
  PRINT_COLORS,
  defaultPrintForBase,
  formatPrice,
  getBaseColor,
  products,
  type Product,
} from '../data/products'
import { eyebrow } from '../lib/styles'
import { useEffect, useState } from 'react'
import { GarmentMockup } from './GarmentMockup'

type Props = {
  onOpen: (id: string) => void
}

export function Shop({ onOpen }: Props) {
  return (
    <section id="shop" className="bg-bone text-ink">
      <div className="px-5 pb-8 pt-12 md:px-8 md:pt-16">
        <p className={`${eyebrow} text-ink/50`}>Drop 001</p>
        <h2 className="mt-3 font-display text-5xl leading-none tracking-wide md:text-7xl">
          100 limited. Plus NFT.
        </h2>
      </div>
      <div
        data-testid="shop-grid"
        className="grid grid-cols-1 border-b border-t border-ink/15 sm:grid-cols-2"
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onOpen={onOpen} />
        ))}
      </div>
    </section>
  )
}

function ProductCard({ product, onOpen }: { product: Product; onOpen: (id: string) => void }) {
  const previewBase = product.category === 'hoodies' ? 'black' : 'white'
  const body = getBaseColor(previewBase)
  const print = defaultPrintForBase(previewBase)

  return (
    <article
      className="group relative flex h-full flex-col border-r border-ink/15 bg-bone sm:[&:nth-child(2n)]:border-r-0"
      data-testid={`card-${product.id}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#cfcbc4]">
        <GarmentMockup
          kind={product.art}
          bodyId={previewBase}
          printId={print.id}
          body={body.hex}
          print={print.hex}
          className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-ink py-2.5 text-center font-cond text-xs font-semibold uppercase tracking-[0.2em] text-bone transition-transform duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0">
          Quick view
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 md:p-4">
        <div className="flex items-start justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/55">
          <CipherText value={product.sku} />
          <span className="inline-flex items-center gap-1.5 text-right text-crimson">
            <span className="h-1.5 w-1.5 bg-signal" />
            {product.status}
          </span>
        </div>
        <h3 className="font-display text-[1.65rem] leading-[0.86] tracking-wide md:text-[1.85rem]">
          {product.name}
        </h3>
        <p className="font-cond text-sm uppercase tracking-[0.16em] text-ink/60">
          Black / white · print black / white / blue · NFT
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <p className="font-mono text-[11px] tabular-nums text-ink/40">{formatPrice(product.price)}</p>
          <div className="relative z-20 flex items-center gap-1.5">
            {BASE_COLORS.map((color) => (
              <span
                key={color.id}
                title={color.name}
                className="h-4 w-4 border border-ink/30"
                style={{ backgroundColor: color.hex }}
              />
            ))}
            <span
              className="h-4 w-4 border border-ink/30"
              title="Blue print"
              style={{ backgroundColor: PRINT_COLORS.find((c) => c.id === 'blue')?.hex }}
            />
          </div>
        </div>
      </div>
      <button
        type="button"
        className="absolute inset-0 z-10"
        aria-label={`Quick view ${product.name}, ${formatPrice(product.price)}`}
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
