<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import CakePreview from '@/components/CakePreview.vue'
import PhotoTile from '@/components/PhotoTile.vue'
import { builder } from '@/config/builder'
import { site } from '@/config/site'
import { describe, PRICE_ON_REQUEST, shownEstimate } from '@/lib/cake'
import { useOrderStore } from '@/stores/order'

/*
 * Paskutinis žingsnis: data ir kontaktai. Mokėjimų ir serverio dar nėra,
 * todėl užsakymas paruošiamas kaip žinutė, kurią klientas išsiunčia pats.
 */
const order = useOrderStore()
const est = computed(() => order.estimate)
const shown = computed(() => shownEstimate(est.value))
const rows = computed(() => describe(order.config))
const ready = computed(() => (order.mode === 'ready' ? order.readyCake : undefined))
/** Atidaryta tiesiogiai ar po „Išvalyti“, kai konstruktorius nebaigtas. */
const incomplete = computed(() => order.mode === 'custom' && !order.allDone())

const minDate = (() => {
  const d = new Date()
  d.setDate(d.getDate() + builder.leadDays)
  return d.toISOString().slice(0, 10)
})()

const submitted = ref(false)
const copyState = ref<'' | 'ok' | 'fail'>('')
const errors = ref<string[]>([])

const message = computed(() => {
  const lines = ['Sveiki! Norėčiau užsakyti tortą.', '']
  if (ready.value) lines.push(`Tortas: ${ready.value.name}`)
  for (const [k, v] of rows.value) lines.push(`${k}: ${v}`)
  if (shown.value) {
    lines.push(`Apytikslis svoris: ${shown.value.weight}`, `Kaina: ${shown.value.price}`)
  } else {
    lines.push('Kaina: prašau patvirtinti')
  }
  lines.push(
    '',
    `Data: ${order.date}`,
    `Vardas: ${order.name.trim()}`,
    `Telefonas: ${order.phone.trim()}`,
  )
  if (order.notes.trim()) lines.push(`Pastabos: ${order.notes.trim()}`)
  return lines.join('\n')
})

function submit() {
  const e: string[] = []
  if (!order.date) e.push('Pasirinkite datą.')
  else if (order.date < minDate) e.push(`Data turi būti ne ankstesnė nei ${minDate}.`)
  if (!order.name.trim()) e.push('Įrašykite vardą.')
  if (order.phone.replace(/\D/g, '').length < 8) e.push('Įrašykite telefono numerį.')
  errors.value = e
  if (!e.length) submitted.value = true
}

async function copy(el: HTMLTextAreaElement | null) {
  try {
    await navigator.clipboard.writeText(message.value)
    copyState.value = 'ok'
  } catch {
    el?.select()
    copyState.value = 'fail'
  }
}
const box = ref<HTMLTextAreaElement | null>(null)
</script>

