// Stock Reels mark ("Signal Eyes"): a dark reel face, two eyes and a mouth of
// three rising bars. Just the circle: no tile and no border. Same art as
// src/app/icon.svg. It never animates or changes colour.
export function Logo({ size = 34, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Stock Reels"
      className={className}
    >
      <circle cx="32" cy="32" r="31.5" fill="#14141A" />
      <rect x="17.6" y="17.3" width="9.6" height="19.2" rx="4.8" fill="#fff" />
      <rect x="36.8" y="17.3" width="9.6" height="19.2" rx="4.8" fill="#fff" />
      <rect x="20.5" y="48.6" width="5.9" height="6.4" rx="2" fill="#8FB0FF" />
      <rect x="29.1" y="44.2" width="5.9" height="10.9" rx="2" fill="#8FB0FF" />
      <rect x="37.7" y="39.7" width="5.9" height="15.4" rx="2" fill="#8FB0FF" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <Logo />
      <span className="font-pixel text-xl font-black uppercase tracking-wider">
        Stock Reels
      </span>
    </span>
  );
}
