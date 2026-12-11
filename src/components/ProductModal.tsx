import { useEffect, useRef, useState } from 'react'
import {
  BASE_COLORS,
  DEFAULT_BASE,
  EDITION_SIZE,
  charts,
  defaultPrintForBase,
  formatConfiguration,
  formatPrice,
  getBaseColor,
  getPrintColor,
  getProduct,
  printColorsForBase,
  products,
  type BaseColorId,
} from '../data/products'
import { eyebrow } from '../lib/styles'
import { GarmentMockup } from './GarmentMockup'
import { WaitlistForm } from './WaitlistForm'

type Props = {
  productId: string | null
  onClose: () => void
  onSwitch: (id: string) => void
}

export function ProductModal({ productId, onClose, onSwitch }: Props) {
  const product = productId ? getProduct(productId) : undefined
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<string | null>(null)
  const [baseId, setBaseId] = useState<BaseColorId>(DEFAULT_BASE)
  const [printId, setPrintId] = useState(defaultPrintForBase(DEFAULT_BASE).id)
  const [guideOpen, setGuideOpen] = useState(false)

  useEffect(() => {
    if (!product) return
    const nextBase: BaseColorId = product.category === 'hoodies' ? 'black' : 'white'
    setSize(product.sizes.length === 1 ? product.sizes[0] : null)
    setBaseId(nextBase)
    setPrintId(defaultPrintForBase(nextBase).id)
    setGuideOpen(false)
    panelRef.current?.scrollTo({ top: 0 })
    closeRef.current?.focus()
  }, [product])

  if (!product) return null

  const chart = product.chart ? charts[product.chart] : null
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
          <p className={`${eyebrow} text-ink/50`}>
            <span className="mr-2 inline-block h-1.5 w-1.5 bg-signal align-middle" />
            {product.sku} // Edition {EDITION_SIZE}
          </p>
          <h2 id="product-title" className="mt-3 font-display text-5xl leading-[0.85] tracking-wide">
            {product.name}
          </h2>
          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="font-mono text-lg tabular-nums">{formatPrice(product.price)}</p>
            <p className={`${eyebrow} text-crimson`}>{product.status}</p>
          </div>
          <p className="mt-5 text-[15px] leading-relaxed text-ink/80">{product.blurb}</p>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50">
            IT logo lower right · NFT with every piece
          </p>

          <div className="mt-6">
            <p className={`${eyebrow} text-ink/45`}>Style</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Choose a style">
              {products.map((item) => {
                const active = item.id === product.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSwitch(item.id)}
                    className={`border px-3 py-2 font-cond text-sm font-semibold uppercase tracking-[0.14em] ${
                      active ? 'border-ink bg-ink text-bone' : 'border-ink/20 hover:border-ink'
                    }`}
                  >
                    {item.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-6">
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
            <div className="flex items-center justify-between gap-3">
              <p className={`${eyebrow} text-ink/45`}>Back print</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink/45">
                {activePrint.name}
              </p>
            </div>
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
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/40">
              Same-color print on body is locked out
            </p>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between gap-3">
              <p className={`${eyebrow} text-ink/45`}>Size</p>
              {chart ? (
                <button
                  type="button"
                  className="font-mono text-[11px] uppercase tracking-[0.14em] underline underline-offset-4"
                  aria-expanded={guideOpen}
                  onClick={() => setGuideOpen((open) => !open)}
                >
                  {guideOpen ? 'Hide size guide' : 'Size guide'}
                </button>
              ) : (
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink/55">
                  {product.fitNote}
                </p>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Choose a size">
              {product.sizes.map((option) => {
                const selected = size === option
                return (
                  <button
                    key={option}
                    type="button"
                    data-testid={`size-${option}`}
                    aria-pressed={selected}
                    onClick={() => setSize(option)}
                    className={`min-w-12 border px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] ${
                      selected ? 'border-ink bg-ink text-bone' : 'border-ink/25 hover:border-ink'
                    }`}
                  >
                    {option}
                  </button>
                )
              })}
            </div>
            {product.chart && <p className="mt-2 text-sm text-ink/60">{product.fitNote}</p>}
            {chart && guideOpen && (
              <div className="mt-4 border border-ink/15 p-3">
                <table className="w-full border-collapse text-left font-mono text-[11px] uppercase">
                  <thead>
                    <tr className="border-b border-ink/20 text-ink/50">
                      {chart.columns.map((column) => (
                        <th key={column} className="py-2 pr-3 font-medium">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {chart.rows.map((row) => (
                      <tr key={row[0]} className="border-b border-ink/10">
                        {row.map((cell, index) => (
                          <td key={`${row[0]}-${index}`} className="py-2 pr-3">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{chart.note}</p>
              </div>
            )}
          </div>

          <dl className="mt-6 border-t border-ink/15">
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-ink/10 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em]"
              >
                <dt className="text-ink/45">{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>

          <WaitlistForm
            key={`${product.id}-${baseId}-${activePrint.id}`}
            source="product"
            appearance="product"
            inputId="piece-email"
            submitLabel="Notify me for this piece"
            testId="product-waitlist"
            item={configLabel}
            size={size ?? undefined}
          />
        </div>
      </div>
    </div>
  )
}
