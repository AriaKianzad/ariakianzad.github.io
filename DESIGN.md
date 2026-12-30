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
| Text 3 | `#5D6274` | `#B2B5C4` | Metadata; still AA on raised surfaces |
| Link | `#2937D6` | `#AAB2FF` | Text links and navigation |
| Link hover | `#1F2AA8` | `#DCE0FF` | Explicit high-contrast hover state |
| Link pressed | `#172080` | `#B0B8FF` | Explicit pressed state, including raised controls |
| Primary action | `#3949FF` | `#D8F36A` | Primary CTA with mode-specific on-color |
| Focus | `#2937D6` | `#D8F36A` | Keyboard focus indicator |
| Control border | `#7B8091` | `#7A8098` | Visible boundaries on neutral controls |
| Footer | `#171A2B` | `#10121E` | Persistent dark structural surface |

## Article Paper mode
- Paper ground: `#EEF0F4`; raised surface: `#F8F9FB`; recessed surface: `#E4E7ED`.
- Text roles: `#202437`, `#454B60`, and `#626A7C`; link: `#3542D8`.
- Paper remains an article-only reading preference. Outside articles it maps to the shared Light mode.

## Semantic states
- Every interactive control defines default, hover, pressed, focus-visible and disabled states, including the header CTA and footer/social links.
- Hover/pressed colors are explicit tokens; opacity and filters are not used to simulate disabled or hover states.
- Neutral controls use a mode-aware surface ramp; link and action colors retain their own text/fill pairings in every state.
- Status roles include semantic text, on-color, tinted surface and border tokens for danger, success, warning and information.
- Browser details are themed too: text selection, caret, native scrollbars, form accent color and focus rings.
- Primary actions use `--action` / `--on-action`; secondary controls remain neutral.
- Danger, success, warning and info are independent semantic colors, never borrowed from the brand accent.
- Footer links use a dedicated high-contrast link pair; hover uses the lime signal.
- The article's Paper reading mode remains distinct but uses a cool neutral ground. Paper maps to Light outside the article.
- The book microsite is intentionally isolated in Light mode and shares the light palette.

## Accessibility and verification
- Normal text and links: WCAG AA 4.5:1 minimum.
- Control boundaries and focus indicators: 3:1 minimum against adjacent surfaces.
- Status colors always have a text label; color alone never communicates state.
- `npm run test:colors` checks Light, Dark and Paper text/link contrast on page, card, hover and recessed surfaces; control states; action/status pairings; footer links; borders; focus; and theme-toggle icons.
- Responsive layout, focus visibility, reduced motion and 44px touch targets remain part of the production gate.

## Typography and geometry
- Primary: Estedad variable; Geist Mono for technical metadata only.
- Body measure: 65–72ch; Persian reading line-height around 1.7–1.95.
- Spacing uses a 4px base; controls target 44px where practical.
- Radius tiers remain restrained and component-specific.

### Telegram invitation dialog
- Remove the eyebrow label entirely; the headline is the entry point and the copy should not repeat a secondary tagline.
- Light and Paper CTA: cobalt `#2937D6` with white text, hover `#1F2AA8`. Never use a pale/periwinkle fill with white text.
- Dark CTA: signal lime `#D8F36A` with deep-ink text `#151725`; hover `#E8FA91`.
- Close control: coral fill with a theme-appropriate dark/light glyph; hover deepens or brightens coral without losing contrast. Keep the keyboard focus ring circular and clearly visible.
- Keep the dialog expressive through restrained overlapping color fields, a fine orbital outline and a strong headline accent. Decorative layers stay behind content and never interfere with reading or focus.
- Maintain reduced-motion behavior, 44px touch targets, and WCAG AA text contrast for all button states.

## Deliberate exceptions
- Three.js orbit animation remains the site's visual signature, with a reduced-motion fallback.
- Blog reading tools retain Light, Paper and Dark choices; article-specific reading settings do not alter the book microsite.
- Portfolio and blog keep distinct headers and footers because their information architectures differ.

## Telegram invitation dialog
- Keep the invitation compact and editorial, but give its visual accents enough saturation to read clearly against the neutral surface.
- Use the established cobalt/periwinkle, coral and lime signals with a more decisive three-stop rule, a stronger vertical accent and controlled color fields. Decorative color must not reduce text contrast.
- In Dark mode, use the semantic lime primary-action pairing (`#D8F36A` on deep ink); Light and Paper retain their cobalt action pairing.
- The close control keeps a circular keyboard-focus indicator. Component focus styles must override the generic blog button radius without removing visible focus.
- Preserve theme-specific foreground, muted text, border, hover, pressed and reduced-motion behavior.
