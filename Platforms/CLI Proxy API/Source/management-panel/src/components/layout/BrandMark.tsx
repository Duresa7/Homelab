interface BrandMarkProps {
  className?: string;
  size?: number;
}

/**
 * Product mark: a prompt chevron with a cursor bar on an ink tile.
 * Colours come from theme tokens, so the tile inverts with the theme.
 */
export function BrandMark({ className, size = 28 }: BrandMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="CLI Proxy API"
    >
      <rect width="28" height="28" rx="7" fill="var(--ink)" />
      <rect
        x="0.5"
        y="0.5"
        width="27"
        height="27"
        rx="6.5"
        stroke="rgb(255 255 255 / 0.12)"
        fill="none"
      />
      <path
        d="M8.5 9.5 13 14l-4.5 4.5"
        stroke="var(--ink-contrast)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="14.5" y="17" width="5.5" height="2" rx="1" fill="var(--primary-color)" />
    </svg>
  );
}
