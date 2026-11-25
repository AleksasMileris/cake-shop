/**
 * ============================================================
 *  VISA VERSLO INFORMACIJA VIENOJE VIETOJE
 *  (All business info lives here — edit this file to update the site.)
 *
 *  Paliktas tuščias laukas ('') tiesiog nebus rodomas svetainėje.
 *  Turinys pagal savininkės atsakymus (2026-11-25).
 * ============================================================
 */

export const site = {
  /** Verslo pavadinimas: darbinis, galutinis dar svarstomas. */
  name: 'Saldi Akimirka',
  tagline: 'Tortai & Desertai',
  city: 'Klaipėda',

  hero: {
    title: 'Rankų darbo desertai jūsų šventėms',
    subtitle:
      'Tortai, bento tortukai, macarons ir desertai pagal užsakymą Klaipėdoje. Kiekvienas tortas sukuriamas pagal jūsų norus.',
  },

  /** „Apie mus“. Kiekviena eilutė yra atskira pastraipa. */
  about: {
    title: 'Estetiška, skanu, išskirtinai',
    paragraphs: [
      'Kiekvieną tortą kuriame individualiai, pagal jūsų norus ir progą. Skonių pasirinkimas platus, nes mėgstame eksperimentuoti.',
      'Visus sluoksnius gaminame patys iš aukštos kokybės produktų: be pusfabrikačių ir be kibiruose pirktų įdarų.',
      'Didžiausias džiaugsmas mums yra išgirsti, kad su meile pagamintas tortas papuošė jūsų šventę.',
    ],
  },

  contact: {
    phone: '', // savininkė sutiko rodyti, bet numeris dar neatsiųstas
    email: '', // sutiko rodyti, adresas dar neatsiųstas
    instagram: 'https://www.instagram.com/saldi_akimirka6/',
    instagramHandle: '@saldi_akimirka6',
    facebook: '', // sutiko rodyti, nuoroda dar neatsiųsta
    address: 'Klaipėda', // tikslų atsiėmimo adresą rodyti galima, kai bus atsiųstas
    hours: '',
  },

  ordering: {
    /** Standartinis užsakymo terminas. Išimtys derinamos tiesiogiai. */
    leadDays: '4–5',
    pickup: 'Atsiėmimas Klaipėdoje visada galimas',
    delivery: 'Pristatymas galimas, kaina priklauso nuo atstumo ir laiko',
    /** Šiuo metu avanso neimama. Avansas (apie pusę sumos) gali būti įvestas vėliau. */
    payment: 'Avanso šiuo metu neimame. Atsiimdami mokate grynais arba pavedimu.',
  },

  /** Specialūs poreikiai: TIK tai, ką tikrai darote. Tuščias masyvas – skiltis nerodoma. */
  dietOptions: ['Be glitimo', 'Mažiau saldūs'],

  /** Pasitikėjimo eilutė, pvz. 'Veikla registruota VMVT'. Rodyti tik kai tikrai sutvarkyta. */
  registration: '',
}

export type Offer = { title: string; text: string; icon?: string }

export const offers: Offer[] = [
  {
    icon: '🎂',
    title: 'Šventiniai tortai',
    text: 'Gimtadieniams, krikštynoms, jubiliejams. Dizainas pagal jūsų norus.',
  },
  {
    icon: '🍱',
    title: 'Bento tortukai',
    text: 'Maži tortukai dėžutėje su užrašu ar piešiniu. Dovana ar staigmena dviem.',
  },
  {
    icon: '🌸',
    title: 'Macarons',
    text: 'Prancūziški sausainiai dėžutėse po 4, 8 ar 16 vnt.',
  },
  {
    icon: '🍓',
    title: 'Desertai',
    text: 'Desertai indeliuose, mini desertai ir sausainiai.',
  },
]

/**
 * Galerijos nuotraukos. Įdėkite failus į aplanką `public/gallery/`
 * tokiais pavadinimais (arba pakeiskite pavadinimus čia).
 * Kol nuotraukos nėra, rodomas pakaitalas.
 */
export const gallery: { src: string; alt: string }[] = [
  { src: '/gallery/1.jpg', alt: 'Baltas tortas su gėlėmis' },
  { src: '/gallery/2.jpg', alt: 'Bento tortukas su meškiuku' },
  { src: '/gallery/3.jpg', alt: 'Žalias tortas su miško uogomis' },
  { src: '/gallery/4.jpg', alt: 'Dviejų aukštų tortas su uogomis' },
  { src: '/gallery/5.jpg', alt: 'Rožinis tortas su kaspinu' },
  { src: '/gallery/6.jpg', alt: 'Jūrinis tortas su žuvelėmis' },
  { src: '/gallery/7.jpg', alt: 'Šokoladinis tortas su uogomis' },
  { src: '/gallery/8.jpg', alt: 'Tortas su gėlių raštais' },
]

