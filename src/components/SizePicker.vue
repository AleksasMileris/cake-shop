<script setup lang="ts">
import { ref, watch } from 'vue'

/**
 * Matmens pasirinkimas: greiti mygtukai (pvz. 15–50 cm) ir laukelis savam skaičiui.
 * Be rodyklių šone. `touched` – ar klientas jau pasirinko.
 */
const props = defineProps<{
  id: string
  label: string
  presets: number[]
  min: number
  max: number
  modelValue: number
  touched: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [number]; pick: [] }>()

const custom = ref(props.presets.includes(props.modelValue) ? '' : String(props.modelValue))
watch(
  () => props.modelValue,
  (v) => {
    if (props.presets.includes(v)) custom.value = ''
  },
)

function choose(v: number) {
  emit('update:modelValue', v)
  emit('pick')
}

function onCustom() {
  const digits = custom.value.replace(/\D/g, '').slice(0, 3)
  custom.value = digits
  const n = Number(digits)
  if (n >= props.min && n <= props.max) choose(n)
}

function onBlur() {
  if (!custom.value) return
  const n = Math.min(props.max, Math.max(props.min, Number(custom.value) || props.min))
  custom.value = props.presets.includes(n) ? '' : String(n)
  choose(n)
}
</script>

<template>
  <div class="size-picker">
    <span :id="`${id}-label`" class="label">{{ label }}</span>
    <div class="chips" role="radiogroup" :aria-labelledby="`${id}-label`">
      <button
        v-for="p in presets"
        :key="p"
        type="button"
        role="radio"
        class="chip"
        :aria-checked="touched && modelValue === p"
        :class="{ on: touched && modelValue === p }"
        @click="choose(p)"
      >
        {{ p }}
      </button>
      <label class="own" :class="{ on: touched && custom !== '' }">
        <span>kitas:</span>
        <input
          :id="id"
          v-model="custom"
          type="text"
          inputmode="numeric"
          maxlength="3"
          placeholder="cm"
          :aria-label="`${label}, kitas dydis cm`"
          @input="onCustom"
          @blur="onBlur"
        />
      </label>
    </div>
  </div>
</template>

<style scoped>
.size-picker {
  display: grid;
  gap: 0.4rem;
}
.label {
  font-size: 0.85rem;
  font-weight: 700;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.chip,
.own {
  min-width: 48px;
  height: 40px;
  padding: 0 0.7rem;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--bone);
  color: var(--ink);
  font: inherit;
  font-weight: 700;
  font-size: 0.92rem;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}
.chip:hover,
.own:hover {
  border-color: var(--ink-soft);
}
.chip.on,
.own.on {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-ink);
}
.own {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  cursor: text;
  font-weight: 600;
  font-size: 0.82rem;
}
.own input {
  width: 3.2ch;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 700;
  font-size: 0.92rem;
  padding: 0;
}
.own input:focus {
  outline: none;
}
.own:focus-within {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.own input::placeholder {
  color: inherit;
  opacity: 0.5;
}
</style>
