---
name: flowLabs
description: An inspection line you can watch working, on a cool blue ground, for a one-person AI and data engineering site
colors:
  ground: "#066caa"
  ground-low: "#044474"
  glow: "#0c76b4"
  veil: "#055a92"
  rule: "#6cc4ee"
  on-ground: "#ffffff"
  on-ground-soft: "#e3f4fd"
  panel: "#074f7e"
  panel-low: "#043555"
  panel-text: "#d8eefa"
  panel-line: "#2f7ba8"
  person-orange: "#ff9254"
  person-orange-hover: "#ffad80"
  person-orange-press: "#f57c36"
  sheet: "#f4fafd"
  ink: "#06263b"
  ink-soft: "#3f5d70"
  sheet-line: "#c9dfeb"
  tile-white: "#ffffff"
  tile-pale: "#b0ebff"
  tile-cyan: "#37c2f1"
  raw-grey-blue: "#86b6d4"
  raw-deep: "#3c82b0"
  raw-pale: "#b5d3e4"
  fault-dark: "#0b3a5c"
  glass-tint: "#a8e8ff"
typography:
  display:
    fontFamily: "Zalando Sans Expanded, Zalando Sans, sans-serif"
    fontSize: "clamp(2.3rem, 5.5vw, 5.5rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Zalando Sans Expanded, Zalando Sans, sans-serif"
    fontSize: "clamp(2rem, 4.3vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  project-title:
    fontFamily: "Zalando Sans Expanded, Zalando Sans, sans-serif"
    fontSize: "clamp(1.8rem, 3.2vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  service-title:
    fontFamily: "Zalando Sans Expanded, Zalando Sans, sans-serif"
    fontSize: "clamp(1.6rem, 2.7vw, 2.6rem)"
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Zalando Sans Expanded, Zalando Sans, sans-serif"
    fontSize: "clamp(1.4rem, 2.1vw, 2rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  figure:
    fontFamily: "Zalando Sans Expanded, Zalando Sans, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Zalando Sans, sans-serif"
    fontSize: "clamp(1.15rem, 1.5vw, 1.4rem)"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Zalando Sans, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Zalando Sans, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1
  small:
    fontFamily: "Zalando Sans, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  paper: "4px"
  skip: "8px"
  button: "12px"
  screen: "14px"
spacing:
  gutter: "clamp(20px, 4.4vw, 72px)"
  section: "clamp(96px, 13vw, 190px)"
  project: "clamp(56px, 7vw, 104px)"
  step: "clamp(28px, 3vw, 44px)"
components:
  button-contact:
    backgroundColor: "{colors.person-orange}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.button}"
    padding: "0 28px"
    height: "56px"
  button-contact-hover:
    backgroundColor: "{colors.person-orange-hover}"
  button-contact-active:
    backgroundColor: "{colors.person-orange-press}"
  button-contact-small:
    backgroundColor: "{colors.person-orange}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "44px"
  header-following:
    backgroundColor: "{colors.veil}"
    textColor: "{colors.on-ground}"
    padding: "8px clamp(20px, 4.4vw, 72px)"
  reading-sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  deep-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.on-ground}"
---

# Design System: flowLabs

## Overview

**Creative North Star: "The Inspection Line"**

The page is a line of work you can watch being checked. Loose, muted tiles arrive on the left, pass a thick glass ring, and leave in order, white to pale cyan. The same 158 tiles make every shape on the page: 154 stand for checked claims, and 4 orange ones stand for claims that could not be confirmed and wait for a person. The numbers are real test results, so the tile counts are content and not decoration.

The ground is a cool, icy blue with a soft lighter glow at both edges. Type is wide and heavy at the top, then plain and quiet for reading. Long text leaves the 3D behind: the approach sits on a deep blue panel and the past work sits on a cool white sheet.

The look rejects the black-and-neon AI page and the template freelancer page. Pale, lime, dark teal and royal blue grounds were tried and turned down. The blue stays cool, never royal.

**Key Characteristics:**
- One cool blue ground, one warm colour with one meaning.
- Large wide headlines beside or above one live 3D shape.
- Flat page: tone changes, thin rules and space do the grouping. Depth belongs to the 3D.
- Every number is countable or says what it was tested on.
- The page is complete without the 3D.

