<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import OptionTile from '@/components/OptionTile.vue'
import CakePreview from '@/components/CakePreview.vue'
import { builder } from '@/config/builder'
import { site } from '@/config/site'
import { describe, formatKg, formatPrice, isBento } from '@/lib/cake'
import { useOrderStore } from '@/stores/order'

/*
 * Tortų konstruktorius: žingsniai vienas po kito, dešinėje gyva torto peržiūra ir kaina.
 */
const order = useOrderStore()
order.startCustom()
const c = order.config
const router = useRouter()

const bento = computed(() => isBento(c))
const est = computed(() => order.estimate)
const rows = computed(() => describe(c))

// Bento visada vieno aukšto.
watch(bento, (isB) => {
  if (isB) c.tiers = 1
})

const sq = builder.square
function clampSquare() {
  const fix = (n: number) => Math.min(sq.max, Math.max(sq.min, Math.round(Number(n) || sq.min)))
  c.width = fix(c.width)
  c.length = fix(c.length)
}

function setShape(shape: 'round' | 'square') {
  c.shape = shape
  if (shape === 'round' && !builder.roundSizes.some((s) => s.d === c.diameter)) c.diameter = 16
}

function next() {
  clampSquare()
  router.push('/parduotuve/uzsakymas')
}

/** Mažos sluoksnių iliustracijos plytelėms. */
const stripes = (n: number) =>
  Array.from({ length: n * 2 - 1 }, (_, i) => (i % 2 === 0 ? 'b' : 'c'))
</script>

<template>
  <section class="section builder">
    <div class="container">
      <RouterLink to="/parduotuve" class="back">← Atgal į užsakymą</RouterLink>
      <h1 class="title">Susikurkite savo tortą</h1>
      <p class="lead">
        Pasirinkite formą, dydį, sluoksnius ir skonius. Kainą matysite iš karto, o galutinę
        patvirtinsime susisiekę.
      </p>

      <div class="layout">
        <ol class="steps">
          <!-- 1. FORMA -->
          <li class="step">
            <h2><span class="n">1</span> Forma</h2>
            <div class="tiles two" role="radiogroup" aria-label="Forma">
              <OptionTile
                label="Apvalus"
                :selected="c.shape === 'round'"
                @select="setShape('round')"
              >
                <svg viewBox="0 0 40 40" class="shape-icon"><circle cx="20" cy="20" r="15" /></svg>
              </OptionTile>
              <OptionTile
                label="Stačiakampis"
                note="matmenys pagal jūsų norą"
                :selected="c.shape === 'square'"
                @select="setShape('square')"
              >
                <svg viewBox="0 0 40 40" class="shape-icon">
                  <rect x="5" y="8" width="30" height="24" rx="2" />
                </svg>
              </OptionTile>
            </div>
          </li>

          <!-- 2. DYDIS -->
          <li class="step">
            <h2><span class="n">2</span> Dydis</h2>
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
                :selected="c.diameter === s.d"
                @select="c.diameter = s.d"
              >
                <svg viewBox="0 0 40 40" class="shape-icon">
                  <circle cx="20" cy="20" :r="6 + (s.d - 10) * 1.3" />
                </svg>
              </OptionTile>
            </div>
            <div v-else class="square-inputs">
              <label for="sq-w">
                Plotis, cm
                <input
                  id="sq-w"
                  v-model.number="c.width"
                  type="number"
                  inputmode="numeric"
                  :min="sq.min"
                  :max="sq.max"
                  @blur="clampSquare"
                />
              </label>
              <span class="times" aria-hidden="true">×</span>
              <label for="sq-l">
                Ilgis, cm
                <input
                  id="sq-l"
                  v-model.number="c.length"
                  type="number"
                  inputmode="numeric"
                  :min="sq.min"
                  :max="sq.max"
                  @blur="clampSquare"
                />
              </label>
              <p class="hint">Nuo {{ sq.min }} iki {{ sq.max }} cm.</p>
            </div>
          </li>

          <!-- 3. AUKŠTAI -->
          <li class="step">
            <h2><span class="n">3</span> Aukštai</h2>
            <div class="tiles two" role="radiogroup" aria-label="Aukštai">
              <OptionTile label="Vienas aukštas" :selected="c.tiers === 1" @select="c.tiers = 1">
                <svg viewBox="0 0 40 40" class="tier-icon">
                  <rect x="6" y="18" width="28" height="16" rx="3" />
                </svg>
              </OptionTile>
              <OptionTile
                label="Du aukštai"
                :note="bento ? 'bento būna tik vieno aukšto' : 'viršutinis mažesnis'"
                :disabled="bento"
                :selected="c.tiers === 2"
                @select="c.tiers = 2"
              >
                <svg viewBox="0 0 40 40" class="tier-icon">
                  <rect x="12" y="8" width="16" height="12" rx="2" />
                  <rect x="6" y="20" width="28" height="14" rx="3" />
                </svg>
              </OptionTile>
            </div>
          </li>

          <!-- 4. SLUOKSNIAI -->
          <li class="step">
            <h2><span class="n">4</span> Sluoksniai</h2>
            <p class="hint">Standartinis tortas turi 4 biskvito ir 3 kremo sluoksnius.</p>
            <div class="tiles two" role="radiogroup" aria-label="Sluoksniai">
              <OptionTile
                v-for="n in builder.layerOptions"
                :key="n"
                :label="`${n} biskvito + ${n - 1} kremo`"
                :note="n === builder.defaultLayers ? 'standartas' : 'žemesnis tortas'"
                :selected="c.layers === n"
                @select="c.layers = n"
              >
                <span class="mini-layers">
                  <i v-for="(s, i) in stripes(n)" :key="i" :class="s" />
                </span>
              </OptionTile>
            </div>
          </li>

          <!-- 5. SKONIAI -->
          <li class="step">
            <h2><span class="n">5</span> Skoniai</h2>
            <h3>Biskvitas</h3>
            <div class="tiles three" role="radiogroup" aria-label="Biskvitas">
              <OptionTile
                v-for="o in builder.biscuits"
                :key="o.id"
                :label="o.label"
                :selected="c.biscuit === o.id"
                @select="c.biscuit = o.id"
              >
                <span class="swatch" :style="{ background: o.color }" />
              </OptionTile>
            </div>
            <h3>Kremas</h3>
            <div class="tiles three" role="radiogroup" aria-label="Kremas">
              <OptionTile
                v-for="o in builder.creams"
                :key="o.id"
                :label="o.label"
                :selected="c.cream === o.id"
                @select="c.cream = o.id"
              >
                <span class="swatch" :style="{ background: o.color }" />
              </OptionTile>
            </div>
            <h3>Įdaras</h3>
            <div class="tiles three" role="radiogroup" aria-label="Įdaras">
              <OptionTile
                v-for="o in builder.fillings"
                :key="o.id"
                :label="o.label"
                :note="o.note"
                :selected="c.filling === o.id"
                @select="c.filling = o.id"
              >
                <span
                  class="swatch"
                  :class="{ empty: !o.color }"
                  :style="o.color ? { background: o.color } : {}"
                />
              </OptionTile>
            </div>
          </li>

          <!-- 6. PAPUOŠIMAS -->
          <li class="step">
            <h2><span class="n">6</span> Papuošimas</h2>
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
          </li>
        </ol>

        <!-- SANTRAUKA -->
        <aside class="summary" aria-label="Jūsų tortas">
          <CakePreview :config="c" />
          <dl class="rows">
            <div v-for="[k, v] in rows" :key="k">
              <dt>{{ k }}</dt>
              <dd>{{ v }}</dd>
            </div>
          </dl>
          <div class="totals">
            <div>
              <span class="t-label">Apytiksliai</span>
              <span class="t-val">{{ formatKg(est.kg) }} · ~{{ est.servings }} porc.</span>
            </div>
            <div class="price">{{ formatPrice(est.priceMin, est.priceMax) }}</div>
          </div>
          <p class="price-note">
            {{ est.isBento ? 'Bento kaina fiksuota.' : `Skaičiuojama ${builder.pricePerKg} €/kg.` }}
            Galutinę kainą patvirtinsime susisiekę.
          </p>
          <button type="button" class="btn btn-primary next" @click="next">
            Toliau: data ir kontaktai
          </button>
        </aside>
      </div>
    </div>

    <!-- Telefone: kaina ir „Toliau“ visada matomi -->
    <div class="mobile-bar">
      <span class="mb-price">{{ formatPrice(est.priceMin, est.priceMax) }}</span>
      <span class="mb-kg">{{ formatKg(est.kg) }}</span>
      <button type="button" class="btn btn-primary" @click="next">Toliau</button>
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
}
.step h2 {
  font-size: 1.7rem;
  display: flex;
  align-items: center;
  gap: 0.7rem;
}
.step h3 {
  font-family: var(--font-body);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--gold);
  margin-top: 0.4rem;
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

