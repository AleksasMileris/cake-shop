# Decisions & lessons learned

Record of what was decided for the cake-shop site and why, so the same questions are not asked again.
Last updated: 2026-11-25 (owner's round-2 answers added).

## The business (from the owner questionnaire, rounds 1 and 2)

Where Aleksas and the owner answered differently, the **owner's answer wins** (round 2, 2026-11-25).

- Working name **Saldi Akimirka** ("Tortai & Desertai"), Klaipėda, Instagram `@saldi_akimirka6`. Final name and logo still open ("dar galvoju"); the AI baker-girl avatar on Instagram is only a placeholder.
- Three words customers should use: **estetiškas, skanus, išskirtinis**. Inspirations: Airomi, Macaroons Art (no favourites beyond that).
- **Owner's name and photo are OK** on the site (changed from round 1), so the page doesn't feel like a dry product list. Not added yet: needs the name and a photo.
- What makes the cakes different: each cake **designed individually** to the customer's wishes, **wide flavor variety**, all layers made in-house from **high-quality products, no semi-finished or bucket fillings**. Owner loves baking, experimenting and good feedback ("made with love").
- **Products:** celebration cakes, bento cakes, macarons, cookies (sausainiai), desserts in jars, mini desserts.
- **Biscuits:** vanilla, chocolate/cocoa, poppy seed. **Creams:** cream cheese, mascarpone, Nutella, Biscoff, banana and more, plus various ganaches.
- **Prices:** cake 30 €/kg with minimal decoration; figurines or photo print +5–10 €; bento 15 €; macarons 4 pcs 10 €, 8 pcs 20 €, 16 pcs 40 €; desserts in jars 2,50–3 €. Prices are shown on the site.
- **Sizes:** smallest is bento (~500–600 g). No upper limit: large cakes can be delivered and assembled on site (priced separately).
- **Diet:** gluten-free possible but more expensive; less sweet possible (fresher cakes with berry layers); **lactose-free not offered**. Keep the list fixed: never "we make anything".
- **Lead time 4–5 days** (simple decor ideally 3–4); order early, popular dates fill up. Exceptions by direct contact.
- **No deposit for now** (trust). If no-shows become a problem, a deposit of about half the price may be introduced. Payment at pickup: **cash or bank transfer**.
- **Pickup always possible**; exact pickup address may be shown. Delivery priced by distance, time and fuel.
- Capacity: no fixed number; same-type cakes are faster to make in quantity.
- **B2B:** home kitchen for now (a cake plus small dessert quantities); owner says **no limits, open to offers**. *Individuali veikla* (maybe MB later), **can issue invoices and cake gift certificates**.
- **Builder idea (owner):** base decorations, chosen flavors and sizes with visible price; for a design not in the list, contact by phone or Messenger and send the idea.
- Instagram photos may be used now; a **photoshoot of the base options** is planned.

Still missing: the actual phone number, email, Facebook link and pickup address (owner agreed to show all of them), opening hours, owner's name and photo, mini dessert and cookie prices, final business name and logo.

## Design

- Colors: **"Espresso"**, chosen by the owner (Dec 2026) from three options (A berry red, B gold, C espresso; comparison image `../spalvu-variantai.png`). Ivory/bone base, near-black brown accent (`--accent: #2b211c`) for buttons, prices and the badge, gold for details and the cake icing.
- All colors live as tokens at the top of `src/assets/main.css` with neutral names (`--accent`, `--soft`, `--icing`, `--gold`…). A future palette change is a one-file edit.
- **Rounded corners are wanted.** What is not wanted is the Bootstrap look. **No UI libraries**: all CSS is hand-written.
- **No decorative motion**: no burger→X morphing, no sliding panels, no wiggling icons.
- The **first home-page version** is the preferred look: arched hero photo with round rotated "Rankų darbas" badge, product cards with icon circles, pink "Kaip užsisakyti" section.
- Distinctiveness (so competitors can't say "we have the same site") should come from a real logo, one signature color and a consistent photo style. Revisit once these exist.

## Navigation & layout

- Header spans the **full screen width**: **☰ Meniu on the left** (plain dropdown list), **brand centered**, **cake-shaped "Užsakyti" button on the right** (`src/components/CakeButton.vue`).
- **One order button only.** "Parduotuvė" and "Užsakyti" were merged: both meant "I want a cake". It leads to `/parduotuve`, which shows how to order now and later holds the cake builder.
- The home page holds everything; other pages live in the dropdown: Pradžia, Tortai ir skoniai (`/meniu`), Įmonėms (`/imonems`), Kontaktai.
- Page content keeps a readable max width (1120px); only the header is full width.

**Rejected (do not suggest again):**
- Top tabs that only scroll the page: they look like they open new pages.
- Left "Turinys" chapter outline: looked wrong. (`src/components/ChapterOutline.vue` is kept but unused.)
- Dots on the right, chapter strip under the header, floating bottom pill, progress line + big menu (compared in https://claude.ai/artifact/Lat5JpfnAVuKci3D7muwrK).
- Square corners everywhere.

## Product & tech direction

- Stack: Vue 3 + Vite + TypeScript, Pinia (for the future cart/builder), vue-router.
- All texts, contacts, menu and business rules live in **`src/config/site.ts`**. Empty fields are hidden on the site.
- **Phone app = installable web app (PWA)** from this same code, not a store app. Not built yet.
- **Cake builder** (later, on `/parduotuve`): pick size, biscuit, cream and a base decoration from the fixed menu, see the price live (30 €/kg + extras), pick a date in a calendar. No deposit for now (owner, 2026-11-25), so payment can stay "at pickup". Custom designs go to phone/Messenger.
- **Įmonėms page now**, company accounts / recurring orders only if real demand appears.
- `/meniu` shows the **owner's real prices and options** (since 2026-11-25, `menuIsExample = false`). It lists biscuits and creams separately because the customer combines them, which is also how the builder should work.

## Market notes (Nov 2026)

- Big Lithuanian brands (Mon Ami, Šokolado meistrai, J. Gulbinienės, Ali šokoladinė) run classic e-shops; none has a cake builder.
- Small bakers mostly take orders via Instagram/Facebook DMs and paslaugos.lt; many Klaipėda requests there go unanswered.
- Airomi (Vilnius macarons, `@airomi_chocolate`): strong brand from one signature color + handwritten logo, people-focused Reels, e-shop + café + vending machines, no custom cakes or B2B offer.

## Lessons learned (working notes)

- If the page shows styles that don't match the files (even after a hard reload), the long-running Vite dev server is stale: stop it and run `npm run dev` again.
- Don't split one file edit into "delete block" + "append block" while the Vite dev server runs: it may cache the half-written file (blank page, "does not provide an export"). Fix: `touch` the file and reload.
- On this Windows machine, very long Bash heredocs can fail to parse; write large files with the editor/Write tool instead. Python is not installed.
- Requests are often short and mixed English/Lithuanian. When a word is ambiguous (e.g. "menu" = the ☰ dropdown, not the `/meniu` page), ask or state the interpretation first.
- Showing options as a live comparison page worked well for deciding, but the final choice was the simplest one.
