import { defineStore } from 'pinia'
import { builder, readyCakes } from '@/config/builder'
import {
  configFromReady,
  estimate,
  makeTier,
  resizeStack,
  stackComplete,
  type CakeConfig,
} from '@/lib/cake'

/**
 * Užsakymo būsena: arba paruoštas tortas, arba konstruktoriuje sukurtas.
 * Laikoma Pinia saugykloje, kad vėliau (programėlėje, krepšelyje) būtų ta pati logika.
 */
export const defaultConfig = (): CakeConfig => ({
  shape: 'round',
  diameter: 16,
  width: 20,
  length: 30,
  tiers: 1,
  layers: builder.defaultLayers,
  stack: [makeTier(builder.defaultLayers)],
  decoration: '',
  inscription: '',
})

/** Konstruktoriaus žingsniai eilės tvarka. Kitas atsirakina tik baigus ankstesnį. */
export const STEPS = ['shape', 'size', 'tiers', 'layers', 'flavors', 'decoration'] as const
export type Step = (typeof STEPS)[number]

const freshDone = () => ({
  shape: false,
  sizeRound: false,
  /** Stačiakampis: pasirinktas „Kitas dydis“ (rodomas plotis × ilgis rinkiklis). */
  sizeCustom: false,
  sizeW: false,
  sizeL: false,
  tiers: false,
  layers: false,
})

const freshState = () => ({
  /** 'custom' – konstruktorius, 'ready' – paruoštas tortas. */
  mode: 'custom' as 'custom' | 'ready',
  readyId: '' as string,
  config: defaultConfig(),
  /** Kuriuos žingsnius klientas jau pasirinko konstruktoriuje. */
  done: freshDone(),
  date: '',
  name: '',
  phone: '',
  notes: '',
})
type OrderState = ReturnType<typeof freshState>

/*
 * Pasirinkimai saugomi naršyklėje (localStorage), kad neišnyktų perkrovus puslapį
 * ar perėjus į kitą skirtuką. Jei saugykla neprieinama, viskas veikia ir be jos.
 */
const STORAGE_KEY = 'saldi-akimirka-uzsakymas-v1'

function loadSaved(): OrderState {
  const base = freshState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const s = JSON.parse(raw) as Partial<OrderState>
    const config = { ...base.config, ...s.config }
    const tiers = config.tiers === 2 ? 2 : 1
    const layers = builder.layerOptions.includes(config.layers)
      ? config.layers
      : builder.defaultLayers
    config.stack = resizeStack(Array.isArray(config.stack) ? config.stack : [], tiers, layers)
    return {
      ...base,
      ...s,
      mode: s.mode === 'ready' ? 'ready' : 'custom',
      config: { ...config, tiers, layers },
      done: { ...base.done, ...s.done },
    }
  } catch {
    return base
  }
}

/** Įrašo būseną kaskart jai pasikeitus. Kviečiama vieną kartą main.ts. */
export function persistOrder(store: ReturnType<typeof useOrderStore>) {
  store.$subscribe(
    (_mutation, state) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      } catch {
        /* privatus režimas ar pilna saugykla: tiesiog nesaugome */
      }
    },
    { detached: true },
  )
}

export const useOrderStore = defineStore('order', {
  state: loadSaved,
  getters: {
    readyCake: (s) => readyCakes.find((c) => c.id === s.readyId),
    estimate: (s) => estimate(s.config),
    /** Ar žingsnis baigtas. */
    stepDone(s) {
      return (step: Step): boolean => {
        switch (step) {
          case 'shape':
            return s.done.shape
          case 'size':
            return s.config.shape === 'round' ? s.done.sizeRound : s.done.sizeW && s.done.sizeL
          case 'tiers':
            return s.done.tiers
          case 'layers':
            return s.done.layers
          case 'flavors':
            return stackComplete(s.config)
          case 'decoration':
            return s.config.decoration !== ''
        }
      }
    },
  },
  actions: {
    /** Ar žingsnis atrakintas (visi ankstesni baigti). */
    unlocked(step: Step) {
      const i = STEPS.indexOf(step)
      return STEPS.slice(0, i).every((s) => this.stepDone(s))
    },
    allDone() {
      return STEPS.every((s) => this.stepDone(s))
    },
    chooseReady(id: string) {
      const cake = readyCakes.find((c) => c.id === id)
      if (!cake) return
      this.mode = 'ready'
      this.readyId = id
      this.config = configFromReady(cake)
    },
    /**
     * „Išvalyti pasirinkimus“: konstruktorius pradedamas iš naujo.
     * Objektas keičiamas vietoje, kad puslapiai, laikantys nuorodą į `config`, matytų pokytį.
     */
    resetBuilder() {
      Object.assign(this.config, defaultConfig())
      Object.assign(this.done, freshDone())
    },
    startCustom() {
      if (this.mode === 'ready') {
        this.config = defaultConfig()
        this.done = freshDone()
      }
      this.mode = 'custom'
      this.readyId = ''
    },
  },
})
