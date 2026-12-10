# Decisions & lessons learned

Record of what was decided for the cake-shop site and why, so the same questions are not asked again.
The numbered index of all decisions (with replaced ones) is in **`DECISION-LOG.md`**; this file holds the details.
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

All visual rules (colors, fonts, shapes, motion, navigation, rejected options) are in **`DESIGN.md`**. Comparisons used for the decisions: navigation https://claude.ai/artifact/Lat5JpfnAVuKci3D7muwrK, fonts https://claude.ai/artifact/K7eC724WdXWb9Ji5eHoUXt, colors `../spalvu-variantai.png`.

## Product & tech direction

- Stack: Vue 3 + Vite + TypeScript, Pinia (for the future cart/builder), vue-router.
- All texts, contacts, menu and business rules live in **`src/config/site.ts`**. Empty fields are hidden on the site.
- **Phone app = installable web app (PWA)** from this same code, not a store app. Not built yet.
- **Ordering flow (built Dec 2026, branch `order-builder`):** the "Užsakyti" button leads to `/parduotuve` with two paths. **Mūsų tortai** shows ready-made cakes, each orderable with one click. **Susikurkite savo** opens the builder at `/parduotuve/kurti`. Both end at `/parduotuve/uzsakymas` (date, name, phone, notes).
- **Builder steps, in order:** shape (round / rectangle) → size (round: Bento 12 cm with a fixed 15 €, 16, 18 cm; rectangle: width × length from quick buttons 15–50 cm or typed by hand, no number spinners) → tiers (1 or 2; the top tier is 6 cm smaller; bento only 1) → layers (3 or 4 biscuit layers, filling layers = one fewer; standard 4 + 3) → flavors → decoration and an optional inscription.
- **Each step unlocks only after the previous one is chosen** (user request, Dec 2026). The price appears once a size is picked; "Toliau" is disabled until everything is chosen.
- **Flavors per layer and per tier:** every biscuit layer and every filling layer can differ (e.g. vanilla / chocolate / vanilla; mango / strawberry / chocolate). Two-tier cakes show the bottom and top tier side by side, each with its own layers. To stay quick, the first pick fills all empty layers of that type, and "Tokie patys skoniai kaip apačioje" copies the bottom tier to the top. Fillings = creams + fruit/berry options in one list.
- **Price display (D42):** weight and price are hidden except for Bento until the owner sends real weights per size; then show ranges, not single numbers. The volume formula below stays in the code for that later use.
- The live **side-view drawing** stays flat (a 3D cake was judged overkill), with layers numbered 1 = bottom, the selected layer outlined, and unchosen layers hatched. Next to it are the estimated weight, **servings as a range at 150–200 g per person**, and the price: 30 €/kg plus decoration extras, while bento has a fixed price.
- **Weight estimate:** biscuit layer 2 cm, cream 1 cm, coating 0,5 cm, density 0,65 g/cm³. Checked against the owner's numbers: 16 cm ≈ 1,5 kg, bento ≈ 0,6 kg. All options and these factors live in `src/config/builder.ts`; the math is in `src/lib/cake.ts`; order state is in the Pinia store `src/stores/order.ts`.
- **Choices persist** in `localStorage` (key `saldi-akimirka-uzsakymas-v1`, see `persistOrder` in `src/stores/order.ts`); "Išvalyti pasirinkimus" resets the builder. Checkout sends people back to the builder if it isn't finished.
- **No backend or payments yet.** Checkout builds the order as a message the customer copies and sends via Instagram (or email once one is set). The owner confirms the price and date. No deposit (owner, 2026-11-25).
- **Placeholders (⚠ in `builder.ts`):** the fillings list (strawberry, raspberry, forest berries, caramel) and the 4 ready-made cakes are examples. Biscuits and creams come from the owner's answers.
- **Questions for the owner about the builder:** other biscuits, and whether she makes "paplotėliai" (thin baked layers, honey-cake style); real filling list; can biscuits be mixed in one cake; other round sizes (20/22/24 cm?); rectangle min/max and which standard rectangle sizes to offer (now 10×15, 15×15, 20×30, 25×35, 30×40 as examples); which two-tier size combinations, and whether two tiers also cost 30 €/kg; 5 layers possible?; bento layers and flavor choice; list of base decorations with prices; **real weight per size** (16, 18 cm, two-tier, each rectangle) and whether 3 vs 4 layers changes it much; whether to show prices on the site at all; which 4–8 cakes to show as ready-made (photo + recipe).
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
- How to work with Aleksas (language, ambiguity, git, the owner) is in `../notes/working-style.md`.

## Next up (to-do)

- **Redesign the flavor step (D44)**, requested 2026-12-10. Observations from the user's screenshot:
  - The choices box is much taller than the 3 biscuit options need (its height is fixed for the 11 filling options, see D32), so it looks half empty.
  - The two tier lists plus the box below take a lot of vertical space.
  - The layer rows still read as form fields more than as a cake.
  - "Tokie patys skoniai kaip apačioje" floats between the columns.
  Bring options as a comparison page first (preference: undecided → options artifact), and keep D29 / D32 / "no jumping" in mind.
