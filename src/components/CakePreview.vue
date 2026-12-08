<script setup lang="ts">
import { computed, useId } from 'vue'
import { builder } from '@/config/builder'
import { estimate, type CakeConfig } from '@/lib/cake'

/**
 * Torto pjūvis iš šono: aukštai ir sunumeruoti sluoksniai (1 = apačia).
 * Nepasirinkti sluoksniai rodomi brūkšniuoti, aktyvus apvestas. Be animacijų.
 */
export type ActiveLayer = { tier: number; kind: 'b' | 'f'; index: number } | null

const props = defineProps<{ config: CakeConfig; active?: ActiveLayer; numbered?: boolean }>()

const uid = useId()
const W = 300
const BASE = 196
const MAX_W = 230
const MAX_H = 160

const color = (list: { id: string; color: string }[], id: string) =>
  list.find((o) => o.id === id)?.color ?? ''

const drawing = computed(() => {
  const c = props.config
  const e = estimate(c)
  const p = builder.physics
  const widthCm = (t: (typeof e.tiers)[number]) => (t.shape === 'round' ? t.d : t.l)
  const scale = Math.min(MAX_W / widthCm(e.tiers[0]!), MAX_H / e.heightCm, 9)

  let base = BASE
  const tiers = e.tiers.map((t, ti) => {
    const w = widthCm(t) * scale
    const h = t.heightCm * scale
    const x = (W - w) / 2
    const y = base - h
    const stack = c.stack[ti] ?? { biscuits: [], fillings: [] }
    const bands: {
      y: number
      h: number
      fill: string
      empty: boolean
      num: number
      kind: 'b' | 'f'
      index: number
    }[] = []
    let cursor = base
    let num = 0
    for (let i = 0; i < c.layers; i++) {
      const bh = p.biscuitCm * scale
      cursor -= bh
      const bId = stack.biscuits[i] ?? ''
      bands.push({
        y: cursor,
        h: bh,
        fill: color(builder.biscuits, bId),
        empty: !bId,
        num: ++num,
        kind: 'b',
        index: i,
      })
      if (i < c.layers - 1) {
        const fh = p.creamCm * scale
        cursor -= fh
        const fId = stack.fillings[i] ?? ''
        bands.push({
          y: cursor,
          h: fh,
          fill: color(builder.fillings, fId),
          empty: !fId,
          num: ++num,
          kind: 'f',
          index: i,
        })
      }
    }
    const coat = { y, h: cursor - y }
    base = y
    return { x, y, w, h, rx: t.shape === 'round' ? 7 : 2, bands, coat, ti }
  })

  return { tiers, e, bottom: tiers[0]! }
})

const isActive = (ti: number, kind: 'b' | 'f', index: number) =>
  !!props.active &&
  props.active.tier === ti &&
  props.active.kind === kind &&
  props.active.index === index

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
      :aria-label="`Torto pjūvis: ${drawing.e.tiers.length} aukštas(-ai), po ${config.layers} biskvito sluoksnius`"
    >
      <defs>
        <pattern
          :id="`${uid}-empty`"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" class="empty-bg" />
          <rect width="1.5" height="6" class="empty-line" />
        </pattern>
        <clipPath v-for="t in drawing.tiers" :id="`${uid}-tier-${t.ti}`" :key="t.ti">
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

      <g v-for="t in drawing.tiers" :key="t.ti">
        <g :clip-path="`url(#${uid}-tier-${t.ti})`">
          <rect :x="t.x" :y="t.coat.y" :width="t.w" :height="t.coat.h + 0.5" class="coat" />
          <rect
            v-for="b in t.bands"
            :key="`${b.kind}${b.index}`"
            :x="t.x"
            :y="b.y"
            :width="t.w"
            :height="b.h + 0.5"
            :fill="b.empty ? `url(#${uid}-empty)` : b.fill"
          />
        </g>
        <rect :x="t.x" :y="t.y" :width="t.w" :height="t.h" :rx="t.rx" class="outline" />

        <!-- aktyvus sluoksnis -->
        <template v-for="b in t.bands" :key="`hl${b.kind}${b.index}`">
          <rect
            v-if="isActive(t.ti, b.kind, b.index)"
            :x="t.x - 3"
            :y="b.y - 1.5"
            :width="t.w + 6"
            :height="b.h + 3"
            rx="3"
            class="active"
          />
        </template>

        <!-- numeriai -->
        <template v-if="numbered">
          <text
            v-for="b in t.bands"
            :key="`n${b.kind}${b.index}`"
            :x="t.x - 6"
            :y="b.y + b.h / 2 + 3"
            class="num"
            :class="{ on: isActive(t.ti, b.kind, b.index) }"
          >
            {{ b.num }}
          </text>
        </template>
      </g>

      <!-- matmenys -->
      <text :x="W / 2" y="224" class="dim">{{ sizeLabel }}</text>
      <text :x="drawing.bottom.x + drawing.bottom.w + 8" :y="BASE - 4" class="dim side">
        {{ drawing.e.heightCm.toFixed(0) }} cm
      </text>
    </svg>
    <figcaption>Pjūvis iš šono · 1 = apatinis sluoksnis</figcaption>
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
.coat {
  fill: #fbf6ec;
}
.empty-bg {
  fill: var(--bone);
}
.empty-line {
  fill: var(--line);
}
.outline {
  fill: none;
  stroke: var(--ink);
  stroke-opacity: 0.35;
  stroke-width: 1;
}
.active {
  fill: none;
  stroke: var(--gold);
  stroke-width: 2;
}
.num {
  font-family: var(--font-body);
  font-size: 8.5px;
  font-weight: 700;
  fill: var(--ink-soft);
  text-anchor: end;
}
.num.on {
  fill: var(--accent);
  font-size: 10px;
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
