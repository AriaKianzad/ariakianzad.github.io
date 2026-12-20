# Design system — Conservatory Editorial

## Direction
A research-led personal brand and editorial publication. The portfolio communicates professional clarity; the blog prioritizes sustained reading. Both share the same visual language without forcing identical page anatomy.

## Palette
Palette source: Oxfords `Conservatory` (deep green, sky blue, clay). The palette is used on neutral grounds rather than tinting every surface.

- Lead: forest green `#293D25` — identity, emphasis, primary editorial markers.
- Support: sky blue `#4A91BF` — secondary visual signal and selected graphic details. Use its darker ink `#315F7D` for text on light surfaces.
- Pop: clay `#A97F62` — restrained visual punctuation, not status or error; use `#76523C` for text on light surfaces.
- Neutrals: cool grey-green surfaces, near-black green ink, and low-contrast structural rules.
- Semantic states remain separate from brand colors; destructive/error states must not borrow the lead or pop.

## Reading modes
- Light: white surface with dark green-neutral text; default for general reading and strong typographic clarity.
- Paper: muted green-grey surface (`#F1F4ED`) with a warm-neutral, dark ink. It softens the white field without using a yellow/beige cast.
- Dark: deep green-black surfaces (`#151D18`, `#202B23`) with lifted text and calmer chromatic accents. Designed as a separate theme, not an inverted light theme.

These are user-selected presentation preferences, not claims that one mode is universally easier on the eyes. Font scaling and mode selection persist locally. The CMS shell theme is a separate setting; unsupported legacy shell values normalize to Paper and do not override the reader's independent Light/Paper/Dark control. A stored editorial accent can override the default accent, while the unset fallback remains forest green.

## Typography
- Primary: Estedad variable, retained across Persian and English editorial content.
- Monospace: Geist Mono for technical metadata only.
- Body measure: target 65–72ch; body leading around 1.7–1.95 for Persian reading.
- Hierarchy: display, section heading, body, metadata; article H1 remains clearly stronger than internal H2/H3.

## Layout and interaction
- Spacing follows a 4px base; larger section gaps use 24–40px increments.
- Controls target 44px touch size where practical.
- Focus indicators remain visible and use the support ink.
- Motion respects `prefers-reduced-motion`; decorative motion must never carry essential information.
- Portfolio and blog retain existing route structure, navigation labels, content, CMS behavior and SEO metadata.

## Deliberate exceptions
- Three.js orbit animation retains motion as a brand signature, with a reduced-motion static render.
- Article reading controls remain visible because they change text size and reading surface.
- Blog and portfolio retain distinct headers/footers because they serve different information architectures.
