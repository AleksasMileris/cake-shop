<script setup lang="ts">
/** Pasirenkama plytelė (kaip radijo mygtukas). Be animacijų. */
defineProps<{ selected: boolean; label: string; note?: string; disabled?: boolean }>()
defineEmits<{ select: [] }>()
</script>

<template>
  <button
    type="button"
    class="tile"
    role="radio"
    :aria-checked="selected"
    :disabled="disabled"
    :class="{ selected }"
    @click="$emit('select')"
  >
    <span v-if="$slots.default" class="visual"><slot /></span>
    <span class="label">{{ label }}</span>
    <span v-if="note" class="note">{{ note }}</span>
    <span v-if="selected" class="check" aria-hidden="true">✓</span>
  </button>
</template>

<style scoped>
.tile {
  position: relative;
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 0.35rem;
  min-height: 92px;
  padding: 1rem 0.75rem;
  border: 1.5px solid var(--line);
  border-radius: var(--radius);
  background: var(--bone-light);
  color: var(--ink);
  font: inherit;
  text-align: center;
  cursor: pointer;
}
.tile:hover:not(:disabled) {
  border-color: var(--ink-soft);
}
.tile.selected {
  border-color: var(--accent);
  box-shadow: inset 0 0 0 1px var(--accent);
  background: var(--bone);
}
.tile:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.visual {
  display: grid;
  place-items: center;
  min-height: 44px;
}
.label {
  font-weight: 700;
  font-size: 0.95rem;
  line-height: 1.2;
}
.note {
  font-size: 0.8rem;
  color: var(--ink-soft);
  line-height: 1.3;
}
.check {
  position: absolute;
  top: 8px;
  right: 10px;
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-ink);
  font-size: 0.7rem;
  font-weight: 700;
}
</style>
