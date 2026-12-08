<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import OptionTile from '@/components/OptionTile.vue'
import CakePreview, { type ActiveLayer } from '@/components/CakePreview.vue'
import SizePicker from '@/components/SizePicker.vue'
import LayerList from '@/components/LayerList.vue'
import { builder } from '@/config/builder'
import { site } from '@/config/site'
import {
  describe,
  estimate,
  twoTierBlockedReason,
  PRICE_ON_REQUEST,
  shownEstimate,
  resizeStack,
  type TierStack,
} from '@/lib/cake'
import { useOrderStore, type Step } from '@/stores/order'

/*
 * Tortų konstruktorius. Žingsniai atsirakina paeiliui; dešinėje gyvas torto pjūvis ir kaina.
 * Kiekvieno aukšto kiekvienam sluoksniui galima rinktis atskirą biskvitą ar įdarą.
 */
const order = useOrderStore()
order.startCustom()
const c = order.config
const router = useRouter()

const est = computed(() => order.estimate)
const shown = computed(() => shownEstimate(est.value))
const tierCount = computed(() => est.value.tiers.length)

const open = (s: Step) => order.unlocked(s)
const done = (s: Step) => order.stepDone(s)

/* ---------- 1–4: forma, dydis, aukštai, sluoksniai ---------- */
function setShape(shape: 'round' | 'square') {
  if (c.shape !== shape) {
    order.done.sizeRound = false
    order.done.sizeCustom = false
    order.done.sizeW = false
    order.done.sizeL = false
  }
  c.shape = shape
  order.done.shape = true
  if (shape === 'round' && !builder.roundSizes.some((s) => s.d === c.diameter)) c.diameter = 16
}

/* Stačiakampis: standartiniai dydžiai arba „Kitas dydis“. */
function setStandardSquare(w: number, l: number) {
  c.width = w
  c.length = l
  order.done.sizeCustom = false
  order.done.sizeW = true
  order.done.sizeL = true
}
function isStandardSquare(w: number, l: number) {
  return !order.done.sizeCustom && order.done.sizeW && c.width === w && c.length === l
}
function chooseCustomSquare() {
  if (order.done.sizeCustom) return
  order.done.sizeCustom = true
  order.done.sizeW = false
  order.done.sizeL = false
}
/** Kiek asmenų pamaitins standartinis stačiakampis (pagal standartinius 4 sluoksnius). */
function squareNote(w: number, l: number) {
  const e = estimate({
    ...c,
    shape: 'square',
    width: w,
    length: l,
    tiers: 1,
    layers: builder.defaultLayers,
  })
  return builder.showEstimate ? `apie ${e.servings[0]}–${e.servings[1]} asm.` : undefined
}
function setDiameter(d: number) {
  c.diameter = d
  order.done.sizeRound = true
}
function setTiers(n: 1 | 2) {
  c.tiers = n
  order.done.tiers = true
}
function setLayers(n: number) {
  c.layers = n
  order.done.layers = true
}

/** Aktyvus (šiuo metu renkamas) sluoksnis. */
const active = ref<ActiveLayer>(null)

// Bento ir maži stačiakampiai (trumpesnė kraštinė < 20 cm) visada vieno aukšto (D43).
const twoTierBlocked = computed(() => twoTierBlockedReason(c))
watch(twoTierBlocked, (reason) => {
  if (reason) c.tiers = 1
})
// Pasikeitus aukštų ar sluoksnių skaičiui, sluoksnių sąrašas prisitaiko (pasirinkimai išlieka).
watch(
  () => [tierCount.value, c.layers] as const,
  ([t, l]) => {
    c.stack = resizeStack(c.stack, t, l)
    if (active.value && active.value.tier >= t) active.value = firstEmpty()
  },
  { immediate: true },
)

/* ---------- 5: sluoksnių skoniai ---------- */

