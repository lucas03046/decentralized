export type Category = 'tees' | 'hoodies'
export type FilterId = 'all' | Category
export type ArtKind = 'photo' | 'tee' | 'hoodie'
export type ChartKind = 'tee' | 'hoodie'
export type BaseColorId = 'white' | 'black'

export type PrintColor = {
  id: string
  name: string
  hex: string
}

export type BaseColor = {
  id: BaseColorId
  name: string
  hex: string
}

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
  images: Record<BaseColorId, string>
  focus: string
  signal?: boolean
  fill: string
  echo: string
  rib: string
}

/** Garment body: black or white only. */
export const BASE_COLORS: BaseColor[] = [
  { id: 'white', name: 'White', hex: '#F5F5F5' },
  { id: 'black', name: 'Black', hex: '#0A0A0A' },
]

/** Back-print ink — 32 colors for Drop 001. */
export const PRINT_COLORS: PrintColor[] = [
  { id: 'ink', name: 'Ink', hex: '#050505' },
  { id: 'bone', name: 'Bone', hex: '#F4F1EA' },
  { id: 'ash', name: 'Ash', hex: '#B8B4AD' },
  { id: 'slate', name: 'Slate', hex: '#6E6A64' },
  { id: 'signal', name: 'Signal', hex: '#C8F000' },
  { id: 'ember', name: 'Ember', hex: '#E85D04' },
  { id: 'crimson', name: 'Crimson', hex: '#C1121F' },
  { id: 'rust', name: 'Rust', hex: '#9C2E1E' },
  { id: 'clay', name: 'Clay', hex: '#A47148' },
  { id: 'sand', name: 'Sand', hex: '#D6C3A3' },
  { id: 'olive', name: 'Olive', hex: '#5C6B3A' },
  { id: 'moss', name: 'Moss', hex: '#3F5E46' },
  { id: 'forest', name: 'Forest', hex: '#1F3D2B' },
  { id: 'teal', name: 'Teal', hex: '#1A6B63' },
  { id: 'aqua', name: 'Aqua', hex: '#3DB8A8' },
  { id: 'ice', name: 'Ice', hex: '#A8D5E5' },
  { id: 'sky', name: 'Sky', hex: '#4A90C8' },
  { id: 'navy', name: 'Navy', hex: '#1B2A4A' },
  { id: 'cobalt', name: 'Cobalt', hex: '#1E4DFF' },
  { id: 'indigo', name: 'Indigo', hex: '#2E1F6B' },
  { id: 'violet', name: 'Violet', hex: '#6B3FA0' },
  { id: 'lilac', name: 'Lilac', hex: '#C4A8E0' },
  { id: 'magenta', name: 'Magenta', hex: '#C2185B' },
  { id: 'rose', name: 'Rose', hex: '#E8A0B0' },
  { id: 'coral', name: 'Coral', hex: '#FF6B4A' },
  { id: 'amber', name: 'Amber', hex: '#F0A202' },
  { id: 'gold', name: 'Gold', hex: '#C9A227' },
  { id: 'bronze', name: 'Bronze', hex: '#8B6914' },
  { id: 'copper', name: 'Copper', hex: '#B87333' },
  { id: 'mint', name: 'Mint', hex: '#98D8C8' },
  { id: 'chartreuse', name: 'Chartreuse', hex: '#A8E010' },
  { id: 'blood', name: 'Blood', hex: '#6B0F1A' },
]

export const EDITION_SIZE = 100
export const DEFAULT_BASE: BaseColorId = 'white'
export const DEFAULT_PRINT = PRINT_COLORS[0]

export const TEE_PHOTO = '/print-detail.webp'
export const HERO_PHOTO = '/night-walk.webp'
export const STREET_PHOTO = '/night-frame.webp'
export const SKYLINE_PHOTO = '/night-skyline.webp'
export const TEE_ALT =
  'Back of a white T-shirt with the black DECENTRALIZED stacked-slice graphic.'
export const HERO_ALT =
  'Person from behind in a white DECENTRALIZED tee, walking at night.'
export const SKYLINE_ALT =
  'Person in a white DECENTRALIZED tee facing lights at night.'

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
  { label: 'Body', value: 'White or black' },
  { label: 'Print', value: '32 ink colors, stacked-slice back' },
  { label: 'Mark', value: 'IT logo, lower right' },
  { label: 'Edition', value: `${EDITION_SIZE} pieces + matching NFT` },
  { label: 'Care', value: 'Cold wash, inside out, hang dry' },
]

const hoodieSpecs = [
  { label: 'Cloth', value: '460 GSM heavyweight fleece' },
  { label: 'Fit', value: 'Boxy, rib cuff and hem' },
  { label: 'Body', value: 'White or black' },
  { label: 'Print', value: '32 ink colors, stacked-slice back' },
  { label: 'Mark', value: 'IT logo, lower right' },
  { label: 'Edition', value: `${EDITION_SIZE} pieces + matching NFT` },
  { label: 'Care', value: 'Cold wash, low tumble' },
]

/** Drop 001 lineup: Matrix Tee + Matrix Hoodie only. */
export const products: Product[] = [
  {
    id: 'matrix-tee',
    name: 'Matrix Tee',
    color: 'White / Black',
    price: 72,
    category: 'tees',
    family: 'matrix-tee',
    sku: '0x01',
    swatch: '#F5F5F5',
    status: `Edition ${EDITION_SIZE}`,
    low: true,
    blurb:
      'Matrix Tee. Stacked-slice DECENTRALIZED back print — pick the ink from 32 colors, body in white or black. IT mark sits lower right. Edition of 100, each piece ships with a matching NFT.',
    fitNote: 'Boxy fit. Dropped shoulder.',
    specs: teeSpecs,
    sizes: ['S', 'M', 'L', 'XL'],
    chart: 'tee',
    art: 'photo',
    image: '/print-detail.webp',
    images: {
      white: '/print-detail.webp',
      black: '/tee-black.webp',
    },
    focus: 'center 42%',
    fill: '#F5F5F5',
    echo: '#050505',
    rib: '#E4E4E4',
  },
  {
    id: 'matrix-hoodie',
    name: 'Matrix Hoodie',
    color: 'White / Black',
    price: 168,
    category: 'hoodies',
    family: 'matrix-hoodie',
    sku: '0x02',
    swatch: '#0A0A0A',
    status: `Edition ${EDITION_SIZE}`,
    low: true,
    blurb:
      'Matrix Hoodie. Same stacked-slice graphic on 460 GSM fleece — hood, rib cuffs, rib hem. Body white or black, 32 print inks, IT mark lower right. Edition of 100 with NFT.',
    fitNote: 'Boxy fit. Heavy fleece.',
    specs: hoodieSpecs,
    sizes: ['S', 'M', 'L', 'XL'],
    chart: 'hoodie',
    art: 'photo',
    image: '/hoodie-black.webp',
    images: {
      white: '/tee-ash.webp',
      black: '/hoodie-black.webp',
    },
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

export function getBaseColor(id: BaseColorId) {
  return BASE_COLORS.find((color) => color.id === id) ?? BASE_COLORS[0]
}

export function getPrintColor(id: string) {
  return PRINT_COLORS.find((color) => color.id === id) ?? DEFAULT_PRINT
}

export function formatPrice(amount: number) {
  return `$${amount}`
}

export function formatConfiguration(
  productName: string,
  base: BaseColor,
  print: PrintColor,
) {
  return `${productName} / ${base.name} body / ${print.name} print`
}
