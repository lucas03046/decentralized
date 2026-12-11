import type { ArtKind, BaseColorId, PrintColorId } from '../data/products'

type Props = {
  kind: ArtKind
  bodyId: BaseColorId
  printId: PrintColorId
  body: string
  print: string
  className?: string
  label?: string
}

const ASSETS: Record<ArtKind, Record<BaseColorId, Partial<Record<PrintColorId, string>>>> = {
  tee: {
    white: {
      black: '/mockups/tee-white-black.webp',
      blue: '/mockups/tee-white-blue.webp',
    },
    black: {
      white: '/mockups/tee-black-white.webp',
      blue: '/mockups/tee-black-blue.webp',
    },
  },
  hoodie: {
    white: {
      black: '/mockups/hoodie-white-black.webp',
      blue: '/mockups/hoodie-white-blue.webp',
    },
    black: {
      white: '/mockups/hoodie-black-white.webp',
      blue: '/mockups/hoodie-black-blue.webp',
    },
  },
}

/** Photo mockups for every valid body/print pair. */
export function GarmentMockup({
  kind,
  bodyId,
  printId,
  body,
  print,
  className = '',
  label,
}: Props) {
  const src =
    ASSETS[kind][bodyId][printId] ??
    ASSETS[kind][bodyId][bodyId === 'white' ? 'black' : 'white'] ??
    ASSETS.tee.white.black!

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      role="img"
      aria-label={label ?? (kind === 'hoodie' ? 'Matrix Hoodie mockup' : 'Matrix Tee mockup')}
    >
      <div
        className="absolute inset-0"
        style={{ backgroundColor: bodyId === 'white' ? '#2a2a2a' : '#e8e4de' }}
      />
      <img
        src={src}
        alt=""
        width={864}
        height={1152}
        className="absolute inset-0 h-full w-full object-contain"
        draggable={false}
      />
      <span className="sr-only">
        {body} body, {print} print
      </span>
    </div>
  )
}