/** Pirmas nepasirinktas sluoksnis (iš apačios, apatinis aukštas pirmas). */
function firstEmpty(): ActiveLayer {
  for (let t = 0; t < tierCount.value; t++) {
    const s = c.stack[t]!
    for (let i = 0; i < c.layers; i++) {
      if (!s.biscuits[i]) return { tier: t, kind: 'b', index: i }
      if (i < c.layers - 1 && !s.fillings[i]) return { tier: t, kind: 'f', index: i }
    }
  }
  return null
}

// Atsirakinus skonių žingsniui, iš karto pažymimas pirmas sluoksnis.
watch(
  () => open('flavors'),
  (isOpen) => {
    if (isOpen && !active.value) active.value = firstEmpty() ?? { tier: 0, kind: 'b', index: 0 }
  },
  { immediate: true },
)
const activeValue = computed(() => {
  const a = active.value
  if (!a) return ''
  const s = c.stack[a.tier]!
  return (a.kind === 'b' ? s.biscuits[a.index] : s.fillings[a.index]) ?? ''
})
const activeTitle = computed(() => {
  const a = active.value
  if (!a) return ''
  const num = a.kind === 'b' ? 2 * a.index + 1 : 2 * a.index + 2
  const tier =
    tierCount.value === 2 ? (a.tier === 0 ? 'Apatinis aukštas, ' : 'Viršutinis aukštas, ') : ''
  return `${tier}${num} sluoksnis: ${a.kind === 'b' ? 'biskvitas' : 'įdaras'}`
})

/**
 * Pasirinkus skonį: įrašomas į aktyvų sluoksnį, o dar tušti to paties tipo sluoksniai
 * tame aukšte gauna tą patį (greičiau). Tada pereinama prie kito tuščio sluoksnio.
 */
function pickFlavor(id: string) {
  const a = active.value
  if (!a) return
  const s: TierStack = c.stack[a.tier]!
  const list = a.kind === 'b' ? s.biscuits : s.fillings
  list[a.index] = id
  list.forEach((v, i) => {
    if (!v) list[i] = id
  })
  active.value = firstEmpty() ?? a
}

/** Viršutinis aukštas kaip apatinis. */
function copyBottomToTop() {
  const b = c.stack[0]!
  c.stack[1] = { biscuits: [...b.biscuits], fillings: [...b.fillings] }
  active.value = { tier: 1, kind: 'b', index: 0 }
}

/** Mažos sluoksnių iliustracijos plytelėms. */
const stripes = (n: number) =>
  Array.from({ length: n * 2 - 1 }, (_, i) => (i % 2 === 0 ? 'b' : 'c'))

/* ---------- santrauka ---------- */
const rows = computed(() => {
  const all = describe(c)
  return all.filter(([k]) => {
    if (k === 'Forma ir dydis') return done('size')
    if (k === 'Aukštai') return done('tiers')
    if (k === 'Sluoksniai') return done('layers')
    if (/biskvit|įdar/i.test(k)) return done('flavors')
    if (k === 'Papuošimas') return done('decoration')
    return true
  })
})
const sizeKnown = computed(() => done('size'))
const ready = computed(() => order.allDone())
const missing = computed(() => {
  const names: Record<Step, string> = {
    shape: 'formą',
    size: 'dydį',
    tiers: 'aukštus',
    layers: 'sluoksnių skaičių',
    flavors: 'visų sluoksnių skonius',
    decoration: 'papuošimą',
  }
  const step = (['shape', 'size', 'tiers', 'layers', 'flavors', 'decoration'] as Step[]).find(
    (s) => !done(s),
  )
  return step ? `Pasirinkite ${names[step]}` : ''
})

function next() {
  if (ready.value) router.push('/parduotuve/uzsakymas')
}

/* ---------- telefono aukšto perjungiklis ---------- */
/** Kuris aukštas rodomas telefone: seka aktyvų sluoksnį. */
const shownTier = computed(() => active.value?.tier ?? 0)
function showTier(t: number) {
  if (shownTier.value === t) return
  const s = c.stack[t]!
  const i = s.biscuits.findIndex((v) => !v)
  active.value = { tier: t, kind: 'b', index: i === -1 ? 0 : i }
}

