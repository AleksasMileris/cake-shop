import { builder, type Shape } from '@/config/builder'

/** Visa torto sudėtis, kurią renkasi klientas. */
export type CakeConfig = {
  shape: Shape
  /** Apvalaus torto skersmuo, cm. */
  diameter: number
  /** Stačiakampio torto plotis ir ilgis, cm. */
  width: number
  length: number
  tiers: 1 | 2
  /** Biskvito sluoksnių skaičius; kremo sluoksnių yra vienu mažiau. */
  layers: number
  biscuit: string
  cream: string
  filling: string
  decoration: string
  inscription: string
}

export type TierSize = { shape: Shape; d: number; w: number; l: number; heightCm: number }

export type Estimate = {
  tiers: TierSize[]
  heightCm: number
  kg: number
  servings: number
  priceMin: number
  priceMax: number
  isBento: boolean
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** Bento: mažiausias apvalus dydis su fiksuota kaina. */
export function isBento(c: Pick<CakeConfig, 'shape' | 'diameter'>) {
  const size = builder.roundSizes.find((s) => s.d === c.diameter)
  return c.shape === 'round' && size?.fixedPrice !== undefined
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
  if (c.tiers === 1 || isBento(c)) return [bottom]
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
    servings: Math.max(1, Math.round(grams / p.gramsPerServing)),
    priceMin: base + deco[0],
    priceMax: base + deco[1],
    isBento: bento,
  }
}

export const formatKg = (kg: number) => `${kg.toFixed(1).replace('.', ',')} kg`
export const formatPrice = (min: number, max: number) =>
  min === max ? `${min} €` : `${min}–${max} €`

const label = (list: { id: string; label: string }[], id: string) =>
  list.find((o) => o.id === id)?.label ?? id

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
    ['Aukštai', e.tiers.length === 2 ? `2 (viršutinis ${describeTop(e.tiers[1]!)})` : '1'],
    ['Sluoksniai', `${c.layers} biskvito, ${c.layers - 1} kremo`],
    ['Biskvitas', label(builder.biscuits, c.biscuit)],
    ['Kremas', label(builder.creams, c.cream)],
    ['Įdaras', label(builder.fillings, c.filling)],
    ['Papuošimas', label(builder.decorations, c.decoration)],
  ]
  if (c.inscription.trim()) rows.push(['Užrašas', `„${c.inscription.trim()}“`])
  return rows
}

function describeTop(t: TierSize) {
  return t.shape === 'round' ? `${t.d} cm` : `${t.w} × ${t.l} cm`
}
