// Stock Reels mark: a blue square with three rising bars. The tallest bar
// blinks like a live price. Square corners only, to match the pixel theme.
export function Logo({
  size = 28,
  className = "",
  inverted = false,
}: {
  size?: number;
  className?: string;
  inverted?: boolean;
}) {
  const bg = inverted ? "#FFFFFF" : "#0000FF";
  const fg = inverted ? "#0000FF" : "#FFFFFF";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label="Stock Reels"
      className={className}
      shapeRendering="crispEdges"
    >
      <rect width="32" height="32" fill={bg} />
      {/* three rising bars: a stair-step chart */}
      <rect x="6" y="19" width="5" height="7" fill={fg} />
      <rect x="13.5" y="13" width="5" height="13" fill={fg} />
      <rect className="logo-blink" x="21" y="6" width="5" height="20" fill={fg} />
    </svg>
  );
}

export function Wordmark({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Logo inverted={inverted} />
      <span className="font-pixel text-xl font-black uppercase tracking-wider">
        Stock Reels
      </span>
    </span>
  );
}
