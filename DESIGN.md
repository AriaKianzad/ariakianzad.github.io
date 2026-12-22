# Design system — Signal / Ink

## Direction
A research-led personal brand and editorial publication. The portfolio should feel decisive, contemporary and high-contrast; the blog keeps the same identity while giving long-form reading its own calmer surfaces. The identity uses a deep ink neutral, saturated cobalt as the lead, acid lime as a small signal and vermilion as a rare warm counterpoint.

## Palette
Palette name: **Signal / Ink**. The page remains neutral; cobalt carries primary emphasis, lime marks selected or high-salience moments, and vermilion is reserved for occasional editorial punctuation. Semantic success, warning and danger colours remain independent.

| Role | Value | Use |
|---|---|---|
| Ink | `#171A2B` | Brand mark, footer, dark structural surfaces |
| Lead cobalt | `#3949FF` | Primary actions, links, focus and key editorial emphasis |
| Support lime | `#D8F36A` | Small highlights, selected markers and the signature favicon detail |
| Pop vermilion | `#F06445` | Rare warm punctuation; never used for success/error states |
| Cool page | `#F4F5F7` | Portfolio and archive ground |
| Raised surface | `#FCFCFD` | Cards, panels and reading-light surface |
| Soft neutral | `#E9EBF1` | Quiet fills, code and grouped content |

The palette is authored as a semantic token graph. Components consume tokens, not ad-hoc colour literals. The main UI remains predominantly neutral, with cobalt and lime reserved for meaningful emphasis.

## Article reading modes
The three modes are independent reading preferences and are not an automatic system inversion.

- **Light** — near-white `#FCFCFD`, crisp dark ink and cobalt links. This is the default when users want the cleanest, brightest page.
- **Paper** — muted neutral-grey `#F0F1EA`, with softer surrounding surfaces but still dark, high-contrast text. It reduces the stark white field without turning the page yellow or beige.
- **Dark** — blue-black `#151725`, raised slate surfaces and warm off-white text. Cobalt lifts to a periwinkle ink and lime stays a restrained highlight. It is intended for low-ambient-light contexts, not as a claim that dark mode is universally easier on the eyes.

All three modes retain the same type scale, article measure, font-size control, focus visibility and user-selected persistence. Contrast targets are checked for normal text and interactive indicators; no state is communicated by colour alone.

## Typography
- Primary: Estedad variable, retained across Persian and English editorial content.
- Monospace: Geist Mono for technical metadata only.
- Body measure: target 65–72ch; body leading around 1.7–1.95 for Persian reading.
- Hierarchy: display, section heading, body, metadata; article H1 remains clearly stronger than internal H2/H3.

## Layout and interaction
- Spacing follows a 4px base; larger section gaps use 24–40px increments.
- Controls target 44px touch size where practical.
- Focus indicators use the cobalt lead and remain visible in every mode.
- Motion respects `prefers-reduced-motion`; decorative motion must never carry essential information.
- Portfolio and blog retain existing route structure, navigation labels, content, CMS behavior and SEO metadata.

## Logo and iconography
The shared AK monogram remains recognizable but is redrawn with a more angular, less ornamental stroke. The tile is ink, the letterforms are cool off-white, and the lime corner marker acts as the single distinctive accent. The same vector source drives the browser favicon, Apple icon rasterization and both public headers.

## Deliberate exceptions
- Three.js orbit animation retains motion as a brand signature, with a reduced-motion static render. A restrained edge scrim remains behind hero copy solely to preserve text legibility.
- Article reading controls remain visible because they change text size and reading surface.
- Blog and portfolio retain distinct headers/footers because they serve different information architectures.
