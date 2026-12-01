import { ImageResponse } from "next/og";
import { parseBasket } from "@/lib/basket";

// 3:2 preview image for a shared basket: /api/og?t=NVDA:5,TSLA:3
export async function GET(request: Request) {
  const legs = parseBasket(new URL(request.url).searchParams.get("t"));
  const total = legs.reduce((s, l) => s + l.usd, 0);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column",
          justifyContent: "space-between", background: "#0b0b0f", color: "white", padding: 64,
        }}
      >
        <div style={{ fontSize: 34, color: "#8aa0ff", display: "flex" }}>Stock Reels</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 40, color: "#ffffff99", display: "flex" }}>
            {legs.length ? `A $${total.toFixed(0)} basket built from a feed` : "Your feed is your basket"}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            {legs.map((l) => (
              <div key={l.ticker} style={{ display: "flex", fontSize: 76, fontWeight: 800, border: "3px solid #ffffff55", padding: "4px 24px" }}>
                {l.ticker}
              </div>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 34, color: "#34d399", display: "flex" }}>Buy it in one tap on Base →</div>
      </div>
    ),
    { width: 1200, height: 800 },
  );
}
