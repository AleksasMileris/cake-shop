<script setup lang="ts">
import { computed } from 'vue'
import { builder } from '@/config/builder'
import { biscuitLabel, fillingLabel, type TierStack } from '@/lib/cake'
import type { ActiveLayer } from './CakePreview.vue'

/**
 * Vieno aukšto sluoksnių sąrašas kaip tortas: viršus viršuje, 1 = apačia.
 * Paspaudus eilutę, ji tampa aktyvi ir žemiau renkamas jos skonis.
 */
const props = defineProps<{ tier: number; title: string; stack: TierStack; active: ActiveLayer }>()
defineEmits<{ select: [kind: 'b' | 'f', index: number] }>()

const rows = computed(() => {
  const out: { kind: 'b' | 'f'; index: number; num: number; value: string }[] = []
  const n = props.stack.biscuits.length
  for (let i = n - 1; i >= 0; i--) {
    out.push({ kind: 'b', index: i, num: 2 * i + 1, value: props.stack.biscuits[i] ?? '' })
    if (i > 0) {
      const f = i - 1
      out.push({ kind: 'f', index: f, num: 2 * f + 2, value: props.stack.fillings[f] ?? '' })
    }
  }
  return out
})

/** Pasirinkto skonio spalva: eilutės nusidažo kaip tikri torto sluoksniai. */
const layerColor = (kind: 'b' | 'f', value: string) =>
  (kind === 'b' ? builder.biscuits : builder.fillings).find((o) => o.id === value)?.color

const isActive = (kind: 'b' | 'f', index: number) =>
  !!props.active &&
  props.active.tier === props.tier &&
  props.active.kind === kind &&
  props.active.index === index
</script>

<template>
  <!-- Siauras, sluoksnis prie sluoksnio, ant „lėkštės“: sąrašas pats atrodo kaip tortas.
       Viršutinis aukštas siauresnis už apatinį. -->
  <div class="tier" :class="{ top: tier === 1 }">
    <p class="tier-title">{{ title }}</p>
    <ol class="rows">
      <li v-for="r in rows" :key="`${r.kind}${r.index}`">
        <button
          type="button"
          class="row"
          :class="[
            r.kind === 'b' ? 'biscuit' : 'filling',
            { on: isActive(r.kind, r.index), empty: !r.value },
          ]"
          :style="r.value ? { '--layer': layerColor(r.kind, r.value) } : undefined"
          :aria-pressed="isActive(r.kind, r.index)"
          @click="$emit('select', r.kind, r.index)"
        >
          <span class="num">{{ r.num }}</span>
          <span class="kind">{{ r.kind === 'b' ? 'Biskvitas' : 'Įdaras' }}</span>
          <span class="val">{{
            r.value
              ? r.kind === 'b'
                ? biscuitLabel(r.value)
                : fillingLabel(r.value)
              : 'pasirinkite'
          }}</span>
        </button>
      </li>
    </ol>
    <span class="plate" aria-hidden="true" />
  </div>
</template>

<style scoped>
/* siauras „tortas“ stulpelio centre; viršutinis aukštas siauresnis */
.tier {
  display: grid;
  gap: 0.4rem;
  min-width: 0;
  width: 100%;
  max-width: 290px;
  justify-self: center;
  align-content: start;
}
.tier.top {
  max-width: min(240px, 80%);
}
.tier-title {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--gold);
  text-align: center;
}
.rows {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 2px;
}
.row {
  width: 100%;
  display: grid;
  grid-template-columns: 22px auto 1fr;
  align-items: center;
  gap: 0.45rem;
  padding: 0.5rem 0.6rem;
  border: 1.5px solid var(--line);
  /* biskvitas: suapvalintas, bet kampuotas, kaip keptas lakštas */
  border-radius: 6px;
  /* pasirinkus skonį eilutė nusidažo jo spalva (švelniai, kad tekstas liktų įskaitomas) */
  background: color-mix(in srgb, var(--layer, var(--bone)) 38%, var(--bone));
  color: var(--ink);
  font: inherit;
  font-size: 0.85rem;
  text-align: left;
  cursor: pointer;
}
/* įdaras: plonesnis ir visiškai apvalus, kaip kremo sluoksnis */
.row.filling {
  border-radius: 999px;
  padding-block: 0.22rem;
  margin-inline: 0.5rem;
  width: calc(100% - 1rem);
  font-size: 0.8rem;
}
/* lėkštė po tortu */
.plate {
  display: block;
  height: 6px;
  width: 112%;
  margin-left: -6%;
  margin-top: 2px;
  border-radius: 999px;
  background: var(--line);
}
.row:hover {
  border-color: var(--ink-soft);
}
.row.on {
  border-color: var(--gold);
  box-shadow: inset 0 0 0 1px var(--gold);
  background: var(--bone-light);
}
.num {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 5px;
  background: var(--soft);
  font-size: 0.72rem;
  font-weight: 700;
}
.row.filling .num {
  border-radius: 50%;
}
.row.on .num {
  background: var(--accent);
  color: var(--accent-ink);
}
.kind {
  color: var(--ink-soft);
  font-size: 0.78rem;
}
.val {
  font-weight: 700;
  min-width: 0;
  overflow-wrap: anywhere;
}
.row.empty .val {
  font-weight: 600;
  color: var(--gold);
}
</style>
