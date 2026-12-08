<script setup lang="ts">
import { computed } from 'vue'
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

const isActive = (kind: 'b' | 'f', index: number) =>
  !!props.active &&
  props.active.tier === props.tier &&
  props.active.kind === kind &&
  props.active.index === index
</script>

<template>
  <div class="tier">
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
  </div>
</template>

<style scoped>
.tier {
  display: grid;
  gap: 0.4rem;
  min-width: 0;
}
.tier-title {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--gold);
}
.rows {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 4px;
}
.row {
  width: 100%;
  display: grid;
  grid-template-columns: 26px 5.5rem 1fr;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.7rem;
  border: 1.5px solid var(--line);
  /* biskvitas: suapvalintas, bet kampuotas, kaip keptas lakštas */
  border-radius: 6px;
  background: var(--bone);
  color: var(--ink);
  font: inherit;
  font-size: 0.88rem;
  text-align: left;
  cursor: pointer;
}
/* įdaras: visiškai apvalus, kaip kremo sluoksnis */
.row.filling {
  border-radius: 999px;
  padding-block: 0.3rem;
  margin-inline: 0.6rem;
  width: calc(100% - 1.2rem);
  font-size: 0.82rem;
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
