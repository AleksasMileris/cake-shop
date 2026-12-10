# Decision log

Every decision for this project, numbered so it can be referenced ("as decided in D12").
Details live in `DECISIONS.md` (business, product) and `DESIGN.md` (visual rules); this file is the index.

**How to use it**
- New decision: add a row with the next number, today's date and who decided.
- Changed decision: don't delete the old row. Mark it `replaced by Dxx` and add the new one. When a new request contradicts an active row, Claude points it out before building.
- **Who:** A = Aleksas, O = owner (via Aleksas), C = Claude's proposal accepted.

## Business (owner)

| ID | Date | Decision | Who | Status |
|---|---|---|---|---|
| D01 | 2026-11-19 | Working name **Saldi Akimirka**, Klaipėda. Final name and logo still open. | A, O | active |
| D02 | 2026-11-19 | Brand voice only, no owner name or photo. | A | replaced by D20 |
| D03 | 2026-11-19 | Deposit per kg for online orders with delivery. | A | replaced by D21 |
| D04 | 2026-11-19 | Only small company orders (home kitchen). | A | replaced by D22 |
| D05 | 2026-11-19 | Diet options include lactose-free. | C (guess) | replaced by D23 |
| D20 | 2026-11-25 | Owner's name and photo are welcome (not added yet). | O | active |
| D21 | 2026-11-25 | No deposit for now; pay at pickup, cash or transfer. | O | active |
| D22 | 2026-11-25 | Company orders: open to offers, no fixed limit. | O | active |
| D23 | 2026-11-25 | Diet: gluten-free (pricier) and less sweet; **no lactose-free**. | O | active |
| D24 | 2026-11-25 | Real prices: cake 30 €/kg, figurines/photo +5–10 €, bento 15 €, macarons 4/8/16 = 10/20/40 €, jars 2,50–3 €. Lead time 4–5 days. | O | active |
| D25 | 2026-11-25 | Pickup always; delivery priced by distance. Invoices and gift certificates possible. | O | active |

## Visual design

| ID | Date | Decision | Who | Status |
|---|---|---|---|---|
| D06 | 2026-11-19 | Ivory / bone base color. | A | active |
| D07 | 2026-11-19 | Square corners everywhere (read from "rounded bootstrap borders isn't my thing"). | C (misread) | replaced by D08 |
| D08 | 2026-11-19 | **Rounded corners wanted**; only the Bootstrap look is unwanted. Hand-written CSS. | A | active |
| D09 | 2026-11-19 | Berry red accent. | C | replaced by D19 |
| D15 | 2026-11-19 | **No decorative motion** (no morphing icons, sliding panels, wiggles). | A | active |
| D17 | 2026-11-19 | First home-page version is the preferred look (arched hero, badge, icon cards). | A | active |
| D18 | 2026-12-08 | Fonts: keep Cormorant Garamond + Nunito Sans. Shortlist: Marcellus + Mulish, Fraunces + Manrope. | A | active |
| D19 | 2026-12-08 | Colors **"Espresso"** (ivory + dark brown + gold). | O | active |

## Navigation & layout

| ID | Date | Decision | Who | Status |
|---|---|---|---|---|
| D10 | 2026-11-19 | Top tabs that scroll to sections of the home page. | C | replaced by D11 |
| D11 | 2026-11-19 | Left "Turinys" chapter outline. | A (suggested) | replaced by D12 |
| D12 | 2026-11-19 | No in-page navigation. Alternatives (dots, chapter strip, floating pill, progress line) were all rejected. | A | active |
| D13 | 2026-11-19 | "Parduotuvė" and "Užsakyti" merged into **one order button**. | A | active |
| D14 | 2026-11-19 | Header: ☰ Meniu dropdown left, brand centered, **cake-shaped Užsakyti** right, full width, 80px tall. | A | active |
| D16 | 2026-11-19 | "Tortai ir skoniai" menu page with the product list; other pages live in the ☰ dropdown. | A | active |