/** Pagrindinė (hero) nuotrauka. */
export const heroImage = '/gallery/hero.jpg'

/** Puslapis „Įmonėms“. Savininkė atvira įvairiems pasiūlymams. */
export const business = {
  title: 'Desertai įmonėms',
  intro:
    'Darbuotojų šventės, dovanos klientams ar renginiai. Esame atviri pasiūlymams: parašykite, ir aptarsime apimtį bei terminus.',
  services: [
    {
      title: 'Darbuotojų šventės',
      text: 'Tortas ar bento tortukai kolegos gimtadieniui, jubiliejui ar komandos pasiekimui paminėti.',
    },
    {
      title: 'Dovanos klientams',
      text: 'Macarons dėžutės, bento tortukai ar tortų dovanų sertifikatai šventėms ir padėkoms.',
    },
    {
      title: 'Renginiai',
      text: 'Tortai, desertai indeliuose ir mini desertai. Dideli tortai gali būti surinkti vietoje.',
    },
    {
      title: 'Pasikartojantys užsakymai',
      text: 'Reguliarūs užsakymai biurui ar kavinei. Grafiką suderiname vieną kartą.',
    },
  ],
  invoices: 'Išrašome sąskaitas faktūras ir dovanų sertifikatus.',
}

/**
 * MENIU (puslapis /meniu). Fiksuotas pasirinkimas pagal savininkės atsakymus.
 * `price` tuščias – kaina nerodoma. `tags` – žymės. `image` – nuotrauka iš public/.
 * Šis sąrašas vėliau bus tortų konstruktoriaus pagrindas.
 */
export type MenuItem = { name: string; desc?: string; price?: string; tags?: string[] }
export type MenuCategory = {
  id: string
  title: string
  note?: string
  image?: string
  items: MenuItem[]
}

/** KOL TRUE, puslapyje rodomas pranešimas „Pavyzdinis meniu“. */
export const menuIsExample = false

export const menu: MenuCategory[] = [
  {
    id: 'tortai',
    title: 'Šventiniai tortai',
    note: 'Biskvitą ir kremą renkatės patys. Dydis ir dizainas derinami užsakant.',
    image: '/gallery/4.jpg',
    items: [
      { name: 'Tortas su minimaliu papuošimu', price: '30 €/kg' },
      {
        name: 'Figūrėlės ar foto aplikacija',
        desc: 'Priklauso nuo dizaino',
        price: '+5–10 €',
      },
      { name: 'Biskvitai', desc: 'Vanilinis · Šokoladinis (kakavinis) · Aguoninis' },
      {
        name: 'Kremai',
        desc: 'Kreminio sūrio · Maskarponės · Nutella · Biscoff · Bananinis · įvairūs ganašai ir kiti',
      },
      {
        name: 'Didelis tortas su surinkimu vietoje',
        desc: 'Kai tortas netelpa pro duris ar į šaldytuvą, atvežame ir surenkame vietoje',
        price: 'kaina derinama',
      },
    ],
  },
  {
    id: 'bento',
    title: 'Bento tortukai',
    note: 'Mažiausias mūsų tortas, apie 500–600 g. Su užrašu ar piešiniu.',
    image: '/gallery/2.jpg',
    items: [{ name: 'Bento tortukas', price: '15 €' }],
  },
  {
    id: 'macarons',
    title: 'Macarons',
    image: '/gallery/5.jpg',
    items: [
      { name: 'Dėžutė, 4 vnt.', price: '10 €' },
      { name: 'Dėžutė, 8 vnt.', price: '20 €' },
      { name: 'Dėžutė, 16 vnt.', price: '40 €' },
    ],
  },
  {
    id: 'desertai',
    title: 'Desertai',
    image: '/gallery/7.jpg',
    items: [
      { name: 'Desertai indeliuose', price: '2,50–3 €/vnt.' },
      { name: 'Mini desertai', desc: 'Kaina pagal kiekį ir rūšį' },
      { name: 'Sausainiai', desc: 'Kaina pagal kiekį' },
    ],
  },
  {
    id: 'specialus',
    title: 'Specialūs pageidavimai',
    items: [
      {
        name: 'Be glitimo',
        desc: 'Galima pagaminti, bet brangiau, nes reikia daugiau ir kitokių produktų.',
      },
      {
        name: 'Mažiau saldūs',
        desc: 'Gaivesni tortai su uogų pertepimu. Vis dėlto tai desertas, todėl šiek tiek saldus visada.',
      },
      { name: 'Be laktozės', desc: 'Šiuo metu negaminame.' },
    ],
  },
]
