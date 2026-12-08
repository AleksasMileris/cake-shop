# Design: Saldi Akimirka website

The site's visual rules. Follow them for every new page or component.
The general taste behind these rules is in `../notes/design-taste.md`; business decisions are in `DECISIONS.md`.

## Colors ("Espresso", chosen by the owner, Dec 2026)

All colors are tokens at the top of `src/assets/main.css`. Never hard-code a color in a component; use a token. A palette change is a one-file edit.

| Token | Value | Used for |
|---|---|---|
| `--bone` | `#f1eadc` | page background (ivory) |
| `--bone-light` | `#f8f4ec` | cards, panels |
| `--bone-deep` | `#e6dccb` | alternate sections |
| `--soft` | `#e4d9c7` | icon circles, soft backgrounds |
| `--accent` | `#2b211c` | buttons, prices, badges (espresso) |
| `--accent-hover` | `#46362d` | button hover |
| `--accent-ink` | `#f3e9d6` | text on accent |
| `--gold` | `#a8843a` | small labels, eyebrows, dotted leaders, focus of the selected layer |
| `--icing` | `#c9a55a` | icing on the cake button |
| `--ink` / `--ink-soft` | `#1f1915` / `#5f5247` | text |
| `--line` | `#d9cdb8` | borders, dividers |

Rejected palettes: A berry red, B gold (comparison image `../spalvu-variantai.png`).

## Typography

- **Cormorant Garamond** for headings, prices and names (`--font-display`); **Nunito Sans** for text, labels and buttons (`--font-body`).
- If a change is ever needed, offer only the shortlist: **Marcellus + Mulish** or **Fraunces + Manrope**.
- Small labels: uppercase, letter-spacing ~0.16em, gold.
- All Lithuanian letters (ą č ę ė į š ų ū ž) must render; check this with any new font.

## Shapes

- Rounded corners everywhere: `--radius: 16px` for cards and panels, `--radius-lg: 28px`, pills (`999px`) for buttons and chips. **No Bootstrap look and no UI library**, all CSS hand-written.
- Shape carries meaning. In the builder, **biscuit rows are squarer (6px, square number badge)** and **filling rows are full pills (round badge)**.
- Hero photo is an arch (`200px 200px 16px 16px`) with a round, slightly rotated "Rankų darbas" badge.

## Motion

- **None decorative.** No morphing icons, sliding or fading panels, wiggles or bounces. Hover only changes color.
- **Layouts must not jump.** When content swaps in place (like the biscuit/filling picker), reserve the larger size. Both sets sit in one grid cell and only the visible one shows.

## Layout & navigation

- Header spans the full width: **☰ Meniu on the left** (plain dropdown list), **brand centered**, **cake-shaped "Užsakyti" button on the right** (`CakeButton.vue`). The header is 80px tall.
- **One order button only.** Anything meaning "I want a cake" leads to `/parduotuve`.
- Page content max width is 1120px; only the header is full width.
- The home page holds everything (first-version look: arched hero, icon-circle product cards, soft "Kaip užsisakyti" section); other pages live in the ☰ dropdown.
- **Rejected, do not suggest again:**
  - top tabs that only scroll the page
  - the left "Turinys" chapter outline (`ChapterOutline.vue` is unused)
  - dots on the right
  - a chapter strip under the header
  - a floating bottom pill
  - a progress line with a big menu
  - square corners everywhere

## Components & patterns

- **Choices are clickable tiles or chips** (`OptionTile.vue`, flavor chips), not dropdowns. The selected one gets an accent border and a ✓.
- **Numbers are chosen from quick buttons with a "kitas" box to type** (`SizePicker.vue`). Never use native number spinners.
- **Steps that depend on each other unlock in order.** A locked step is dimmed with a one-line note saying what to choose first, and a finished step shows a gold ✓.
- **Phone first.** Most visitors come from phones, so check every page at ~390px. In the builder on phones, the cake drawing also appears inside the flavor step, and two tiers are shown one at a time with an "Apatinis | Viršutinis" switch, so the choices sit right under the layers.
- **Never lose what people chose.** Builder and checkout choices are saved in the browser (`localStorage`) and survive a refresh or a tab switch. There is always an **"Išvalyti pasirinkimus"** (clear selections) button next to the cake, with a second-tap confirmation instead of a dialog.
- **The layer list itself looks like a cake:** narrow, rows touching, tinted with the chosen flavor, sitting on a plate line, with the top tier narrower than the bottom (D44).
- **Drawings stay flat and simple** (`CakePreview.vue`: a side view to scale with numbered layers). 3D is overkill.
- **Prices use café-menu leaders** (name ······ price) in the display font.

## Copy

- Lithuanian. Brand voice ("mes"); the owner's name and photo may be added later.
- Short, plain sentences. Placeholder content is marked ⚠ in config files and must never be presented as real.
