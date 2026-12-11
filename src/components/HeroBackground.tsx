// Custom SVG backdrop: fading grid, glowing blue blobs, drifting candlesticks
// and two flowing price lines. Pure SVG + CSS, no images.

const CANDLES = Array.from({ length: 28 }, (_, i) => {
  const x = 30 + i * 42;
  const base = 330 - Math.sin(i / 3.2) * 70 - i * 3.5;
  const h = 26 + ((i * 37) % 46);
  const up = (i * 7) % 5 !== 0;
  return { x, y: base - h / 2, h, up, wick: 14 + ((i * 11) % 18) };
});

export function HeroBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <svg
        viewBox="0 0 1200 520"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <pattern id="hb-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0V48" fill="none" stroke="#0000FF" strokeOpacity="0.07" />
          </pattern>
          <radialGradient id="hb-fade" cx="50%" cy="40%" r="65%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="hb-mask">
            <rect width="1200" height="520" fill="url(#hb-fade)" />
          </mask>
          <radialGradient id="hb-glow-a">
            <stop offset="0" stopColor="#0000FF" stopOpacity="0.28" />
            <stop offset="1" stopColor="#0000FF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hb-glow-b">
            <stop offset="0" stopColor="#888CFF" stopOpacity="0.35" />
            <stop offset="1" stopColor="#888CFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hb-line" x1="0" x2="1">
            <stop offset="0" stopColor="#0000FF" stopOpacity="0" />
            <stop offset="0.5" stopColor="#0000FF" stopOpacity="0.9" />
            <stop offset="1" stopColor="#0000FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hb-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0000FF" stopOpacity="0.14" />
            <stop offset="1" stopColor="#0000FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="1200" height="520" fill="url(#hb-grid)" mask="url(#hb-mask)" />

        <circle className="illo-pulse" style={{ ["--d" as string]: "4s" }} cx="220" cy="140" r="260" fill="url(#hb-glow-a)" />
        <circle className="illo-pulse" cx="1000" cy="110" r="230" fill="url(#hb-glow-b)" />

        <g mask="url(#hb-mask)">
          <g className="hb-drift">
            {CANDLES.map((c, i) => (
              <g key={i} opacity={0.5}>
                <line
                  x1={c.x + 6} x2={c.x + 6}
                  y1={c.y - c.wick} y2={c.y + c.h + c.wick}
                  stroke={c.up ? "#0000FF" : "#B4BBC4"}
                  strokeWidth="1.5"
                />
                <rect
                  x={c.x} y={c.y} width="12" height={c.h} rx="2"
                  fill={c.up ? "#0000FF" : "#fff"}
                  stroke={c.up ? "#0000FF" : "#B4BBC4"}
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </g>
        </g>

        <path
          d="M0 420 C120 380 200 440 320 380 S520 300 640 330 S860 240 980 200 S1130 150 1200 120 V520 H0 Z"
          fill="url(#hb-area)"
        />
        <path
          className="draw-line"
          style={{ strokeDasharray: 2000, animationDuration: "3s" }}
          d="M0 420 C120 380 200 440 320 380 S520 300 640 330 S860 240 980 200 S1130 150 1200 120"
          fill="none" stroke="url(#hb-line)" strokeWidth="3" strokeLinecap="round"
        />
        <path
          className="chart-breathe"
          d="M0 470 C160 440 260 480 400 440 S640 380 780 400 S1040 330 1200 290"
          fill="none" stroke="#0000FF" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="4 8"
        />
        <circle className="illo-pulse" cx="980" cy="200" r="6" fill="#0000FF" />
        <circle cx="980" cy="200" r="14" fill="none" stroke="#0000FF" strokeOpacity="0.3" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}
