<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
import PhotoTile from '@/components/PhotoTile.vue'
import CakeIcon from '@/components/CakeIcon.vue'
import { readyCakes } from '@/config/builder'
import { site } from '@/config/site'
import { configFromReady, estimate, shownEstimate } from '@/lib/cake'
import { useOrderStore } from '@/stores/order'

/*
 * „Užsakyti“: du keliai. Paruoštas tortas iš sąrašo arba savo tortas konstruktoriuje.
 */
const order = useOrderStore()
const router = useRouter()

const cards = readyCakes.map((cake) => {
  const e = estimate(configFromReady(cake))
  const size = e.isBento
    ? 'Bento, 12 cm'
    : `${cake.diameter} cm${cake.tiers === 2 ? ', 2 aukštai' : ''}`
  // Kaina ir svoris rodomi tik Bento, kol savininkė nepatvirtino svorių lentelės (D42).
  const shown = shownEstimate(e)
  return {
    cake,
    meta: shown ? `${size} · ${shown.weight}` : size,
    price: shown?.price ?? '',
  }
})

function orderReady(id: string) {
  order.chooseReady(id)
  router.push('/parduotuve/uzsakymas')
}

const o = site.ordering
</script>

<template>
  <section class="section">
    <div class="container">
      <span class="eyebrow">Užsakymas</span>
      <h1 class="title">Užsakyti tortą</h1>
      <p class="lead">Išsirinkite vieną iš mūsų tortų arba susikurkite savo.</p>

      <div class="paths">
        <a href="#paruosti" class="path">
          <span class="path-label">Mūsų tortai</span>
          <span class="path-sub">Pasirinkite paruoštą tortą ir užsakykite vienu paspaudimu</span>
        </a>
        <RouterLink to="/parduotuve/kurti" class="path path-custom">
          <CakeIcon class="path-cake" />
          <span class="path-label">Susikurkite savo</span>
          <span class="path-sub"
            >Forma, dydis, aukštai, sluoksniai ir skoniai, žingsnis po žingsnio</span
          >
        </RouterLink>
      </div>

      <h2 id="paruosti" class="section-title sub">Mūsų tortai</h2>
      <div class="ready-grid">
        <article v-for="(x, i) in cards" :key="x.cake.id" class="ready">
          <div class="ready-photo">
            <PhotoTile :src="x.cake.image" :alt="x.cake.name" :index="i" />
          </div>
          <div class="ready-body">
            <h3>{{ x.cake.name }}</h3>
            <p class="desc">{{ x.cake.desc }}</p>
            <p class="meta">{{ x.meta }}</p>
            <div class="ready-foot">
              <span v-if="x.price" class="price">{{ x.price }}</span>
              <span v-else class="on-request">Kaina susitarus</span>
              <button type="button" class="btn btn-primary" @click="orderReady(x.cake.id)">
                Užsakyti
              </button>
            </div>
          </div>
        </article>
      </div>

      <dl class="terms">
        <div>
          <dt>Terminas</dt>
          <dd>Prieš {{ o.leadDays }} d. Skubu? Parašykite tiesiogiai.</dd>
        </div>
        <div>
          <dt>Atsiėmimas</dt>
          <dd>{{ o.pickup }}. {{ o.delivery }}.</dd>
        </div>
        <div>
          <dt>Mokėjimas</dt>
          <dd>{{ o.payment }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.title {
  font-size: clamp(2.6rem, 6vw, 4.2rem);
  margin-bottom: 0.75rem;
}
.paths {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 2rem;
}
.path {
  display: grid;
  align-content: end;
  gap: 0.35rem;
  min-height: 170px;
  padding: 1.6rem;
  border-radius: var(--radius);
  background: var(--bone-light);
  border: 1.5px solid var(--line);
  text-decoration: none;
}
.path:hover {
  border-color: var(--ink);
}
.path-custom {
  background: var(--accent);
  color: var(--accent-ink);
  border-color: var(--accent);
}
.path-custom:hover {
  background: var(--accent-hover);
}
.path-cake {
  width: 48px;
  height: 48px;
  color: var(--accent-ink);
}
.path-label {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 600;
  line-height: 1.1;
}
.path-sub {
  font-size: 0.92rem;
  opacity: 0.85;
}
.sub {
  margin-top: 3.5rem;
  font-size: clamp(1.9rem, 4vw, 2.6rem);
  scroll-margin-top: calc(var(--header-h) + 16px);
}
.ready-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
}
.ready {
  background: var(--bone-light);
  border-radius: var(--radius);
  overflow: hidden;
  display: grid;
  grid-template-rows: auto 1fr;
}
.ready-photo {
  aspect-ratio: 4 / 3;
}
.ready-photo :deep(.tile) {
  height: 100%;
  aspect-ratio: auto;
  border-radius: 0;
}
.ready-body {
  padding: 1.1rem 1.2rem 1.2rem;
  display: grid;
  gap: 0.35rem;
  align-content: start;
}
.ready h3 {
  font-size: 1.45rem;
}
.desc {
  font-size: 0.88rem;
  color: var(--ink-soft);
}
.meta {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--gold);
}
.ready-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.5rem;
}
.price {
  font-family: var(--font-display);
  font-size: 1.6rem;
  font-weight: 600;
}
.on-request {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--ink-soft);
}
.ready-foot .btn {
  padding: 0.6rem 1rem;
}
.terms {
  margin-top: 3rem;
  border-top: 1px solid var(--line);
}
.terms > div {
  display: grid;
  grid-template-columns: 9rem 1fr;
  gap: 1rem;
  padding: 0.9rem 0;
  border-bottom: 1px solid var(--line);
}
dt {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--gold);
  padding-top: 0.25rem;
}
dd {
  margin: 0;
  color: var(--ink-soft);
}
@media (max-width: 1000px) {
  .ready-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .paths,
  .ready-grid {
    grid-template-columns: 1fr;
  }
  .terms > div {
    grid-template-columns: 1fr;
    gap: 0.15rem;
  }
}
</style>
