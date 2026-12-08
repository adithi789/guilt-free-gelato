// =============================================================
// All of the shop's information and menu lives in this one file.
// Change something here and the whole site updates.
// =============================================================

export const SHOP = {
  name: 'Guilt Free Gelato',
  // The shop's Google Maps listing (used for every "directions" link)
  mapsUrl: 'https://share.google/fQO2IpFoYnjCcCKdD',
  // TODO: Put the email address that should receive contact form messages here, e.g. 'name@gmail.com'.
  // The first message sends a one-time "activate" email from FormSubmit to that address: click it once.
  // While this is empty, the form still checks everything but only shows a thank-you message.
  formEmail: '',
}

// TODO: Opening hours. Days go from 0 (Sunday) to 6 (Saturday).
// Use 24-hour time ("22:00" = 10 pm). Use null for a day the shop is closed.
export const HOURS: Record<number, { open: string; close: string } | null> = {
  0: { open: '11:00', close: '22:00' },
  1: { open: '11:00', close: '22:00' },
  2: { open: '11:00', close: '22:00' },
  3: { open: '11:00', close: '22:00' },
  4: { open: '11:00', close: '22:00' },
  5: { open: '11:00', close: '22:00' },
  6: { open: '11:00', close: '22:00' },
}

export type Flavor = {
  id: string
  name: string
  note: string
  tag: string
  color: string
  accent: string
  premium?: boolean
  // TODO: Confirm allergens with the shop before publishing.
  contains: string[]
  // Which slice of /real-flavor-lineup.png shows this flavour (0 = first)
  photoIndex: number
}

export const flavors: Flavor[] = [
  {
    id: 'chocolate',
    name: 'Chocolate',
    note: 'Deep cacao, smooth & fudgy',
    tag: 'classic',
    color: '#56382F',
    accent: '#8B6254',
    contains: ['milk'],
    photoIndex: 0,
  },
  {
    id: 'tiramisu',
    name: 'Tiramisu',
    note: 'Coffee, mascarpone & cacao',
    tag: 'must try',
    color: '#A77A53',
    accent: '#D6B894',
    contains: ['milk', 'coffee'],
    photoIndex: 1,
  },
  {
    id: 'vanilla',
    name: 'Vanilla Bean',
    note: 'Real vanilla, creamy & fragrant',
    tag: 'classic',
    color: '#E8D9B4',
    accent: '#FAF1D8',
    contains: ['milk'],
    photoIndex: 2,
  },
  {
    id: 'pistachio',
    name: 'Crema Pistachio',
    note: 'Roasted pistachio, rich & nutty',
    tag: 'premium',
    color: '#87915A',
    accent: '#C7C78A',
    premium: true,
    contains: ['milk', 'nuts'],
    photoIndex: 3,
  },
  {
    id: 'berry',
    name: 'Berry Mix',
    note: 'Bright mixed berries, sweet & tart',
    tag: 'fruit favorite',
    color: '#B95F5B',
    accent: '#E8AAA2',
    contains: ['milk'],
    photoIndex: 4,
  },
]

export const flavorFilters: { id: string; label: string; test: (flavor: Flavor) => boolean }[] = [
  { id: 'all', label: 'All flavours', test: () => true },
  { id: 'nut-free', label: 'Nut-free', test: (f) => !f.contains.includes('nuts') },
  { id: 'coffee-free', label: 'Coffee-free', test: (f) => !f.contains.includes('coffee') },
]

export type ScoopSize = {
  id: string
  name: string
  detail: string
  maxFlavours: number
  qty: string
  protein: string
  calories: string
  price: number
}

export const scoopSizes: ScoopSize[] = [
  { id: 'small', name: 'Small', detail: '1 flavour', maxFlavours: 1, qty: '>70g', protein: '5g', calories: '115', price: 130 },
  { id: 'snack', name: 'Snack', detail: '1–2 flavours', maxFlavours: 2, qty: '>140g', protein: '10g', calories: '230', price: 240 },
  { id: 'meal', name: 'Meal', detail: '1–3 flavours', maxFlavours: 3, qty: '>190g', protein: '13g', calories: '320', price: 310 },
]

// Extra charges, in rupees
export const EXTRAS = {
  premiumFlavour: 25,
  waffleCone: 25,
}

export type MenuItem = { id: string; name: string; description?: string; price: number; favorite?: boolean }

export const desserts: MenuItem[] = [
  { id: 'cookies', name: 'Cookies', description: 'Golden, chewy, baked today', price: 130 },
  { id: 'brownie', name: 'Brownie', description: 'Dark, fudgy & deeply chocolatey', price: 150 },
  { id: 'tres-leches', name: 'Tres Leches', description: 'Soft, milky, cloud-like cake', price: 260 },
  { id: 'chocolate-cake', name: 'Chocolate Cake', description: 'Rich cacao with a tender crumb', price: 220 },
]

export const combos: MenuItem[] = [
  { id: 'cookie-gelato', name: 'Cookie + Gelato', description: 'A warm hug with a cold heart', price: 260 },
  { id: 'brownie-gelato', name: 'Brownie + Gelato', description: 'Fudgy, melty, truly irresistible', price: 280, favorite: true },
  { id: 'cake-gelato', name: 'Chocolate Cake + Gelato', description: 'For very serious cravings', price: 350 },
]

export const coffees: MenuItem[] = [
  { id: 'cappuccino', name: 'Cappuccino', description: 'Velvety foam, happy mornings', price: 80 },
  { id: 'mocha', name: 'Mocha', description: 'Espresso meets silky chocolate', price: 150 },
  { id: 'black-coffee', name: 'Black Coffee', description: 'Bold, clean & beautifully simple', price: 150 },
]

// Drinks where the customer picks one gelato flavour
export type Special = { id: string; name: string; price: number; flavourIds: string[] }

export const affogato: Special = {
  id: 'affogato',
  name: 'Affogato',
  price: 240,
  flavourIds: ['chocolate', 'tiramisu', 'vanilla', 'pistachio'],
}

export const sodaFloat: Special = {
  id: 'float',
  name: 'Pre-biotic Soda Float',
  price: 260,
  flavourIds: ['tiramisu', 'vanilla', 'pistachio', 'berry'],
}

export function findFlavor(id: string): Flavor | undefined {
  return flavors.find((flavor) => flavor.id === id)
}