<template>
  <section class="section">
    <div class="container">
      <RouterLink :to="order.mode === 'ready' ? '/parduotuve' : '/parduotuve/kurti'" class="back"
        >← {{ order.mode === 'ready' ? 'Atgal į tortus' : 'Atgal į konstruktorių' }}</RouterLink
      >
      <h1 class="title">Data ir kontaktai</h1>

      <div v-if="incomplete" class="incomplete">
        <p>Tortas dar nesukurtas iki galo.</p>
        <RouterLink to="/parduotuve/kurti" class="btn btn-primary"
          >Grįžti į konstruktorių</RouterLink
        >
        <RouterLink to="/parduotuve" class="btn btn-ghost">Rinktis iš mūsų tortų</RouterLink>
      </div>

      <div v-else class="layout">
        <!-- Torto santrauka -->
        <aside class="cake">
          <div v-if="ready" class="ready-photo">
            <PhotoTile :src="ready.image" :alt="ready.name" :index="1" />
          </div>
          <CakePreview v-else :config="order.config" />
          <h2 v-if="ready">{{ ready.name }}</h2>
          <dl class="rows">
            <div v-for="[k, v] in rows" :key="k">
              <dt>{{ k }}</dt>
              <dd>{{ v }}</dd>
            </div>
          </dl>
          <div v-if="shown" class="totals">
            <span>{{ shown.weight }}</span>
            <strong>{{ shown.price }}</strong>
          </div>
          <p v-else class="note strong">{{ PRICE_ON_REQUEST }}.</p>
          <p class="note">{{ site.ordering.payment }}</p>
        </aside>

        <!-- Forma arba paruošta žinutė -->
        <div class="panel">
          <form v-if="!submitted" class="form" novalidate @submit.prevent="submit">
            <label for="o-date">
              Kada reikės torto?
              <input id="o-date" v-model="order.date" type="date" :min="minDate" required />
              <small
                >Užsakykite bent prieš {{ site.ordering.leadDays }} d. Skubu? Parašykite
                tiesiogiai.</small
              >
            </label>
            <label for="o-name">
              Vardas
              <input id="o-name" v-model="order.name" type="text" autocomplete="name" required />
            </label>
            <label for="o-phone">
              Telefonas
              <input
                id="o-phone"
                v-model="order.phone"
                type="tel"
                autocomplete="tel"
                inputmode="tel"
                placeholder="+370 6xx xxxxx"
                required
              />
            </label>
            <label for="o-notes">
              Pastabos (nebūtina)
              <textarea
                id="o-notes"
                v-model="order.notes"
                rows="3"
                placeholder="Proga, spalvos, alergijos, atsiėmimo laikas…"
              />
            </label>
            <ul v-if="errors.length" class="errors" role="alert">
              <li v-for="e in errors" :key="e">{{ e }}</li>
            </ul>
            <button type="submit" class="btn btn-primary">Paruošti užsakymą</button>
          </form>

          <div v-else class="done">
            <h2>Liko vienas žingsnis</h2>
            <p>Nukopijuokite žinutę ir išsiųskite mums. Atsakysime, patvirtinsime kainą ir datą.</p>
            <textarea
              ref="box"
              class="msg"
              :value="message"
              readonly
              rows="12"
              aria-label="Užsakymo žinutė"
            />
            <div class="actions">
              <button type="button" class="btn btn-primary" @click="copy(box)">
                Kopijuoti žinutę
              </button>
              <a
                v-if="site.contact.instagram"
                :href="site.contact.instagram"
                target="_blank"
                rel="noopener"
                class="btn btn-ghost"
                >Atidaryti Instagram</a
              >
              <a
                v-if="site.contact.email"
                :href="`mailto:${site.contact.email}?subject=${encodeURIComponent('Torto užsakymas')}&body=${encodeURIComponent(message)}`"
                class="btn btn-ghost"
                >Siųsti el. paštu</a
              >
            </div>
            <p v-if="copyState === 'ok'" class="ok" role="status">
              Nukopijuota. Įklijuokite į žinutę.
            </p>
            <p v-if="copyState === 'fail'" class="ok" role="status">
              Nepavyko nukopijuoti automatiškai: tekstas pažymėtas, nukopijuokite jį patys.
            </p>
            <button type="button" class="link" @click="submitted = false">Pakeisti duomenis</button>
          </div>
        </div>
      </div>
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
.title {
  font-size: clamp(2.4rem, 6vw, 3.6rem);
}
.layout {
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  gap: 2rem;
  margin-top: 2rem;
  align-items: start;
}
.cake,
.panel {
  background: var(--bone-light);
  border-radius: var(--radius);
  padding: 1.5rem;
  display: grid;
  gap: 0.9rem;
  min-width: 0;
}
.cake h2 {
  font-size: 1.7rem;
}
.ready-photo {
  aspect-ratio: 4 / 3;
  border-radius: 12px;
  overflow: hidden;
}
.ready-photo :deep(.tile) {
  height: 100%;
  aspect-ratio: auto;
  border-radius: 0;
}
.rows {
  margin: 0;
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
  overflow-wrap: anywhere;
}
.totals {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-weight: 700;
}
.totals strong {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 600;
}
.note.strong {
  font-weight: 700;
  color: var(--ink);
}
.note {
  font-size: 0.82rem;
  color: var(--ink-soft);
}
.form {
  display: grid;
  gap: 1.1rem;
}
.form label {
  display: grid;
  gap: 0.35rem;
  font-weight: 700;
  font-size: 0.9rem;
}
.form small {
  font-weight: 400;
  color: var(--ink-soft);
}
input,
textarea {
  font: inherit;
  padding: 0.7rem 0.85rem;
  border: 1.5px solid var(--line);
  border-radius: 10px;
  background: var(--bone);
  color: var(--ink);
  width: 100%;
  min-width: 0;
}
input:focus,
textarea:focus {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.errors {
  margin: 0;
  padding: 0.75rem 1rem 0.75rem 2rem;
  background: #f6e3dc;
  border-radius: 10px;
  color: #7a2a1c;
  font-weight: 600;
  font-size: 0.9rem;
}
.done h2 {
  font-size: 1.9rem;
}
.done p {
  color: var(--ink-soft);
}
.msg {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 0.85rem;
  line-height: 1.5;
  resize: vertical;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
.ok {
  font-weight: 700;
  color: var(--ink) !important;
}
.link {
  justify-self: start;
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  font-weight: 700;
  font-size: 0.88rem;
  color: var(--ink-soft);
  text-decoration: underline;
  cursor: pointer;
}
.incomplete {
  margin-top: 2rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  padding: 1.5rem;
  border-radius: var(--radius);
  background: var(--bone-light);
}
.incomplete p {
  flex-basis: 100%;
  font-weight: 700;
}
@media (max-width: 860px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
