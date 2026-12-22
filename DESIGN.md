# Design system — Signal / Ink

## Direction
A research-led personal brand and editorial publication. The visual language stays editorial and Swiss-functional: cool neutral grounds, decisive typography, deep ink structure, cobalt/periwinkle links, and a restrained lime signal. The site keeps its established identity; the color layer is now semantic and shared across portfolio, archive, article and book surfaces.

## Color architecture
Reference palette → mode-specific ramps → semantic tokens → component states. Components should consume semantic tokens, not raw color values. Light and dark are designed separately; dark is not a CSS inversion.

| Role | Light | Dark | Purpose |
|---|---|---|---|
| Page | `#F4F5F7` | `#151725` | Main canvas |
| Surface | `#FCFCFD` | `#22263A` | Cards, panels, controls |
| Surface 2 | `#E9EBF1` | `#2E334A` | Hover, grouped and recessed surfaces |
| Text | `#171A2B` | `#F2F0E9` | Primary content |
| Text 2 | `#41465A` | `#D0D1DB` | Supporting content |
| Text 3 | `#62677A` | `#B2B5C4` | Metadata; still AA |
| Link | `#2937D6` | `#AAB2FF` | Text links and navigation |
| Primary action | `#3949FF` | `#D8F36A` | Primary CTA with mode-specific on-color |
| Focus | `#2937D6` | `#D8F36A` | Keyboard focus indicator |
| Footer | `#171A2B` | `#10121E` | Persistent dark structural surface |

## Article Paper mode
- Paper ground: `#EEF0F4`; raised surface: `#F8F9FB`; recessed surface: `#E4E7ED`.
- Text roles: `#202437`, `#454B60`, and `#626A7C`; link: `#3542D8`.
- Paper remains an article-only reading preference. Outside articles it maps to the shared Light mode.

## Semantic states
- Every interactive control defines default, hover, pressed, focus-visible and disabled states.
- Hover/pressed colors are explicit tokens; opacity and filters are not used to simulate disabled or hover states.
- Primary actions use `--action` / `--on-action`; secondary controls remain neutral.
- Danger, success, warning and info are independent semantic colors, never borrowed from the brand accent.
- Footer links use a dedicated high-contrast link pair; hover uses the lime signal.
- The article's Paper reading mode remains distinct but uses a cool neutral ground. Paper maps to Light outside the article.
- The book microsite is intentionally isolated in Light mode and shares the light palette.

## Accessibility and verification
- Normal text and links: WCAG AA 4.5:1 minimum.
- Control boundaries and focus indicators: 3:1 minimum against adjacent surfaces.
- Status colors always have a text label; color alone never communicates state.
- `npm run test:colors` checks both theme palettes and their text, action, status, border and focus contrast pairs.
- Responsive layout, focus visibility, reduced motion and 44px touch targets remain part of the production gate.

## Typography and geometry
- Primary: Estedad variable; Geist Mono for technical metadata only.
- Body measure: 65–72ch; Persian reading line-height around 1.7–1.95.
- Spacing uses a 4px base; controls target 44px where practical.
- Radius tiers remain restrained and component-specific.

## Deliberate exceptions
- Three.js orbit animation remains the site's visual signature, with a reduced-motion fallback.
- Blog reading tools retain Light, Paper and Dark choices; article-specific reading settings do not alter the book microsite.
- Portfolio and blog keep distinct headers and footers because their information architectures differ.
