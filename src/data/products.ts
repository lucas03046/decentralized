export type Category = 'tees' | 'hoodies' | 'accessories'
export type FilterId = 'all' | Category
export type ArtKind = 'photo' | 'tee' | 'hoodie' | 'deck' | 'cap' | 'tote'
export type ChartKind = 'tee' | 'hoodie'

export type Product = {
  id: string
  name: string
  color: string
  price: number
  category: Category
  family: string
  sku: string
  swatch: string
  status: string
  low: boolean
  blurb: string
  fitNote: string
  specs: { label: string; value: string }[]
  sizes: string[]
  chart: ChartKind | null
  art: ArtKind
  image: string
  focus: string
  signal?: boolean
  fill: string
  echo: string
  rib: string
}

export const TEE_PHOTO = '/print-detail.webp'
export const HERO_PHOTO = '/lisbon-tram.webp'
export const STREET_PHOTO = '/lisbon-shop.webp'
export const SKYLINE_PHOTO = '/singapore-night.webp'
export const TEE_ALT =
  'Back of a white T-shirt with the black DECENTRALIZED stacked-slice graphic, worn on a Lisbon street.'
export const HERO_ALT =
  'Person from behind in a white DECENTRALIZED tee, walking a cobblestone Lisbon street with tram tracks.'
export const SKYLINE_ALT =
  'Person in a white DECENTRALIZED tee facing the Singapore skyline at night.'

export const charts: Record<
  ChartKind,
  { columns: string[]; rows: string[][]; note: string }
> = {
  tee: {
    columns: ['Size', 'Chest', 'Length', 'Sleeve'],
    rows: [
      ['S', '54', '71', '22'],
      ['M', '57', '73', '23'],
      ['L', '60', '75', '24'],
      ['XL', '63', '77', '25'],
    ],
    note: 'Centimetres, garment laid flat. Boxy fit — size down if you want it closer to the body.',
  },
  hoodie: {
    columns: ['Size', 'Chest', 'Length', 'Sleeve'],
    rows: [
      ['S', '60', '66', '60'],
      ['M', '63', '68', '62'],
      ['L', '66', '70', '64'],
      ['XL', '69', '72', '66'],
    ],
    note: 'Centimetres, garment laid flat. Rib hem sits at the hip. Boxy fit.',
  },
}

const teeSpecs = [
  { label: 'Cloth', value: '280 GSM combed cotton' },
  { label: 'Fit', value: 'Boxy, dropped shoulder' },
  { label: 'Graphic', value: 'Stacked slice, plastisol' },
  { label: 'Run', value: 'Small batch, no restock' },
  { label: 'Care', value: 'Cold wash, inside out, hang dry' },
]

const hoodieSpecs = [
  { label: 'Cloth', value: '460 GSM heavyweight fleece' },
  { label: 'Fit', value: 'Boxy, rib cuff and hem' },
  { label: 'Graphic', value: 'Stacked slice, back print' },
  { label: 'Run', value: 'Small batch, no restock' },
  { label: 'Care', value: 'Cold wash, low tumble' },
]

export const products: Product[] = [
  {
    id: 'matrix-tee-white',
    name: 'Matrix Tee',
    color: 'White',
    price: 72,
    category: 'tees',
    family: 'matrix-tee',
    sku: '0x01',
    swatch: '#F5F5F5',
    status: 'Short run',
    low: true,
    blurb:
      'The Lisbon piece. Black block on white cotton — one full line, then the lower half sliced and stacked.',
    fitNote: 'Boxy fit. Dropped shoulder.',
    specs: teeSpecs,
    sizes: ['S', 'M', 'L', 'XL'],
    chart: 'tee',
    art: 'photo',
    image: '/print-detail.webp',
    focus: 'center 42%',
    fill: '#F5F5F5',
    echo: '#050505',
    rib: '#E4E4E4',
  },
  {
    id: 'matrix-tee-black',
    name: 'Matrix Tee',
    color: 'Matte Black',
    price: 72,
    category: 'tees',
    family: 'matrix-tee',
    sku: '0x02',
    swatch: '#0A0A0A',
    status: 'Drop 001',
    low: false,
    blurb:
      'Matte black cloth, white print. The same block, reversed, so the slices read like a scan.',
    fitNote: 'Boxy fit. Dropped shoulder.',
    specs: teeSpecs,
    sizes: ['S', 'M', 'L', 'XL'],
    chart: 'tee',
    art: 'photo',
    image: '/tee-black.webp',
    focus: 'center',
    fill: '#0A0A0A',
    echo: '#F5F5F5',
    rib: '#1A1A1A',
  },
  {
    id: 'matrix-tee-ash',
    name: 'Matrix Tee',
    color: 'Washed Ash',
    price: 72,
    category: 'tees',
    family: 'matrix-tee',
    sku: '0x03',
    swatch: '#BDBDBD',
    status: 'Drop 001',
    low: false,
    blurb:
      'Washed ash grey. Black block, no second color. The arches stay hard against the cloth.',
    fitNote: 'Boxy fit. Dropped shoulder.',
    specs: teeSpecs,
    sizes: ['S', 'M', 'L', 'XL'],
    chart: 'tee',
    art: 'photo',
    image: '/tee-ash.webp',
    focus: 'center',
    fill: '#C8C8C8',
    echo: '#050505',
    rib: '#B0B0B0',
  },
  {
    id: 'matrix-tee-signal',
    name: 'Matrix Tee',
    color: 'Signal',
    price: 78,
    category: 'tees',
    family: 'matrix-tee',
    sku: '0x04',
    swatch: '#B8FF00',
    status: 'Limited',
    low: true,
    signal: true,
    blurb:
      'Washed charcoal, signal-lime print. One edition in the run that steps off black and white.',
    fitNote: 'Boxy fit. Dropped shoulder.',
    specs: teeSpecs,
    sizes: ['S', 'M', 'L', 'XL'],
    chart: 'tee',
    art: 'photo',
    image: '/tee-signal.webp',
    focus: 'center',
    fill: '#2A2A2A',
    echo: '#B8FF00',
    rib: '#1A1A1A',
  },
  {
    id: 'hoodie-black',
    name: 'Heavyweight Hoodie',
    color: 'Jet Black',
    price: 168,
    category: 'hoodies',
    family: 'matrix-hoodie',
    sku: '0x05',
    swatch: '#0A0A0A',
    status: 'Short run',
    low: true,
    blurb:
      '460 GSM jet-black fleece. White block across the back. Hood, rib cuffs, rib hem.',
    fitNote: 'Boxy fit. Heavy fleece.',
    specs: hoodieSpecs,
    sizes: ['S', 'M', 'L', 'XL'],
    chart: 'hoodie',
    art: 'photo',
    image: '/hoodie-black.webp',
    focus: 'center',
    fill: '#0A0A0A',
    echo: '#F5F5F5',
    rib: '#161616',
  },
]

export function getProduct(id: string) {
  return products.find((product) => product.id === id)
}

export function familyOf(product: Product) {
  return products.filter((item) => item.family === product.family)
}

export function formatPrice(amount: number) {
  return `$${amount}`
}