/* ---------- išvalymas ---------- */
const hasChoices = computed(() => order.done.shape)
const confirmClear = ref(false)
let confirmTimer: ReturnType<typeof setTimeout> | undefined

/** Du paspaudimai: pirmas paprašo patvirtinimo, antras išvalo. Saugo nuo atsitiktinio paspaudimo. */
function clearAll() {
  if (!confirmClear.value) {
    confirmClear.value = true
    confirmTimer = setTimeout(() => (confirmClear.value = false), 4000)
    return
  }
  clearTimeout(confirmTimer)
  confirmClear.value = false
  order.resetBuilder()
  active.value = null
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <section class="section builder">
    <div class="container">
      <RouterLink to="/parduotuve" class="back">← Atgal į užsakymą</RouterLink>
      <h1 class="title">Susikurkite savo tortą</h1>
      <p class="lead">
        Rinkitės žingsnis po žingsnio. Kainą matysite iš karto, o galutinę patvirtinsime susisiekę.
      </p>

      <div class="layout">
        <ol class="steps">
          <!-- 1. FORMA -->
          <li class="step" :class="{ done: done('shape') }">
            <h2>
              <span class="n">{{ done('shape') ? '✓' : 1 }}</span> Forma
            </h2>
            <div class="tiles two" role="radiogroup" aria-label="Forma">
              <OptionTile
                label="Apvalus"
                :selected="order.done.shape && c.shape === 'round'"
                @select="setShape('round')"
              >
                <svg viewBox="0 0 40 40" class="icon"><circle cx="20" cy="20" r="15" /></svg>
              </OptionTile>
              <OptionTile
                label="Stačiakampis"
                :selected="order.done.shape && c.shape === 'square'"
                @select="setShape('square')"
              >
                <svg viewBox="0 0 40 40" class="icon">
                  <rect x="5" y="8" width="30" height="24" rx="2" />
                </svg>
              </OptionTile>
            </div>
          </li>

          <!-- 2. DYDIS -->
          <li
            class="step"
            :class="{ locked: !open('size'), done: done('size') }"
            :inert="!open('size')"
          >
            <h2>
              <span class="n">{{ done('size') ? '✓' : 2 }}</span> Dydis
            </h2>
            <p v-if="!open('size')" class="lock">Pirmiausia pasirinkite formą.</p>
            <template v-else>
              <div
                v-if="c.shape === 'round'"
                class="tiles three"
                role="radiogroup"
                aria-label="Dydis"
              >
                <OptionTile
                  v-for="s in builder.roundSizes"
                  :key="s.d"
                  :label="s.label"
                  :note="s.note"
                  :selected="order.done.sizeRound && c.diameter === s.d"
                  @select="setDiameter(s.d)"
                >
                  <svg viewBox="0 0 40 40" class="icon">
                    <circle cx="20" cy="20" :r="6 + (s.d - 10) * 1.3" />
                  </svg>
                </OptionTile>
              </div>
              <div v-else class="square">
                <div class="tiles three" role="radiogroup" aria-label="Dydis">
                  <OptionTile
                    v-for="s in builder.square.standard"
                    :key="`${s.w}x${s.l}`"
                    :label="`${s.w} × ${s.l} cm`"
                    :note="squareNote(s.w, s.l)"
                    :selected="isStandardSquare(s.w, s.l)"
                    @select="setStandardSquare(s.w, s.l)"
                  >
                    <svg viewBox="0 0 40 40" class="icon">
                      <rect
                        :x="20 - s.l * 0.4"
                        :y="20 - s.w * 0.4"
                        :width="s.l * 0.8"
                        :height="s.w * 0.8"
                        rx="2"
                      />
                    </svg>
                  </OptionTile>
                  <OptionTile
                    label="Kitas dydis"
                    :note="`iki ${builder.square.max} cm`"
                    :selected="order.done.sizeCustom"
                    @select="chooseCustomSquare"
                  >
                    <svg viewBox="0 0 40 40" class="icon dashed">
                      <rect x="6" y="9" width="28" height="22" rx="2" />
                    </svg>
                  </OptionTile>
                </div>
                <div v-if="order.done.sizeCustom" class="custom-size">
                  <SizePicker
                    id="sq-w"
                    v-model="c.width"
                    label="Plotis, cm"
                    :presets="builder.square.presets"
                    :min="builder.square.min"
                    :max="builder.square.max"
                    :touched="order.done.sizeW"
                    @pick="order.done.sizeW = true"
                  />
                  <SizePicker
                    id="sq-l"
                    v-model="c.length"
                    label="Ilgis, cm"
                    :presets="builder.square.presets"
                    :min="builder.square.min"
                    :max="builder.square.max"
                    :touched="order.done.sizeL"
                    @pick="order.done.sizeL = true"
                  />
                  <p class="hint">Nuo {{ builder.square.min }} iki {{ builder.square.max }} cm.</p>
                </div>
              </div>
            </template>
          </li>

          <!-- 3. AUKŠTAI -->
          <li
            class="step"
            :class="{ locked: !open('tiers'), done: done('tiers') }"
            :inert="!open('tiers')"
          >
            <h2>
              <span class="n">{{ done('tiers') ? '✓' : 3 }}</span> Aukštai
            </h2>
            <p v-if="!open('tiers')" class="lock">Pirmiausia pasirinkite dydį.</p>
            <div v-else class="tiles two" role="radiogroup" aria-label="Aukštai">
              <OptionTile
                label="Vienas aukštas"
                :selected="order.done.tiers && c.tiers === 1"
                @select="setTiers(1)"
              >
                <svg viewBox="0 0 40 40" class="icon">
                  <rect x="6" y="18" width="28" height="16" rx="3" />
                </svg>
              </OptionTile>
              <OptionTile
                label="Du aukštai"
                :note="twoTierBlocked || 'kiekvienas aukštas su savo skoniais'"
                :disabled="!!twoTierBlocked"
                :selected="order.done.tiers && c.tiers === 2"
                @select="setTiers(2)"
              >
                <svg viewBox="0 0 40 40" class="icon">
                  <rect x="12" y="8" width="16" height="12" rx="2" />
                  <rect x="6" y="20" width="28" height="14" rx="3" />
                </svg>
              </OptionTile>
            </div>
          </li>

          <!-- 4. SLUOKSNIAI -->
          <li
            class="step"
            :class="{ locked: !open('layers'), done: done('layers') }"
            :inert="!open('layers')"
          >
            <h2>
              <span class="n">{{ done('layers') ? '✓' : 4 }}</span> Sluoksniai
            </h2>
            <p v-if="!open('layers')" class="lock">Pirmiausia pasirinkite aukštus.</p>
            <template v-else>
              <p class="hint">
                Standartinis tortas turi 4 biskvito ir 3 įdaro sluoksnius{{
                  tierCount === 2 ? ' kiekviename aukšte' : ''
                }}.
              </p>
              <div class="tiles two" role="radiogroup" aria-label="Sluoksniai">
                <OptionTile
                  v-for="n in builder.layerOptions"
                  :key="n"
                  :label="`${n} biskvito + ${n - 1} įdaro`"
                  :note="n === builder.defaultLayers ? 'standartas' : 'žemesnis tortas'"
                  :selected="order.done.layers && c.layers === n"
                  @select="setLayers(n)"
                >
                  <span class="mini-layers">
                    <i v-for="(s, i) in stripes(n)" :key="i" :class="s" />
                  </span>
                </OptionTile>
              </div>
            </template>
          </li>

          <!-- 5. SKONIAI -->
          <li
            class="step"
            :class="{ locked: !open('flavors'), done: done('flavors') }"
            :inert="!open('flavors')"
          >
            <h2>
              <span class="n">{{ done('flavors') ? '✓' : 5 }}</span> Skoniai
            </h2>
            <p v-if="!open('flavors')" class="lock">Pirmiausia pasirinkite sluoksnių skaičių.</p>
            <template v-else>
              <p class="hint">
                Paspauskite sluoksnį ir pasirinkite jo skonį. Pirmas pasirinkimas pritaikomas
                visiems tušiems sluoksniams, vėliau bet kurį galite pakeisti.
              </p>
              <!-- Telefone santrauka yra puslapio apačioje, todėl tortas su numeriais rodomas čia -->
              <div class="phone-preview">
                <CakePreview :config="c" :active="active" numbered />
              </div>
              <!-- Telefone du aukštai rodomi po vieną, kad pasirinkimai būtų iškart po sluoksniais -->
              <div v-if="tierCount === 2" class="tier-switch" role="tablist" aria-label="Aukštas">
                <button
                  v-for="(name, t) in ['Apatinis', 'Viršutinis']"
                  :key="t"
                  type="button"
                  role="tab"
                  :aria-selected="shownTier === t"
                  :class="{ on: shownTier === t }"
                  @click="showTier(t)"
                >
                  {{ name }} aukštas
                </button>
              </div>
              <div class="tiers-grid" :class="{ two: tierCount === 2 }">
                <LayerList
                  :class="{ 'phone-off': tierCount === 2 && shownTier !== 0 }"
                  :tier="0"
                  :title="tierCount === 2 ? 'Apatinis aukštas' : 'Sluoksniai'"
                  :stack="c.stack[0]!"
                  :active="active"
                  @select="(kind, index) => (active = { tier: 0, kind, index })"
                />
                <div
                  v-if="tierCount === 2"
                  class="tier-col"
                  :class="{ 'phone-off': shownTier !== 1 }"
                >
                  <LayerList
                    :tier="1"
                    title="Viršutinis aukštas"
                    :stack="c.stack[1]!"
                    :active="active"
                    @select="(kind, index) => (active = { tier: 1, kind, index })"
                  />
                  <button type="button" class="link" @click="copyBottomToTop">
                    Tokie patys skoniai kaip apačioje
                  </button>
                </div>
              </div>

              <div v-if="active" class="picker" role="radiogroup" :aria-label="activeTitle">
                <p class="picker-title">{{ activeTitle }}</p>
                <!-- Abu pasirinkimų rinkiniai visada sudėti į tą pačią vietą: aukštis
                     nesikeičia, todėl puslapis nešokinėja perjungiant biskvitą ir įdarą. -->
                <div class="panes">
                  <div
                    class="pane"
                    :class="{ hidden: active.kind !== 'b' }"
                    :inert="active.kind !== 'b'"
                    :aria-hidden="active.kind !== 'b'"
                  >
                    <div class="chips">
                      <button
                        v-for="o in builder.biscuits"
                        :key="o.id"
                        type="button"
                        role="radio"
                        class="flavor"
                        :class="{ on: activeValue === o.id }"
                        :aria-checked="activeValue === o.id"
                        @click="pickFlavor(o.id)"
                      >
                        <span class="sw" :style="{ background: o.color }" />{{ o.label }}
                      </button>
                    </div>
                    <p class="pane-note">
                      Kiekvienas biskvito sluoksnis gali būti kitoks, pavyzdžiui vanilinis ir
                      šokoladinis pakaitomis.
                    </p>
                  </div>
                  <div
                    class="pane"
                    :class="{ hidden: active.kind !== 'f' }"
                    :inert="active.kind !== 'f'"
                    :aria-hidden="active.kind !== 'f'"
                  >
                    <template v-for="g in ['Kremai', 'Vaisiai ir uogos']" :key="g">
                      <p class="group">{{ g }}</p>
                      <div class="chips">
                        <button
                          v-for="o in builder.fillings.filter((x) => x.group === g)"
                          :key="o.id"
                          type="button"
                          role="radio"
                          class="flavor"
                          :class="{ on: activeValue === o.id }"
                          :aria-checked="activeValue === o.id"
                          @click="pickFlavor(o.id)"
                        >
                          <span class="sw" :style="{ background: o.color }" />{{ o.label }}
                        </button>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </template>
          </li>

          <!-- 6. PAPUOŠIMAS -->
          <li
            class="step"
            :class="{ locked: !open('decoration'), done: done('decoration') }"
            :inert="!open('decoration')"
          >
            <h2>
              <span class="n">{{ done('decoration') ? '✓' : 6 }}</span> Papuošimas
            </h2>
            <p v-if="!open('decoration')" class="lock">
              Pirmiausia pasirinkite visų sluoksnių skonius.
            </p>
            <template v-else>
              <div class="tiles three" role="radiogroup" aria-label="Papuošimas">
                <OptionTile
                  v-for="d in builder.decorations"
                  :key="d.id"
                  :label="d.label"
                  :note="d.note"
                  :selected="c.decoration === d.id"
                  @select="c.decoration = d.id"
                />
              </div>
              <label for="inscription" class="field">
                Užrašas ant torto (nebūtina)
                <input
                  id="inscription"
                  v-model="c.inscription"
                  type="text"
                  maxlength="40"
                  placeholder="pvz. Su gimtadieniu, Ema!"
                />
              </label>
              <p class="hint">
                Norite išskirtinio dizaino?
                <a
                  v-if="site.contact.instagram"
                  :href="site.contact.instagram"
                  target="_blank"
                  rel="noopener"
                  >Atsiųskite idėją ar nuotrauką žinute</a
                ><template v-else>Atsiųskite idėją žinute</template>, aptarsime.
              </p>
            </template>
          </li>
        </ol>

        <!-- SANTRAUKA -->
        <aside class="summary" aria-label="Jūsų tortas">
          <div class="summary-head">
            <span class="t-label">Jūsų tortas</span>
            <button
              v-if="hasChoices"
              type="button"
              class="clear"
              :class="{ confirm: confirmClear }"
              @click="clearAll"
            >
              {{ confirmClear ? 'Tikrai išvalyti? Spauskite dar kartą' : 'Išvalyti pasirinkimus' }}
            </button>
          </div>
          <CakePreview
            :config="c"
            :active="open('flavors') ? active : null"
            :numbered="open('flavors')"
          />
          <dl v-if="rows.length" class="rows">
            <div v-for="[k, v] in rows" :key="k">
              <dt>{{ k }}</dt>
              <dd>{{ v }}</dd>
            </div>
          </dl>
          <div v-if="shown && sizeKnown" class="totals">
            <div>
              <span class="t-label">Apytiksliai</span>
              <span class="t-val">{{ shown.weight }}</span>
            </div>
            <div class="price">{{ shown.price }}</div>
          </div>
          <p v-if="shown && sizeKnown" class="price-note">
            {{ est.isBento ? 'Bento kaina fiksuota.' : `Skaičiuojama ${builder.pricePerKg} €/kg.` }}
            Galutinę kainą patvirtinsime susisiekę.
          </p>
          <div v-else class="on-request">
            <span class="t-label">Kaina</span>
            <p>{{ PRICE_ON_REQUEST }}: ji priklauso nuo dydžio, sluoksnių ir papuošimo.</p>
          </div>
          <p class="price-note">
            Rekomenduojama porcija: {{ builder.servingGrams.min }}–{{ builder.servingGrams.max }} g
            vienam asmeniui.
          </p>
          <button type="button" class="btn btn-primary next" :disabled="!ready" @click="next">
            Toliau: data ir kontaktai
          </button>
          <p v-if="!ready" class="missing">{{ missing }}</p>
        </aside>
      </div>
    </div>

    <!-- Telefone: kaina ir „Toliau“ visada matomi -->
    <div class="mobile-bar">
      <span v-if="shown && sizeKnown" class="mb-price">{{ shown.price }}</span>
      <span class="mb-kg">{{ ready ? (shown ? shown.weight : PRICE_ON_REQUEST) : missing }}</span>
      <button type="button" class="btn btn-primary" :disabled="!ready" @click="next">Toliau</button>
    </div>
  </section>
</template>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: 1rem;
  font-weight: 700;
  font-size: 0.85rem;
  text-decoration: none;
  color: var(--ink-soft);
}
.back:hover {
  color: var(--ink);
}
.title {
  font-size: clamp(2.4rem, 6vw, 3.8rem);
  margin-bottom: 0.75rem;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 2rem;
  margin-top: 2.5rem;
  align-items: start;
}
.steps {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 1rem;
  min-width: 0;
}
.step {
  background: var(--bone-light);
  border-radius: var(--radius);
  padding: 1.5rem;
  display: grid;
  gap: 0.9rem;
  min-width: 0;
}
.step.locked {
  opacity: 0.55;
  padding-block: 1.1rem;
}
.step h2 {
  font-size: 1.7rem;
  display: flex;
  align-items: center;
  gap: 0.7rem;
}
.n {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-ink);
  font-family: var(--font-body);
  font-size: 0.85rem;
  font-weight: 700;
  flex: none;
}
.step.locked .n {
  background: var(--soft);
  color: var(--ink-soft);
}
.step.done .n {
  background: var(--gold);
}
.lock {
  font-size: 0.88rem;
  color: var(--ink-soft);
  margin-top: -0.4rem;
}
.tiles {
  display: grid;
  gap: 0.6rem;
}
.tiles.two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.tiles.three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.hint {
  font-size: 0.88rem;
  color: var(--ink-soft);
}
.hint a {
  color: var(--ink);
  font-weight: 700;
}
.icon {
  width: 40px;
  height: 40px;
}
.icon circle,
.icon rect {
  fill: var(--soft);
  stroke: var(--ink);
  stroke-width: 1.5;
}
.mini-layers {
  display: grid;
  width: 46px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.15);
}
.mini-layers i {
  display: block;
}
.mini-layers .b {
  height: 6px;
  background: #efd6a2;
}
.mini-layers .c {
  height: 3px;
  background: #fbf6ec;
}
.square {
  display: grid;
  gap: 1rem;
}
.tiles.four {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.custom-size {
  display: grid;
  gap: 1rem;
  padding-top: 0.25rem;
}
.icon.dashed rect {
  stroke-dasharray: 3 2.5;
  fill: none;
}

/* Skoniai */
.tiers-grid {
  display: grid;
  gap: 1rem;
}
.tiers-grid.two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.tier-col {
  display: grid;
  gap: 0.5rem;
  align-content: start;
  min-width: 0;
}
.link {
  justify-self: start;
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  font-weight: 700;
  font-size: 0.85rem;
  color: var(--ink);
  text-decoration: underline;
  cursor: pointer;
}
.picker {
  border: 1.5px solid var(--gold);
  border-radius: var(--radius);
  padding: 1rem 1.1rem 1.1rem;
  background: var(--bone);
  display: grid;
  gap: 0.6rem;
}
.picker-title {
  font-weight: 700;
}
/* abu rinkiniai vienoje gardelės ląstelėje: aukštis = didesnio aukštis */
.panes {
  display: grid;
}
.pane {
  grid-area: 1 / 1;
  display: grid;
  gap: 0.6rem;
  align-content: start;
}
.pane.hidden {
  visibility: hidden;
}
.pane-note {
  font-size: 0.85rem;
  color: var(--ink-soft);
  max-width: 46ch;
}
.group {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--gold);
  margin-top: 0.2rem;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.flavor {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.85rem 0.45rem 0.5rem;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--bone-light);
  color: var(--ink);
  font: inherit;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
}
.flavor:hover {
  border-color: var(--ink-soft);
}
.flavor.on {
  border-color: var(--accent);
  box-shadow: inset 0 0 0 1px var(--accent);
}
.sw {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.15);
  flex: none;
}