## Colors

Cool mid-to-deep blues, white and pale cyan, with one orange that is kept for people.

### Primary
- **Cool Ground** (#066caa to #044474): the vertical page gradient behind the hero, services, results and contact sections. The 3D backdrop reads the same pair.
- **Edge Glow** (#0c76b4): a soft radial light at the left and right edges of the ground. Never a spot in the middle.
- **Header Veil** (#055a92): the header once it follows the reader, and the soft band behind phone text while tiles are changing places.
- **Sky Rule** (#6cc4ee): the 2px lines and tile-shaped bullets in the approach steps, and the scrollbar.

### Secondary
- **Person Orange** (#ff9254): the contact buttons and the four held tiles. Lighter on hover (#ffad80), deeper on press (#f57c36). Text on it is always Ink. The one exception is the bar in the logo and favicon.

### Tertiary
- **Checked Tiles** (#ffffff, #b0ebff, #37c2f1): the white to pale to cyan ramp once a tile is checked.
- **Raw Tiles** (#86b6d4, #3c82b0, #b5d3e4): muted blue-grey, used before the check.
- **Fault Dark** (#0b3a5c): the one broken record in the fixing shape. A fault is dark, never orange.
- **Glass Tint** (#a8e8ff): the colour light picks up inside the ring. The small pink and violet glints come from the glass itself and are not palette colours.

### Neutral
- **White** (#ffffff) and **Ground Soft** (#e3f4fd): headings and text on the ground; the soft one is for intros, small print and the footer.
- **Deep Panel** (#074f7e to #043555 at 158 degrees), with **Panel Text** (#d8eefa) and **Panel Line** (#2f7ba8): the approach section only.
- **Reading Sheet** (#f4fafd), with **Ink** (#06263b), **Soft Ink** (#3f5d70) and **Sheet Line** (#c9dfeb): past work and background. Cool Ground is reused here for link underlines and focus rings.

### Named Rules

**The Person Rule.** Orange only ever means "a person": the button that reaches flowLabs, and the tiles held for someone to look at. Links, bullets, faults, highlights and decoration use blue or white.

**The Cool Blue Rule.** The ground runs from #066caa to #044474. It is not royal blue, and no page colour is yellow. Colours inside product screenshots are exempt.

**The One Source Rule.** The 3D scene takes its backdrop, tile and glass colours from the variables at the top of `site/style.css`. `--sky` repeats the ground pair, so change both together.

## Typography

**Display Font:** Zalando Sans Expanded (with Zalando Sans, sans-serif)
**Body Font:** Zalando Sans (with sans-serif)

One family in two widths. The expanded cut gives headlines an engineered, machine-label width; the normal cut stays plain for reading. Both are self-hosted variable fonts, weights 200 to 900.

### Hierarchy
- **Display** (600, clamp(2.3rem, 5.5vw, 5.5rem), 1): the hero headline, at most 19ch wide, and the contact headline, at most 16ch. Phones up to 560px wide and 760px tall use 2.05rem in the hero.
- **Headline** (600, clamp(2rem, 4.3vw, 4.25rem), 1.04): one per section. The demos heading inside the work section is smaller, clamp(1.8rem, 3.4vw, 3.25rem).
- **Project title** (600, clamp(1.8rem, 3.2vw, 3rem), 1.12): the lead project. The two demos step down to clamp(1.6rem, 2.6vw, 2.4rem).
- **Service title** (600, clamp(1.6rem, 2.7vw, 2.6rem), 1.06): the six jobs beside the 3D.
- **Title** (600, clamp(1.4rem, 2.1vw, 2rem), 1.12): approach steps, cases and background entries. The ways-to-start terms are smaller, 1.25rem.
- **Figure** (600, 1.1875rem, 1.2): measured results at the right end of a row, in the expanded cut.
- **Lead** (400, clamp(1.15rem, 1.5vw, 1.4rem), 1.45): one intro under a main heading, at most 44ch (50ch in the approach).
- **Body** (400, 1.125rem, 1.55): at most 62ch. Service text is 1.1875rem at 42ch.
- **Label** (600, 1.0625rem, 1): buttons. Text links use weight 600 at body size.
- **Small** (400, 1rem): test conditions, captions, the "why" text and footer. Of the page copy only the phone version of the held-tiles label goes lower, to 0.9375rem.

**The Whole Sentence Rule.** Headings use sentence case and say the thing: "Fixing the AI you already paid for", "154 claims. Every one checked." No small label sits above a heading.

## Layout

Full-width sections share one gutter (clamp(20px, 4.4vw, 72px)) and one large vertical gap (clamp(96px, 13vw, 190px)). There is no centred container. Text starts at the left gutter; the 3D or a screenshot takes the right or the lower half.

The order is hero, six services, counted results, approach, past work, background, contact. The blue ground with 3D opens and closes the page. The approach, work and background sit in one opaque block over it, and the scene stops drawing while that block fills the screen.

- **Hero:** copy at upper left, tiles running full width through the lower 58%.
- **Services and results:** 5 to 7 columns, text left, 3D right. The services share one sticky stage (76vh high, 12vh from the top) while the text scrolls.
- **Approach steps:** 5, 4 and 3 parts across.
- **Lead project:** 12 columns. The main screen runs off the right edge, with two smaller screens below. The demos alternate image and text sides.

At 900px and below the page becomes one column, and each service gets its own 3D stage (46svh) above its text. "How we work" and "Prices" leave the header. At 560px and below "What we do" leaves too, the hero and contact stages join the normal flow, and screenshots switch to phone crops. Three-dimensional shapes are placed by the size and position of page elements marked `data-form` and `data-stage`, so layout stays in the CSS.

## Elevation & Depth

The page has no box shadows and no blur. Order comes from tone: blue ground, deep panel, white sheet. Screens sit flat with a 1px line.

Real depth lives only in the 3D: softly shadowed paper tiles, one light from the upper left, and a thick clear ring with small rainbow edges. The camera stays still; the shape itself leans slightly with the pointer and scroll speed.

One text shadow exists. While tiles are changing places, the services heading gets a tight #044474 halo so passing tiles do not hurt reading (`0 0 .1em, 0 0 .25em, 0 0 .5em`). At 900px and below, a Header Veil band also fades in behind the services text. Both go when the change ends.

**The Flat Page Rule.** Nothing in the page layer floats or casts a shadow. Only the 3D has light.

## Shapes

- **Tile:** an upright paper record, 1.06 by 1.4 with small round corners, printed with one dark heading bar, five grey-blue lines and a small mark. The 9 by 12px bullet in the approach repeats its outline.
- **Ring:** a thick torus with an opening clearly larger than a tile. There is only ever one.
- **Corners:** buttons are gently rounded (12px), product screens slightly more (14px), and the paper invoice nearly square (4px) so it reads as paper. The skip link uses 8px.
- **Lines:** 2px Sky Rule lines above approach steps, 1px lines between result rows and ways to start.

## Components

### Contact button
Solid, plain and always the same colour. Person Orange with Ink text, 12px corners, 56px high (44px in the header). Hover lightens and press deepens over 0.2s; it does not move or grow. Focus is a 3px outline with a 4px offset, white on blue and Cool Ground on the sheet. There is no disabled state.

It appears in the hero, header and contact section. With an address set in `site/config.js` it says "Email us". Without one it says "Message us on Upwork".

### Text link
Weight 600, at least 44px high, always underlined (1.5px). The underline is white on blue and Cool Ground on the sheet. The text says where it goes: "See how Lead Agents works".

### Header
Clear and part of the hero at first. After the hero header leaves the screen it returns fixed and slimmer on Header Veil, sliding down in 0.35s. The Contact button is visible at every width.

### Approach step
Used three times, on the deep panel only. Each row answers three things in this order:
1. **Question:** the client's own question as the title, then what happens.
2. **What you get:** "You get" and three concrete items with tile bullets.
3. **Why:** one short reason in small text, without a label. A borrowed number links to its source.

The titles carry "1.", "2." and "3." because the steps really happen in that order. The three ways to start below are a choice, so they have no numbers.

### Job page
One page per job, without the 3D so it opens fast. Blue ground first: headline and Contact button left, one real screen running off the right edge. Then the sheet: section heading in the left 4 parts, reading in the right 7, using result rows, tile bullets or a numbered list only when the order matters. It closes with a question, the Contact button and links to the other jobs.

### Result rows
Plain description on the left, the count on the right ("40 of 41"), 1px lines between. The test conditions follow straight after, in small text.

### Product screen
A real screen with made-up data, 14px corners and a 1px Sheet Line border. No browser frame, tilt or shadow. Captions say what is happening in the picture.

### The inspection line (signature)
All 158 tiles stay on stage through every shape. Each shape has one small loop that shows its job:

| Section | Shape | Loop |
|---|---|---|
| Hero and contact | Loose stream through the ring into three lanes | Tiles keep flowing |
| Answering enquiries | Tall coil | The ring rides up and down as steps come forward |
| Finding new clients | Loose field of records | The ring glides over it like a lens, and the ones inside straighten up |
| Reading paperwork | Scatter into five lanes | Records are sorted as they pass |
| Running the office | Curved wall | Records turn over in a wave |
| Typing things twice | Two clusters joined by a bridge | Records travel both ways through the ring |
| Fixing AI | Flat wall | One dark record is pulled out, turned, fixed and put back every 8 seconds |
| Results | Grid of 154, 14 by 11 | Tiles come forward in reading order |

The ring is hidden on the curved wall and the results grid, because nothing is being checked there.

**The Two Changes Rule.** Tiles change shape in one of two ways, driven by scroll. *Sweep:* when two shapes share a stage, the ring grows, enters almost edge-on from the left and travels across; each tile sets off as the ring reaches it. *Drop:* when the next shape is further down the page, the ring lies flat above it and the tiles fall through the middle, nearest first. Sweeps only happen between the six services on wide screens. Everything else, and every change at 900px and below, is a drop.

**The Held Tile Rule.** The four orange tiles never go through the opening. In a drop they go down the outside of the ring, then in to their place. In a sweep they step forward while the ring goes by behind them. They wait in a row above each shape, or below the grid in the results section. The hero label explains them once: "Couldn't be confirmed. Held for a person."

**Motion feel.** Travel starts and ends slowly. Scroll is smoothed, and streams pause while tiles change places. The stream arrives fast on load and settles, then hurries a little while the reader scrolls. With a mouse, nearby tiles part gently around the pointer. If frames run late the scene draws fewer pixels.

### Without motion, and without 3D
- **Reduced motion:** the 3D still loads, but as a still. No loops, pointer response, smooth scrolling or header slide. Each shape cuts to the next near the halfway point, with no sweep or drop, and the picture is redrawn only as the page scrolls or resizes. CSS transitions are cut to almost nothing.
- **No WebGL, or a scene error:** the hero keeps its still picture. The empty stages and the held-tiles label are hidden, services become a plain ruled list, and the contact section uses the CSS ground.
- **No JavaScript:** the same content and hero picture, with the stages hidden. The contact buttons still work because their links are in the HTML.

## Do's and Don'ts

### Do:
- **Do** keep orange (#ff9254) for contact buttons and tiles held for a person.
- **Do** keep the ground between #066caa and #044474, with the lighter glow only at the edges.
- **Do** put long reading on the sheet (#f4fafd) or the deep panel (#074f7e to #043555), away from moving tiles.
- **Do** group with space, tone and 1px or 2px lines.
- **Do** keep the results at 154 checked tiles and 4 held ones; change the scene and the words together if the test changes.
- **Do** give a count and its test conditions together.
- **Do** write each approach step as question, what you get, then why.
- **Do** make any new shape work as a still, and keep its section complete without it.

### Don't:
- **Don't** use royal blue, yellow, or black-and-neon.
- **Don't** put content in cards. Use rows, lines and space.
- **Don't** put eyebrows or small labels above headings.
- **Don't** number sections. Numbers belong only to the real three-step approach.
- **Don't** colour a fault orange. Faults are dark blue (#0b3a5c).
- **Don't** send a held tile through the ring, or change a shape in a third way.
- **Don't** add page shadows, blur, or motion for decoration.
- **Don't** show stock photos, invented logos, testimonials or client screens with real data.
