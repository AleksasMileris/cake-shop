import { builder, type ReadyCake, type Shape } from '@/config/builder'

/**
 * Vieno aukšto sluoksniai iš apačios į viršų.
 * `biscuits[i]` – i-tasis biskvitas, `fillings[i]` – įdaras virš jo. '' = dar nepasirinkta.
 */
export type TierStack = { biscuits: string[]; fillings: string[] }

/** Visa torto sudėtis, kurią renkasi klientas. */
export type CakeConfig = {
  shape: Shape
  /** Apvalaus torto skersmuo, cm. */
  diameter: number
  /** Stačiakampio torto plotis ir ilgis, cm. */
  width: number
  length: number
  tiers: 1 | 2
  /** Biskvito sluoksnių skaičius viename aukšte; įdaro sluoksnių vienu mažiau. */
  layers: number
  /** Aukštų sluoksniai: [0] apatinis, [1] viršutinis. */
  stack: TierStack[]
  decoration: string
  inscription: string
}

export type TierSize = { shape: Shape; d: number; w: number; l: number; heightCm: number }

export type Estimate = {
  tiers: TierSize[]
  heightCm: number
  kg: number
  /** Asmenų skaičius: [didesnės porcijos (200 g), mažesnės porcijos (150 g)]. */
  servings: [number, number]
  priceMin: number
  priceMax: number
  isBento: boolean
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** Tuščias (arba vienodai užpildytas) aukštas su nurodytu sluoksnių skaičiumi. */
export function makeTier(layers: number, biscuit = '', filling = ''): TierStack {
  return {
    biscuits: Array.from({ length: layers }, () => biscuit),
    fillings: Array.from({ length: layers - 1 }, () => filling),
  }
}

/** Pritaiko sluoksnių ir aukštų skaičių, išsaugodamas jau pasirinktus skonius. */
export function resizeStack(stack: TierStack[], tiers: number, layers: number): TierStack[] {
  return Array.from({ length: tiers }, (_, t) => {
    const old = stack[t] ?? makeTier(layers)
    return {
      biscuits: Array.from({ length: layers }, (_, i) => old.biscuits[i] ?? ''),
      fillings: Array.from({ length: layers - 1 }, (_, i) => old.fillings[i] ?? ''),
    }
  })
}

/** Paruošto torto sudėtis kaip konstruktoriaus konfigūracija. */
export function configFromReady(cake: ReadyCake): CakeConfig {
  return {
    shape: cake.shape,
    diameter: cake.diameter,
    width: 20,
    length: 30,
    tiers: cake.tiers,
    layers: cake.layers,
    stack: Array.from({ length: cake.tiers }, () =>
      makeTier(cake.layers, cake.biscuit, cake.filling),
    ),
    decoration: cake.decoration,
    inscription: '',
  }
}

/** Ar visi sluoksniai visuose aukštuose pasirinkti. */
export function stackComplete(c: CakeConfig) {
  return c.stack.every((t) => t.biscuits.every(Boolean) && t.fillings.every(Boolean))
}

/** Bento: mažiausias apvalus dydis su fiksuota kaina. */
export function isBento(c: Pick<CakeConfig, 'shape' | 'diameter'>) {
  const size = builder.roundSizes.find((s) => s.d === c.diameter)
  return c.shape === 'round' && size?.fixedPrice !== undefined
}

/**
 * Ar galimi du aukštai (D43): Bento – ne; stačiakampis – tik jei trumpesnė kraštinė
 * ne mažesnė nei `builder.square.minTwoTierSide` (mažiems viršutinis aukštas nesutilptų).
 */
export function canHaveTwoTiers(c: Pick<CakeConfig, 'shape' | 'diameter' | 'width' | 'length'>) {
  if (isBento(c)) return false
  if (c.shape === 'square') return Math.min(c.width, c.length) >= builder.square.minTwoTierSide
  return true
}

/** Kodėl du aukštai negalimi (rodoma po plytele), arba tuščia. */
export function twoTierBlockedReason(
  c: Pick<CakeConfig, 'shape' | 'diameter' | 'width' | 'length'>,
) {
  if (isBento(c)) return 'bento būna tik vieno aukšto'
  if (!canHaveTwoTiers(c)) return `tik kai abi kraštinės bent ${builder.square.minTwoTierSide} cm`
  return ''
}

/** Vieno aukšto aukštis pagal sluoksnių skaičių. */
export function tierHeight(layers: number) {
  const p = builder.physics
  return layers * p.biscuitCm + (layers - 1) * p.creamCm + p.coatCm
}

/** Aukštų matmenys: apatinis pagal pasirinkimą, viršutinis mažesnis. */
export function tierSizes(c: CakeConfig): TierSize[] {
  const h = tierHeight(c.layers)
  const bottom: TierSize = { shape: c.shape, d: c.diameter, w: c.width, l: c.length, heightCm: h }
  if (c.tiers === 1 || !canHaveTwoTiers(c)) return [bottom]
  const s = builder.secondTierShrinkCm
  const top: TierSize = {
    shape: c.shape,
    d: Math.max(10, c.diameter - s),
    w: Math.max(10, c.width - s),
    l: Math.max(10, c.length - s),
    heightCm: h,
  }
  return [bottom, top]
}

/** Apytikslis svoris, porcijos ir kaina. */
export function estimate(c: CakeConfig): Estimate {
  const p = builder.physics
  const tiers = tierSizes(c)
  const grams = tiers.reduce((sum, t) => {
    const area = t.shape === 'round' ? Math.PI * (t.d / 2) ** 2 : t.w * t.l
    return sum + area * t.heightCm * p.density
  }, 0)
  const kg = round1(grams / 1000)
  const deco = builder.decorations.find((d) => d.id === c.decoration)?.extra ?? [0, 0]
  const bento = isBento(c)
  const base = bento
    ? (builder.roundSizes.find((s) => s.d === c.diameter)?.fixedPrice ?? 0)
    : Math.round(kg * builder.pricePerKg)
  return {
    tiers,
    heightCm: round1(tiers.reduce((s, t) => s + t.heightCm, 0)),
    kg,
    servings: [
      Math.max(1, Math.round(grams / builder.servingGrams.max)),
      Math.max(1, Math.round(grams / builder.servingGrams.min)),
    ],
    priceMin: base + deco[0],
    priceMax: base + deco[1],
    isBento: bento,
  }
}

/**
 * Ką galima rodyti klientui: Bento (fiksuota kaina) visada, kitus tik jei `builder.showEstimate`.
 * `null` – kainos ir svorio nerodome, kainą patvirtina savininkė.
 */
export function shownEstimate(e: Estimate): { price: string; weight: string } | null {
  if (!e.isBento && !builder.showEstimate) return null
  // Žinomas savininkės svoris (pvz. Bento) turi pirmenybę prieš skaičiavimą.
  const known = e.isBento
    ? builder.roundSizes.find((s) => s.d === e.tiers[0]?.d)?.weight
    : undefined
  return {
    price: formatPrice(e.priceMin, e.priceMax),
    weight: known ?? `${formatKg(e.kg)} · ${formatServings(e.servings)}`,
  }
}

/** Tekstas, kai kaina nerodoma. */
export const PRICE_ON_REQUEST = 'Kainą patvirtinsime susisiekę'

export const formatKg = (kg: number) => `${kg.toFixed(1).replace('.', ',')} kg`
export const formatServings = ([a, b]: [number, number]) =>
  a === b ? `~${a} asm.` : `${a}–${b} asm.`
export const formatPrice = (min: number, max: number) =>
  min === max ? `${min} €` : `${min}–${max} €`

export const biscuitLabel = (id: string) => builder.biscuits.find((o) => o.id === id)?.label ?? '—'
export const fillingLabel = (id: string) => builder.fillings.find((o) => o.id === id)?.label ?? '—'

/** Sąrašas be pasikartojimų: „Vanilinis“ arba „Vanilinis / Šokoladinis / Vanilinis“ (iš apačios). */
function layerList(ids: string[], label: (id: string) => string) {
  const unique = new Set(ids)
  return unique.size === 1 ? label(ids[0]!) : ids.map(label).join(' / ')
}

/** Torto aprašymas eilutėmis: santraukai ir žinutei savininkei. */
export function describe(c: CakeConfig): [string, string][] {
  const e = estimate(c)
  const size =
    c.shape === 'round'
      ? e.isBento
        ? 'Bento, 12 cm'
        : `Apvalus, ${c.diameter} cm`
      : `Stačiakampis, ${c.width} × ${c.length} cm`
  const rows: [string, string][] = [
    ['Forma ir dydis', size],
    ['Aukštai', e.tiers.length === 2 ? `2 (viršutinis ${sizeText(e.tiers[1]!)})` : '1'],
    [
      'Sluoksniai',
      `${c.layers} biskvito, ${c.layers - 1} įdaro${e.tiers.length === 2 ? ' kiekviename aukšte' : ''}`,
    ],
  ]
  const names = e.tiers.length === 2 ? ['Apatinis', 'Viršutinis'] : ['']
  c.stack.slice(0, e.tiers.length).forEach((t, i) => {
    const prefix = names[i] ? `${names[i]}: ` : ''
    rows.push([
      `${prefix}biskvitai`.replace(/^./, (s) => s.toUpperCase()),
      layerList(t.biscuits, biscuitLabel),
    ])
    rows.push([
      `${prefix}įdarai`.replace(/^./, (s) => s.toUpperCase()),
      layerList(t.fillings, fillingLabel),
    ])
  })
  rows.push(['Papuošimas', builder.decorations.find((d) => d.id === c.decoration)?.label ?? '—'])
  if (c.inscription.trim()) rows.push(['Užrašas', `„${c.inscription.trim()}“`])
  return rows
}

function sizeText(t: TierSize) {
  return t.shape === 'round' ? `${t.d} cm` : `${t.w} × ${t.l} cm`
}
