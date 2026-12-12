import { useEffect, useRef, useState } from 'react'
import {
  BASE_COLORS,
  DEFAULT_BASE,
  defaultPrintForBase,
  formatConfiguration,
  formatPrice,
  getBaseColor,
  getPrintColor,
  getProduct,
  printColorsForBase,
  type BaseColorId,
} from '../data/products'
import { eyebrow } from '../lib/styles'
import { GarmentMockup } from './GarmentMockup'
import { WaitlistForm } from './WaitlistForm'

type Props = {
  productId: string | null
  onClose: () => void
}

export function ProductModal({ productId, onClose }: Props) {
  const product = productId ? getProduct(productId) : undefined
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [baseId, setBaseId] = useState<BaseColorId>(DEFAULT_BASE)
  const [printId, setPrintId] = useState(defaultPrintForBase(DEFAULT_BASE).id)

  useEffect(() => {
    if (!product) return
    const nextBase: BaseColorId = product.category === 'hoodies' ? 'black' : 'white'
    setBaseId(nextBase)
    setPrintId(defaultPrintForBase(nextBase).id)
    panelRef.current?.scrollTo({ top: 0 })
    closeRef.current?.focus()
  }, [product])

  if (!product) return null

  const base = getBaseColor(baseId)
  const printOptions = printColorsForBase(baseId)
  const print = getPrintColor(printId)
  const activePrint = printOptions.some((option) => option.id === print.id)
    ? print
    : printOptions[0]
  const configLabel = formatConfiguration(product.name, base, activePrint)

  function selectBase(next: BaseColorId) {
    setBaseId(next)
    const allowed = printColorsForBase(next)
    if (!allowed.some((option) => option.id === printId)) {
      setPrintId(defaultPrintForBase(next).id)
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-ink/70"
        aria-label="Close product details"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-title"
        data-testid="product-modal"
        className="relative grid max-h-[100dvh] w-full overflow-y-auto bg-bone text-ink md:max-h-[92dvh] md:max-w-5xl md:grid-cols-2"
      >
        <div className="relative min-h-[360px] bg-[#cfcbc4] md:min-h-[640px]">
          <GarmentMockup
            kind={product.art}
            bodyId={baseId}
            printId={activePrint.id}
            body={base.hex}
            print={activePrint.hex}
            className="absolute inset-0 h-full w-full"
            label={`${product.name}, ${base.name} body, ${activePrint.name} print`}
          />
        </div>
        <div className="relative px-5 py-6 md:px-8 md:py-8">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 font-cond text-sm font-semibold uppercase tracking-[0.16em] text-ink/70 hover:text-ink"
          >
            Close
          </button>
          <h2 id="product-title" className="mt-2 font-display text-5xl leading-[0.85] tracking-wide">
            {product.name}
          </h2>
          <p className="mt-4 font-mono text-lg tabular-nums">{formatPrice(product.price)}</p>

          <div className="mt-8">
            <p className={`${eyebrow} text-ink/45`}>Body</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Garment color">
              {BASE_COLORS.map((option) => {
                const active = option.id === baseId
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectBase(option.id)}
                    className={`inline-flex items-center gap-2 border px-3 py-2 font-cond text-sm font-semibold uppercase tracking-[0.14em] ${
                      active ? 'border-ink bg-ink text-bone' : 'border-ink/20 hover:border-ink'
                    }`}
                  >
                    <span
                      className="h-3 w-3 border border-current"
                      style={{ backgroundColor: option.hex }}
                    />
                    {option.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-6">
            <p className={`${eyebrow} text-ink/45`}>Print</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Print color">
              {printOptions.map((option) => {
                const active = option.id === activePrint.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    title={option.name}
                    aria-label={option.name}
                    aria-pressed={active}
                    onClick={() => setPrintId(option.id)}
                    className={`inline-flex items-center gap-2 border px-3 py-2 font-cond text-sm font-semibold uppercase tracking-[0.14em] ${
                      active ? 'border-ink bg-ink text-bone' : 'border-ink/20 hover:border-ink'
                    }`}
                  >
                    <span
                      className="h-3 w-3 border border-ink/30"
                      style={{ backgroundColor: option.hex }}
                    />
                    {option.name}
                  </button>
                )
              })}
            </div>
          </div>

          <WaitlistForm
            key={`${product.id}-${baseId}-${activePrint.id}`}
            source="product"
            appearance="product"
            inputId="piece-email"
            submitLabel="Notify me"
            testId="product-waitlist"
            item={configLabel}
          />
        </div>
      </div>
    </div>
  )
}