.shape-icon,
.tier-icon {
  width: 40px;
  height: 40px;
}
.shape-icon circle,
.shape-icon rect,
.tier-icon rect {
  fill: var(--soft);
  stroke: var(--ink);
  stroke-width: 1.5;
}
.swatch {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.12);
}
.swatch.empty {
  background: repeating-linear-gradient(
    45deg,
    var(--bone),
    var(--bone) 4px,
    var(--line) 4px,
    var(--line) 5px
  );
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

.square-inputs {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.75rem;
}
.square-inputs label,
.field {
  display: grid;
  gap: 0.3rem;
  font-size: 0.85rem;
  font-weight: 700;
}
.square-inputs input {
  width: 110px;
}
input[type='number'],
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
.times {
  padding-bottom: 0.7rem;
  font-weight: 700;
  color: var(--ink-soft);
}
.square-inputs .hint {
  flex-basis: 100%;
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
  grid-template-columns: 7.5rem 1fr;
  gap: 0.5rem;
  padding: 0.4rem 0;
  border-bottom: 1px dashed var(--line);
  font-size: 0.88rem;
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
.price-note {
  font-size: 0.8rem;
  color: var(--ink-soft);
}
.next {
  width: 100%;
}
.mobile-bar {
  display: none;
}

@media (max-width: 960px) {
  .layout {
    grid-template-columns: 1fr;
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
    font-size: 0.85rem;
    flex: 1;
  }
}
@media (max-width: 560px) {
  .tiles.three {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .step {
    padding: 1.1rem;
  }
}
</style>
