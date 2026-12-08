import { defineStore } from 'pinia'
import { builder, readyCakes } from '@/config/builder'
import { estimate, type CakeConfig } from '@/lib/cake'

/**
 * Užsakymo būsena: arba paruoštas tortas, arba konstruktoriuje sukurtas.
 * Laikoma Pinia saugykloje, kad vėliau (programėlėje, krepšelyje) būtų ta pati logika.
 */
export const defaultConfig = (): CakeConfig => ({
  shape: 'round',
  diameter: 16,
  width: builder.square.defaultW,
  length: builder.square.defaultL,
  tiers: 1,
  layers: builder.defaultLayers,
  biscuit: builder.biscuits[0]!.id,
  cream: builder.creams[0]!.id,
  filling: builder.fillings[0]!.id,
  decoration: builder.decorations[0]!.id,
  inscription: '',
})

export const useOrderStore = defineStore('order', {
  state: () => ({
    /** 'custom' – konstruktorius, 'ready' – paruoštas tortas. */
    mode: 'custom' as 'custom' | 'ready',
    readyId: '' as string,
    config: defaultConfig(),
    date: '',
    name: '',
    phone: '',
    notes: '',
  }),
  getters: {
    readyCake: (s) => readyCakes.find((c) => c.id === s.readyId),
    estimate: (s) => estimate(s.config),
  },
  actions: {
    chooseReady(id: string) {
      const cake = readyCakes.find((c) => c.id === id)
      if (!cake) return
      this.mode = 'ready'
      this.readyId = id
      this.config = { ...defaultConfig(), ...cake.config }
    },
    startCustom() {
      if (this.mode === 'ready') this.config = defaultConfig()
      this.mode = 'custom'
      this.readyId = ''
    },
  },
})
