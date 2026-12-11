const ITEMS = [
  'Decentralize it',
  'Edition 100 // + NFT',
  'Tee or hoodie // black or white',
  '32 print inks',
  'IT mark // lower right',
  'Drop 001 // the signal',
  'No single point',
  'Spread the nodes',
]

export function Ticker() {
  return (
    <div className="ticker overflow-hidden border-b border-white/10 bg-ink text-bone">
      <div className="ticker-track flex w-max">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
            {ITEMS.map((item) => (
              <span
                key={`${copy}-${item}`}
                className="flex items-center py-2 font-mono text-[11px] uppercase tracking-[0.16em]"
              >
                <span className="mx-4 h-1.5 w-1.5 bg-signal" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
