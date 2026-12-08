<script setup lang="ts">
import { computed } from 'vue'
import { builder } from '@/config/builder'
import { estimate, type CakeConfig } from '@/lib/cake'

/**
 * Torto pjūvis iš šono: aukštai, biskvito ir kremo sluoksniai, įdaras.
 * Mastelis tikras (cm), kad būtų matyti dydžių skirtumai. Be animacijų.
 */
const props = defineProps<{ config: CakeConfig }>()

const W = 300
const BASE = 196
const MAX_W = 250
const MAX_H = 150

const colorOf = (list: { id: string; color: string }[], id: string, fallback: string) =>
  list.find((o) => o.id === id)?.color || fallback

const drawing = computed(() => {
  const c = props.config
  const e = estimate(c)
  const p = builder.physics
  const widthCm = (t: (typeof e.tiers)[number]) => (t.shape === 'round' ? t.d : t.l)
  const scale = Math.min(MAX_W / widthCm(e.tiers[0]!), MAX_H / e.heightCm, 9)

  const biscuit = colorOf(builder.biscuits, c.biscuit, '#efd6a2')
  const cream = colorOf(builder.creams, c.cream, '#fbf6ec')
  const filling = c.filling === 'none' ? '' : colorOf(builder.fillings, c.filling, '')

  let base = BASE
  const tiers = e.tiers.map((t) => {
    const w = widthCm(t) * scale
    const h = t.heightCm * scale
    const x = (W - w) / 2
    const y = base - h
    // sluoksniai iš apačios į viršų
    const bands: { y: number; h: number; fill: string }[] = []
    let cursor = base
    for (let i = 0; i < c.layers; i++) {
      const bh = p.biscuitCm * scale
      cursor -= bh
      bands.push({ y: cursor, h: bh, fill: biscuit })
      if (i < c.layers - 1) {
        const ch = p.creamCm * scale
        cursor -= ch
        bands.push({ y: cursor, h: ch, fill: cream })
        if (filling) bands.push({ y: cursor + ch * 0.3, h: ch * 0.4, fill: filling })
      }
    }
    bands.push({ y, h: cursor - y, fill: cream }) // aptepimas viršuje
    base = y
    return { x, y, w, h, rx: t.shape === 'round' ? 7 : 2, bands, label: t }
  })

  const bottom = tiers[0]!
  return { tiers, e, bottom, top: tiers[tiers.length - 1]! }
})

const sizeLabel = computed(() => {
  const t = drawing.value.e.tiers[0]!
  return t.shape === 'round' ? `⌀ ${t.d} cm` : `${t.w} × ${t.l} cm`
})
</script>

<template>
  <figure class="preview">
    <svg
      :viewBox="`0 0 ${W} 230`"
      role="img"
      :aria-label="`Torto pjūvis: ${drawing.e.tiers.length} aukštas(-ai), ${config.layers} sluoksniai`"
    >
      <defs>
        <clipPath v-for="(t, i) in drawing.tiers" :id="`tier-${i}`" :key="i">
          <rect :x="t.x" :y="t.y" :width="t.w" :height="t.h" :rx="t.rx" />
        </clipPath>
      </defs>

      <!-- lėkštė -->
      <ellipse
        :cx="W / 2"
        :cy="BASE + 4"
        :rx="Math.min(140, drawing.bottom.w / 2 + 22)"
        ry="6"
        class="plate"
      />

      <g v-for="(t, i) in drawing.tiers" :key="i">
        <g :clip-path="`url(#tier-${i})`">
          <rect
            v-for="(b, j) in t.bands"
            :key="j"
            :x="t.x"
            :y="b.y"
            :width="t.w"
            :height="b.h + 0.5"
            :fill="b.fill"
          />
        </g>
        <rect :x="t.x" :y="t.y" :width="t.w" :height="t.h" :rx="t.rx" class="outline" />
      </g>

      <!-- matmenys -->
      <text :x="W / 2" y="224" class="dim">{{ sizeLabel }}</text>
      <text :x="drawing.bottom.x + drawing.bottom.w + 8" :y="BASE - 4" class="dim side">
        {{ drawing.e.heightCm.toFixed(0) }} cm
      </text>
    </svg>
    <figcaption>Pjūvis iš šono, apytikslis mastelis</figcaption>
  </figure>
</template>

<style scoped>
.preview {
  margin: 0;
  display: grid;
  gap: 0.25rem;
}
svg {
  width: 100%;
  height: auto;
  max-width: 100%;
}
.plate {
  fill: var(--line);
}
.outline {
  fill: none;
  stroke: var(--ink);
  stroke-opacity: 0.35;
  stroke-width: 1;
}
.dim {
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 700;
  fill: var(--ink-soft);
  text-anchor: middle;
}
.dim.side {
  text-anchor: start;
}
figcaption {
  font-size: 0.78rem;
  color: var(--ink-soft);
  text-align: center;
}
</style>
