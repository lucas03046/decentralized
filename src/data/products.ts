export type Category = 'tees' | 'hoodies'
export type FilterId = 'all' | Category
export type ArtKind = 'tee' | 'hoodie'
export type ChartKind = 'tee' | 'hoodie'
export type BaseColorId = 'white' | 'black'
export type PrintColorId = 'black' | 'white' | 'blue'

export type PrintColor = {
  id: PrintColorId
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

/** Back-print inks: black, white, and the attached teal/blue. */
export const PRINT_COLORS: PrintColor[] = [
  { id: 'black', name: 'Black', hex: '#050505' },
  { id: 'blue', name: 'Blue', hex: '#60B0A8' },
  { id: 'white', name: 'White', hex: '#F5F5F5' },
]

export const EDITION_SIZE = 100
export const DEFAULT_BASE: BaseColorId = 'white'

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
  { label: 'Print', value: 'Black, white, or blue ink' },
  { label: 'Mark', value: 'IT logo, lower right' },
  { label: 'Edition', value: `${EDITION_SIZE} pieces + matching NFT` },
  { label: 'Care', value: 'Cold wash, inside out, hang dry' },
]

const hoodieSpecs = [
  { label: 'Cloth', value: '460 GSM heavyweight fleece' },
  { label: 'Fit', value: 'Boxy, rib cuff and hem' },
  { label: 'Body', value: 'White or black' },
  { label: 'Print', value: 'Black, white, or blue ink' },
  { label: 'Mark', value: 'IT logo, lower right' },
  { label: 'Edition', value: `${EDITION_SIZE} pieces + matching NFT` },
  { label: 'Care', value: 'Cold wash, low tumble' },
]

/** Drop 001 lineup: one Matrix Tee + one Matrix Hoodie. */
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
      'Matrix Tee. Stacked-slice DECENTRALIZED back print — body in white or black, print in black, white, or blue. IT mark sits lower right. Edition of 100, each piece ships with a matching NFT.',
    fitNote: 'Boxy fit. Dropped shoulder.',
    specs: teeSpecs,
    sizes: ['S', 'M', 'L', 'XL'],
    chart: 'tee',
    art: 'tee',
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
      'Matrix Hoodie. Same stacked-slice graphic on 460 GSM fleece. Body white or black, print black, white, or blue. IT mark lower right. Edition of 100 with NFT.',
    fitNote: 'Boxy fit. Heavy fleece.',
    specs: hoodieSpecs,
    sizes: ['S', 'M', 'L', 'XL'],
    chart: 'hoodie',
    art: 'hoodie',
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
  return PRINT_COLORS.find((color) => color.id === id) ?? PRINT_COLORS[0]
}

/** White body → no white print; black body → no black print. */
export function printColorsForBase(baseId: BaseColorId): PrintColor[] {
  return PRINT_COLORS.filter((color) => color.id !== baseId)
}

export function defaultPrintForBase(baseId: BaseColorId): PrintColor {
  const options = printColorsForBase(baseId)
  return options.find((color) => color.id === (baseId === 'white' ? 'black' : 'white')) ?? options[0]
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