.field {
  display: grid;
  gap: 0.3rem;
  font-size: 0.85rem;
  font-weight: 700;
}
input[type='text'] {
  font: inherit;
  font-weight: 600;
  padding: 0.65rem 0.8rem;
  border: 1.5px solid var(--line);
  border-radius: 10px;
  background: var(--bone);
  color: var(--ink);
}
input:focus {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

/* Santrauka */
.summary {
  position: sticky;
  top: calc(var(--header-h) + 16px);
  background: var(--bone-light);
  border-radius: var(--radius);
  padding: 1.25rem 1.25rem 1.5rem;
  display: grid;
  gap: 0.9rem;
  border: 1px solid var(--line);
}
.rows {
  margin: 0;
  display: grid;
}
.rows > div {
  display: grid;
  grid-template-columns: 8.5rem 1fr;
  gap: 0.5rem;
  padding: 0.4rem 0;
  border-bottom: 1px dashed var(--line);
  font-size: 0.86rem;
}
.rows dt {
  color: var(--ink-soft);
}
.rows dd {
  margin: 0;
  font-weight: 700;
  min-width: 0;
  overflow-wrap: anywhere;
}
.totals {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.5rem;
}
.t-label {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--gold);
}
.t-val {
  font-size: 0.92rem;
  font-weight: 700;
}
.price {
  font-family: var(--font-display);
  font-size: 2.2rem;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.on-request p {
  font-size: 0.9rem;
  font-weight: 700;
  margin-top: 0.15rem;
}
.price-note {
  font-size: 0.8rem;
  color: var(--ink-soft);
}
.next {
  width: 100%;
}
.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.missing {
  font-size: 0.82rem;
  color: var(--ink-soft);
  text-align: center;
  margin-top: -0.4rem;
}
.mobile-bar {
  display: none;
}
.summary-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-height: 28px;
}
.clear {
  background: none;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 0.3rem 0.8rem;
  font: inherit;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--ink-soft);
  cursor: pointer;
}
.clear:hover {
  border-color: var(--ink-soft);
  color: var(--ink);
}
.clear.confirm {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-ink);
}
.phone-preview {
  display: none;
}
.tier-switch {
  display: none;
}

