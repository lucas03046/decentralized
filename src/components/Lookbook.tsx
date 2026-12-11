import { HERO_ALT, HERO_PHOTO, STREET_PHOTO, TEE_ALT, TEE_PHOTO, products } from '../data/products'
import { eyebrow } from '../lib/styles'
import { LogoMark } from './LogoMark'

type Props = {
  onOpen: (id: string) => void
}

export function Lookbook({ onOpen }: Props) {
  return (
    <section id="lookbook" className="bg-ink text-bone">
      <div className="grid lg:grid-cols-12">
        <div className="relative min-h-[520px] lg:col-span-7">
          <img
            src={HERO_PHOTO}
            alt={HERO_ALT}
            width={828}
            height={1096}
            className="photo-grade absolute inset-0 h-full w-full object-cover"
          />
          <p className="absolute bottom-4 left-4 bg-ink/80 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em]">
            Lisbon // no permission
          </p>
        </div>
        <div className="flex flex-col justify-between gap-10 border-white/10 px-5 py-10 md:px-8 md:py-12 lg:col-span-5 lg:border-l">
          <p className={`${eyebrow} text-mute`}>Night // 001</p>
          <div>
            <LogoMark className="block h-auto w-full max-w-sm text-bone" />
            <p className="mt-6 max-w-xs font-display text-4xl leading-[0.9] tracking-wide">
              The city doesn’t have a headquarters.
            </p>
          </div>
          <p className={`${eyebrow} text-mute`}>Singapore was last night</p>
        </div>
      </div>
      <div className="grid border-t border-white/10 md:grid-cols-2">
        <div className="relative min-h-[420px] md:border-r md:border-white/10">
          <img
            src={STREET_PHOTO}
            alt="White DECENTRALIZED tee on a Lisbon shopping street, tram tracks in the cobbles."
            width={828}
            height={1096}
            className="photo-grade absolute inset-0 h-full w-full object-cover"
          />
          <p className="absolute bottom-4 left-4 bg-ink/80 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em]">
            Lisbon // the street
          </p>
        </div>
        <div className="relative min-h-[420px]">
          <img
            src={TEE_PHOTO}
            alt={TEE_ALT}
            width={828}
            height={1100}
            className="photo-grade absolute inset-0 h-full w-full object-cover object-[center_40%]"
          />
          <p className="absolute bottom-4 left-4 bg-ink/80 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em]">
            The block
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-4 md:px-8">
        <p className={`${eyebrow} text-mute`}>The line</p>
      </div>
      <div className="grid grid-cols-2 gap-px bg-white/15 md:grid-cols-4">
        {products.map((product, index) => (
          <button
            key={product.id}
            type="button"
            onClick={() => onOpen(product.id)}
            className="bg-ink px-4 py-5 text-left transition-colors hover:bg-bone hover:text-ink md:px-5"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
              {product.sku}
            </span>
            <span className="mt-3 block font-display text-3xl leading-none tracking-wide">
              {product.name}
            </span>
            <span className="mt-2 block font-mono text-[11px] uppercase tracking-[0.12em]">
              {String(index + 1).padStart(2, '0')} // {product.color}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