## Ordering & builder

| ID | Date | Decision | Who | Status |
|---|---|---|---|---|
| D26 | 2026-12-08 | Užsakyti offers two paths: ready-made cakes, or "Susikurkite savo" builder. | A | active |
| D27 | 2026-12-08 | Builder steps: shape → size → tiers → layers → flavors → decoration, each **unlocking after the previous**. | A | active |
| D28 | 2026-12-08 | Sizes: Bento 12 cm, 16, 18 cm; rectangle width × length via 15–50 quick buttons + typed value, **no number spinners**. | A | replaced by D41 |
| D29 | 2026-12-08 | **Each layer and each tier can have its own flavor**; the first pick fills empty layers; the top tier can copy the bottom. | A | active |
| D30 | 2026-12-08 | Flat side-view cake drawing with numbered layers; **3D is overkill**. | A | active |
| D31 | 2026-12-08 | Servings shown as a range at **150–200 g per person**, labelled as a recommendation on its own line. | A | active |
| D32 | 2026-12-08 | Layer rows: biscuit squarer, filling fully rounded. Picker keeps a fixed height (no jumping). | A | active |
| D33 | 2026-12-08 | **Phone first**; on phones two tiers are shown one at a time with a switch. | A | active |
| D34 | 2026-12-08 | Choices are saved in the browser; "Išvalyti pasirinkimus" with second-tap confirmation. | A | active |
| D35 | 2026-12-08 | No backend or payments yet: the order becomes a message the customer sends. | C | active |
| D41 | 2026-12-08 | Rectangle: **standard sizes first** (10×15, 15×15, 20×30, 25×35, 30×40 ⚠ examples, with servings; small ones show a small rectangle cake is possible) plus a **"Kitas dydis"** tile that opens the custom width × length picker (10–50 cm). No contact form for sizes. A slider was considered; **buttons kept** (exact cm in one tap, easier on phones). Round sizes unchanged. | A | active |
| D42 | 2026-12-08 | **Hide weight and price** for custom and ready-made cakes until the owner sends a size → weight table; show "Kainą patvirtinsime susisiekę" (price on request). Bento keeps its fixed 15 € and the owner's 0,5–0,6 kg. Later, show **ranges** from her table (e.g. "16 cm · ~1–1,5 kg · 30–45 €"), switched by `showEstimate` in `builder.ts`. Reason: a formula guess can scare clients off or contradict the owner's quote. | A | active |
| D43 | 2026-12-08 | **Two-tier rectangles only when both sides are at least 20 cm** (`minTwoTierSide` in `builder.ts`). Smaller ones (10×15, 15×15, custom like 15×40) are single-tier; the option is greyed out with the reason, and switching to a small size resets to one tier. Round sizes unchanged; Bento stays single-tier. | A | active |
| D44 | 2026-12-08 | Layer list **looks like the cake**: narrow (max 290px, top tier max 240px), rows stacked tightly on a plate line, each row tinted with its chosen flavor. Selection stays as in D29 (list + picker, first pick fills empties). Considered and not chosen: tapping layers on the cake drawing with an arrow (B), one layer at a time (C); comparison https://claude.ai/artifact/ApvK97F6xLgiSmkR6U4eiZ. | A | active · **redesign planned** (user, 2026-12-10) |

## Product & process

| ID | Date | Decision | Who | Status |
|---|---|---|---|---|
| D36 | 2026-11-19 | Phone app = installable web app (PWA), not a store app. | A | active |
| D37 | 2026-11-19 | Įmonėms page first; company accounts only if demand appears. | A | active |
| D38 | 2026-11-19 | Stack: Vue 3 + Vite + TypeScript + Pinia. Content in `src/config/*.ts`. | C | active |
| D39 | 2026-12-08 | Preferences and decisions live in separate indexed files (`../CLAUDE.md`). | A | active |
| D40 | 2026-12-08 | Contradictions with this log are pointed out before building. | A | active |
