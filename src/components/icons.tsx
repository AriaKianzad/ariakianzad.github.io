import type { SVGProps } from "react";
import paths from "@/lib/social-icons.json";
import type { SocialId } from "@/lib/site";

/**
 * Social glyphs use Simple Icons geometry (24x24 viewBox, filled, CC0):
 * youtube/instagram/x/unsplash/telegram from Simple Icons, linkedin from
 * simple-icons@9 (the glyph was removed from the set at v10). Vendored in
 * assets-src/icons/ and extracted to src/lib/social-icons.json.
 *
 * Icons are decorative; interactive elements that contain only an icon must
 * provide their own accessible name.
 */

type IconProps = SVGProps<SVGSVGElement>;

const socialPaths = paths as unknown as Record<SocialId, string | null>;

export function SocialIcon({ id, ...rest }: { id: SocialId } & IconProps) {
  const d = socialPaths[id];
  if (!d) return null;
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...rest}>
      <path d={d} />
    </svg>
  );
}

/** GitHub mark used for the portfolio's additional profile link. */
export function GitHubIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path d="M12 .297a12 12 0 0 0-3.797 23.383c.6.111.82-.261.82-.577v-2.234c-3.338.726-4.043-1.61-4.043-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.419-1.305.762-1.605-2.665-.304-5.467-1.332-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23a11.5 11.5 0 0 1 6.005 0c2.291-1.552 3.297-1.23 3.297-1.23.655 1.652.243 2.873.12 3.176.77.84 1.234 1.91 1.234 3.221 0 4.61-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.216.694.825.576A12.004 12.004 0 0 0 12 .297z" />
    </svg>
  );
}

/** Small diagonal arrow marking external links. */
export function ExtArrow(props: IconProps) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M2 12 12 2" />
      <path d="M4.5 2H12v7.5" />
    </svg>
  );
}

/** Long right arrow used in the disciplines bridge line. */
export function FlowArrow(props: IconProps) {
  return (
    <svg
      viewBox="0 0 34 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M1 7h31" />
      <path d="M26 1.5 32.5 7 26 12.5" />
    </svg>
  );
}
