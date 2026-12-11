import type { ArtKind } from '../data/products'

type Props = {
  kind: ArtKind
  body: string
  print: string
  className?: string
  label?: string
}

/** Flat dummy garment — body + back-print recolor live. */
export function GarmentMockup({ kind, body, print, className = '', label }: Props) {
  const shade = shadeOf(body, kind === 'hoodie' ? -10 : -6)
  const rib = shadeOf(body, kind === 'hoodie' ? -18 : -12)

  return (
    <svg
      viewBox="0 0 400 520"
      className={className}
      role="img"
      aria-label={label ?? (kind === 'hoodie' ? 'Matrix Hoodie mockup' : 'Matrix Tee mockup')}
    >
      <rect width="400" height="520" fill={kind === 'hoodie' ? '#1a1a1a' : '#cfcbc4'} />
      {kind === 'hoodie' ? (
        <HoodieBody fill={body} shade={shade} rib={rib} />
      ) : (
        <TeeBody fill={body} shade={shade} rib={rib} />
      )}
      <BackPrint fill={print} y={kind === 'hoodie' ? 198 : 148} />
      {/* IT mark — lower right */}
      <text
        x="292"
        y={kind === 'hoodie' ? 448 : 448}
        fill={print}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize="11"
        fontWeight="600"
        letterSpacing="0.08em"
      >
        it
      </text>
    </svg>
  )
}

function TeeBody({ fill, shade, rib }: { fill: string; shade: string; rib: string }) {
  return (
    <g>
      <path
        d="M118 118 L78 148 L98 188 L128 168 L128 430 Q128 458 200 458 Q272 458 272 430 L272 168 L302 188 L322 148 L282 118 L248 138 L200 128 L152 138 Z"
        fill={fill}
      />
      <path d="M152 138 L200 128 L248 138 L248 150 Q200 162 152 150 Z" fill={shade} />
      <rect x="128" y="430" width="144" height="16" fill={rib} />
      <path d="M78 148 L98 188 L110 180 L92 152 Z" fill={shade} />
      <path d="M322 148 L302 188 L290 180 L308 152 Z" fill={shade} />
    </g>
  )
}

function HoodieBody({ fill, shade, rib }: { fill: string; shade: string; rib: string }) {
  return (
    <g>
      {/* Hood shell */}
      <path
        d="M142 128 Q200 72 258 128 Q248 168 200 178 Q152 168 142 128 Z"
        fill={shade}
      />
      <path
        d="M158 132 Q200 92 242 132 Q232 160 200 168 Q168 160 158 132 Z"
        fill={fill}
      />
      {/* Body + long sleeves */}
      <path
        d="M128 170 L62 198 L78 360 L112 360 L124 250 L124 418 Q124 452 200 452 Q276 452 276 418 L276 250 L288 360 L322 360 L338 198 L272 170 L248 180 L200 188 L152 180 Z"
        fill={fill}
      />
      <path d="M152 180 L200 188 L248 180 L248 198 Q200 212 152 198 Z" fill={shade} opacity="0.55" />
      {/* Kangaroo pocket */}
      <path d="M148 318 H252 V372 Q200 386 148 372 Z" fill={shade} opacity="0.7" />
      <path d="M148 318 H252" fill="none" stroke={rib} strokeWidth="2" />
      {/* Ribs */}
      <rect x="124" y="418" width="152" height="24" rx="3" fill={rib} />
      <rect x="78" y="348" width="34" height="18" rx="3" fill={rib} />
      <rect x="288" y="348" width="34" height="18" rx="3" fill={rib} />
      <path d="M62 198 L78 360 L92 360 L78 210 Z" fill={shade} />
      <path d="M338 198 L322 360 L308 360 L322 210 Z" fill={shade} />
      <path d="M186 168 Q200 188 214 168" fill="none" stroke={rib} strokeWidth="3" />
    </g>
  )
}

function BackPrint({ fill, y }: { fill: string; y: number }) {
  const rows = 7
  const cols = 11
  const cellW = 10
  const cellH = 7
  const gapX = 2.2
  const gapY = 3.2
  const width = cols * cellW + (cols - 1) * gapX
  const startX = (400 - width) / 2
  const word = 'DECENTRALIZED'

  return (
    <g fill={fill}>
      <text
        x="200"
        y={y}
        textAnchor="middle"
        fontFamily="Arial Black, Helvetica Neue, Arial, sans-serif"
        fontSize="15"
        fontWeight="900"
        letterSpacing="-0.04em"
      >
        {word}
      </text>
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => {
          const jitter = ((row * 3 + col * 7) % 5) - 2
          return (
            <rect
              key={`${row}-${col}`}
              x={startX + col * (cellW + gapX)}
              y={y + 10 + row * (cellH + gapY) + jitter * 0.35}
              width={cellW}
              height={cellH - (row > 4 ? 1.5 : 0)}
              opacity={1 - row * 0.06}
            />
          )
        }),
      )}
    </g>
  )
}

function shadeOf(hex: string, amount: number) {
  const raw = hex.replace('#', '')
  const value = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw
  const num = Number.parseInt(value, 16)
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + amount))
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + amount))
  const b = Math.min(255, Math.max(0, (num & 255) + amount))
  return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}
