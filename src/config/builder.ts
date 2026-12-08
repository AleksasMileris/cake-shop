/**
 * ============================================================
 *  TORTŲ KONSTRUKTORIUS IR PARUOŠTI TORTAI
 *  Visi pasirinkimai, dydžiai ir kainos skaičiavimas vienoje vietoje.
 *
 *  ⚠ = reikia patikslinti su savininke (žr. DECISIONS.md).
 * ============================================================
 */

export type Shape = 'round' | 'square'

export type Option = { id: string; label: string; note?: string; color: string }

export const builder = {
  /** Torto su minimaliu papuošimu kaina (savininkė, 2026-11). */
  pricePerKg: 30,

  /** Apvalūs dydžiai pagal skersmenį. Bento turi fiksuotą kainą. */
  roundSizes: [
    { d: 12, label: 'Bento', note: '12 cm · ~0,5–0,6 kg', fixedPrice: 15 },
    { d: 16, label: '16 cm', note: 'apie 8–10 asmenų' },
    { d: 18, label: '18 cm', note: 'apie 12–14 asmenų' },
  ] as { d: number; label: string; note: string; fixedPrice?: number }[],

  /** Stačiakampis: matmenys renkami laisvai (cm). ⚠ ribos patikslinti */
  square: { min: 15, max: 50, defaultW: 20, defaultL: 30 },

  /** Biskvito sluoksnių skaičius. Kremo/įdaro sluoksnių visada vienu mažiau. */
  layerOptions: [3, 4],
  defaultLayers: 4,

  /** Biskvitai (savininkė). ⚠ ar yra ir „paplotėlių“ (plonų keptų lakštų) variantas? */
  biscuits: [
    { id: 'vanilla', label: 'Vanilinis', color: '#efd6a2' },
    { id: 'chocolate', label: 'Šokoladinis (kakavinis)', color: '#5b3b2b' },
    { id: 'poppy', label: 'Aguoninis', color: '#d3c6aa' },
  ] as Option[],

  /** Kremai (savininkė). */
  creams: [
    { id: 'creamcheese', label: 'Kreminio sūrio', color: '#fbf6ec' },
    { id: 'mascarpone', label: 'Maskarponės', color: '#f6edd6' },
    { id: 'nutella', label: 'Nutella', color: '#8a5a3c' },
    { id: 'biscoff', label: 'Biscoff', color: '#c7894f' },
    { id: 'banana', label: 'Bananinis', color: '#f1df9c' },
    { id: 'ganache', label: 'Šokoladinis ganašas', color: '#3d2a20' },
  ] as Option[],

  /** Įdarai tarp kremo. ⚠ PAVYZDINIAI – savininkė dar nepatvirtino sąrašo. */
  fillings: [
    { id: 'none', label: 'Be įdaro', note: 'tik kremas', color: '' },
    { id: 'strawberry', label: 'Braškių', color: '#cf4d5b' },
    { id: 'raspberry', label: 'Aviečių', color: '#a92f4e' },
    { id: 'forest', label: 'Miško uogų', color: '#5a2c4b' },
    { id: 'caramel', label: 'Karamelės', color: '#c48638' },
  ] as Option[],

  /** Papuošimas. `extra` = papildoma kaina eurais [nuo, iki]. */
  decorations: [
    { id: 'minimal', label: 'Minimalus', note: 'įskaičiuota į kainą', extra: [0, 0] },
    { id: 'figures', label: 'Figūrėlės', note: '+5–10 €', extra: [5, 10] },
    { id: 'photo', label: 'Foto aplikacija', note: '+5–10 €', extra: [5, 10] },
  ] as { id: string; label: string; note: string; extra: [number, number] }[],

  /** Kiek dienų iš anksto galima rinktis datą. */
  leadDays: 4,

  /**
   * Svorio skaičiavimas (apytikslis): biskvito sluoksnis ~2 cm, kremo ~1 cm,
   * aptepimas ~0,5 cm, tankis ~0,65 g/cm³. Patikrinta: 16 cm, 4 sluoksniai ≈ 1,5 kg;
   * bento 12 cm, 3 sluoksniai ≈ 0,6 kg (sutampa su savininkės nurodytu 500–600 g).
   */
  physics: { biscuitCm: 2, creamCm: 1, coatCm: 0.5, density: 0.65, gramsPerServing: 150 },

  /** Antras aukštas: kiek cm mažesnis už apatinį (skersmuo ar kraštinės). */
  secondTierShrinkCm: 6,
}

/**
 * Paruošti tortai, kuriuos galima užsakyti vienu paspaudimu.
 * ⚠ PAVYZDINIAI: pavadinimus, nuotraukas ir sudėtį pakeiskite tikrais.
 * Kaina skaičiuojama automatiškai iš sudėties.
 */
export type ReadyCake = {
  id: string
  name: string
  desc: string
  image: string
  config: {
    shape: Shape
    diameter: number
    tiers: 1 | 2
    layers: number
    biscuit: string
    cream: string
    filling: string
    decoration: string
  }
}

export const readyCakes: ReadyCake[] = [
  {
    id: 'balta-elegancija',
    name: 'Balta elegancija',
    desc: 'Vanilinis biskvitas, maskarponės kremas, braškės',
    image: '/gallery/1.jpg',
    config: {
      shape: 'round',
      diameter: 18,
      tiers: 1,
      layers: 4,
      biscuit: 'vanilla',
      cream: 'mascarpone',
      filling: 'strawberry',
      decoration: 'minimal',
    },
  },
  {
    id: 'misko-uogos',
    name: 'Miško uogos',
    desc: 'Šokoladinis biskvitas, kreminio sūrio kremas, miško uogos',
    image: '/gallery/3.jpg',
    config: {
      shape: 'round',
      diameter: 16,
      tiers: 1,
      layers: 4,
      biscuit: 'chocolate',
      cream: 'creamcheese',
      filling: 'forest',
      decoration: 'minimal',
    },
  },
  {
    id: 'dviaukstis',
    name: 'Dviaukštis šventinis',
    desc: 'Vanilinis biskvitas, kreminio sūrio kremas, avietės',
    image: '/gallery/4.jpg',
    config: {
      shape: 'round',
      diameter: 18,
      tiers: 2,
      layers: 4,
      biscuit: 'vanilla',
      cream: 'creamcheese',
      filling: 'raspberry',
      decoration: 'minimal',
    },
  },
  {
    id: 'bento-meskiukas',
    name: 'Bento su piešiniu',
    desc: 'Mažas tortukas dėžutėje su užrašu ar piešiniu',
    image: '/gallery/2.jpg',
    config: {
      shape: 'round',
      diameter: 12,
      tiers: 1,
      layers: 3,
      biscuit: 'vanilla',
      cream: 'creamcheese',
      filling: 'none',
      decoration: 'minimal',
    },
  },
]
