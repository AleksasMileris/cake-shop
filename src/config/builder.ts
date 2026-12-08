/**
 * ============================================================
 *  TORTŲ KONSTRUKTORIUS IR PARUOŠTI TORTAI
 *  Visi pasirinkimai, dydžiai ir kainos skaičiavimas vienoje vietoje.
 *
 *  ⚠ = reikia patikslinti su savininke (žr. DECISIONS.md).
 * ============================================================
 */

export type Shape = 'round' | 'square'

export type Option = { id: string; label: string; note?: string; color: string; group?: string }

export const builder = {
  /** Torto su minimaliu papuošimu kaina (savininkė, 2026-11). */
  pricePerKg: 30,

  /**
   * Ar rodyti apskaičiuotą svorį ir kainą (išskyrus Bento, kurio kaina fiksuota).
   * false – kol savininkė neatsiuntė lentelės „dydis → svoris“ (D42). Svoris dabar tik spėjamas
   * pagal tūrį, o netiksli kaina gali atbaidyti klientus.
   */
  showEstimate: false,

  /** Apvalūs dydžiai pagal skersmenį. Bento turi fiksuotą kainą. */
  roundSizes: [
    {
      d: 12,
      label: 'Bento',
      note: '12 cm · ~0,5–0,6 kg',
      fixedPrice: 15,
      weight: '~0,5–0,6 kg · 3–4 asm.',
    },
    { d: 16, label: '16 cm', note: 'apie 8–10 asmenų' },
    { d: 18, label: '18 cm', note: 'apie 10–13 asmenų' },
  ] as { d: number; label: string; note: string; fixedPrice?: number; weight?: string }[],

  /**
   * Stačiakampis: pirmiausia standartiniai dydžiai, po jais „Kitas dydis“
   * (plotis ir ilgis iš greitų mygtukų arba įrašomi, iki 50 cm).
   * ⚠ standartiniai dydžiai PAVYZDINIAI – patikslinti su savininke.
   */
  square: {
    min: 10,
    max: 50,
    /** Du aukštai galimi tik jei trumpesnė kraštinė bent tiek cm (D43). Mažesniems – vienas. */
    minTwoTierSide: 20,
    standard: [
      { w: 10, l: 15 },
      { w: 15, l: 15 },
      { w: 20, l: 30 },
      { w: 25, l: 35 },
      { w: 30, l: 40 },
    ],
    presets: [10, 15, 20, 25, 30, 35, 40, 45, 50],
  },

  /** Biskvito sluoksnių skaičius viename aukšte. Įdaro sluoksnių visada vienu mažiau. */
  layerOptions: [3, 4],
  defaultLayers: 4,

  /** Biskvitai (savininkė). ⚠ ar yra ir „paplotėlių“ (plonų keptų lakštų) variantas? */
  biscuits: [
    { id: 'vanilla', label: 'Vanilinis', color: '#efd6a2' },
    { id: 'chocolate', label: 'Šokoladinis', color: '#5b3b2b' },
    { id: 'poppy', label: 'Aguoninis', color: '#d3c6aa' },
  ] as Option[],

  /**
   * Įdarai tarp biskvitų: kremai (savininkė) ir vaisių/uogų įdarai.
   * Kiekvienam sluoksniui renkamas vienas.
   */
  fillings: [
    { id: 'creamcheese', label: 'Kreminio sūrio', color: '#fbf6ec', group: 'Kremai' },
    { id: 'mascarpone', label: 'Maskarponės', color: '#f6edd6', group: 'Kremai' },
    { id: 'nutella', label: 'Nutella', color: '#8a5a3c', group: 'Kremai' },
    { id: 'biscoff', label: 'Biscoff', color: '#c7894f', group: 'Kremai' },
    { id: 'banana', label: 'Bananinis', color: '#f1df9c', group: 'Kremai' },
    { id: 'ganache', label: 'Šokoladinis ganašas', color: '#3d2a20', group: 'Kremai' },
    // ⚠ PAVYZDINIAI – savininkė dar nepatvirtino vaisių/uogų įdarų sąrašo
    { id: 'mango', label: 'Mangų', color: '#f2b33d', group: 'Vaisiai ir uogos' },
    { id: 'strawberry', label: 'Braškių', color: '#cf4d5b', group: 'Vaisiai ir uogos' },
    { id: 'raspberry', label: 'Aviečių', color: '#a92f4e', group: 'Vaisiai ir uogos' },
    { id: 'forest', label: 'Miško uogų', color: '#5a2c4b', group: 'Vaisiai ir uogos' },
    { id: 'caramel', label: 'Karamelės', color: '#c48638', group: 'Vaisiai ir uogos' },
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
   * Svorio skaičiavimas (apytikslis): biskvito sluoksnis ~2 cm, įdaro ~1 cm,
   * aptepimas ~0,5 cm, tankis ~0,65 g/cm³. Patikrinta: 16 cm, 4 sluoksniai ≈ 1,5 kg;
   * bento 12 cm, 3 sluoksniai ≈ 0,6 kg (sutampa su savininkės nurodytu 500–600 g).
   */
  physics: { biscuitCm: 2, creamCm: 1, coatCm: 0.5, density: 0.65 },

  /** Porcija vienam asmeniui, g: 200 g – standartas, 150 g – mažesnė. Rodoma kaip intervalas. */
  servingGrams: { min: 150, max: 200 },

  /** Antras aukštas: kiek cm mažesnis už apatinį (skersmuo ar kraštinės). */
  secondTierShrinkCm: 6,
}

/**
 * Paruošti tortai, kuriuos galima užsakyti vienu paspaudimu.
 * ⚠ PAVYZDINIAI: pavadinimus, nuotraukas ir sudėtį pakeiskite tikrais.
 * Kaina skaičiuojama automatiškai iš sudėties. Visi sluoksniai vienodi.
 */
export type ReadyCake = {
  id: string
  name: string
  desc: string
  image: string
  shape: Shape
  diameter: number
  tiers: 1 | 2
  layers: number
  biscuit: string
  filling: string
  decoration: string
}

export const readyCakes: ReadyCake[] = [
  {
    id: 'balta-elegancija',
    name: 'Balta elegancija',
    desc: 'Vanilinis biskvitas, maskarponės kremas',
    image: '/gallery/1.jpg',
    shape: 'round',
    diameter: 18,
    tiers: 1,
    layers: 4,
    biscuit: 'vanilla',
    filling: 'mascarpone',
    decoration: 'minimal',
  },
  {
    id: 'misko-uogos',
    name: 'Miško uogos',
    desc: 'Šokoladinis biskvitas, miško uogų įdaras',
    image: '/gallery/3.jpg',
    shape: 'round',
    diameter: 16,
    tiers: 1,
    layers: 4,
    biscuit: 'chocolate',
    filling: 'forest',
    decoration: 'minimal',
  },
  {
    id: 'dviaukstis',
    name: 'Dviaukštis šventinis',
    desc: 'Vanilinis biskvitas, kreminio sūrio kremas',
    image: '/gallery/4.jpg',
    shape: 'round',
    diameter: 18,
    tiers: 2,
    layers: 4,
    biscuit: 'vanilla',
    filling: 'creamcheese',
    decoration: 'minimal',
  },
  {
    id: 'bento-piesinys',
    name: 'Bento su piešiniu',
    desc: 'Mažas tortukas dėžutėje su užrašu ar piešiniu',
    image: '/gallery/2.jpg',
    shape: 'round',
    diameter: 12,
    tiers: 1,
    layers: 3,
    biscuit: 'vanilla',
    filling: 'creamcheese',
    decoration: 'minimal',
  },
]
