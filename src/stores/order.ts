import { defineStore } from 'pinia'
import { builder, readyCakes } from '@/config/builder'
import { configFromReady, estimate, makeTier, stackComplete, type CakeConfig } from '@/lib/cake'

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
  sizeW: false,
  sizeL: false,
  tiers: false,
  layers: false,
})

export const useOrderStore = defineStore('order', {
  state: () => ({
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
  }),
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