@media (max-width: 960px) {
  .layout {
    grid-template-columns: 1fr;
  }
  .phone-preview {
    display: block;
    max-width: 320px;
    width: 100%;
    margin: 0 auto;
  }
  .summary {
    position: static;
  }
  .builder {
    padding-bottom: 96px;
  }
  .mobile-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 40;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.7rem var(--gutter) calc(0.7rem + env(safe-area-inset-bottom, 0px));
    background: var(--bone-light);
    border-top: 1px solid var(--line);
  }
  .mb-price {
    font-family: var(--font-display);
    font-size: 1.6rem;
    font-weight: 600;
  }
  .mb-kg {
    color: var(--ink-soft);
    font-size: 0.82rem;
    flex: 1;
    min-width: 0;
  }
}
@media (max-width: 640px) {
  .tiers-grid.two {
    grid-template-columns: 1fr;
  }
  .phone-off {
    display: none;
  }
  /* perjungiklis jau rodo aukšto pavadinimą */
  .tiers-grid.two :deep(.tier-title) {
    display: none;
  }
  .tier-switch {
    display: grid;
    grid-template-columns: 1fr 1fr;
    padding: 4px;
    gap: 4px;
    border-radius: 999px;
    background: var(--soft);
  }
  .tier-switch button {
    border: 0;
    border-radius: 999px;
    padding: 0.55rem 0.5rem;
    background: transparent;
    color: var(--ink-soft);
    font: inherit;
    font-weight: 700;
    font-size: 0.85rem;
    cursor: pointer;
  }
  .tier-switch button.on {
    background: var(--accent);
    color: var(--accent-ink);
  }
}
@media (max-width: 560px) {
  .tiles.three,
  .tiles.four {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .step {
    padding: 1.1rem;
  }
}
</style>
