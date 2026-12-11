import type { Metadata } from "next";
import { Bricolage_Grotesque, Doto, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { MiniAppReady } from "@/components/MiniAppReady";
import { Providers } from "@/components/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Headline pair: a heavy grotesque, then an italic serif.
const displayFont = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const accentFont = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: "italic" });

const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const miniAppEmbed = {
  version: "1",
  imageUrl: `${appUrl}/embed.png`, // 3:2 image, added in Phase 5
  button: {
    title: "Open Stock Reels",
    action: {
      type: "launch_miniapp",
      name: "Stock Reels",
      url: `${appUrl}/feed`,
      splashImageUrl: `${appUrl}/icon.png`,
      splashBackgroundColor: "#0b0b0f",
    },
  },
};

export const metadata: Metadata = {
  title: "Stock Reels",
  description: "Your feed is your basket. Scroll Farcaster and X, and buy the stocks people are talking about in one tap.",
  other: { "fc:miniapp": JSON.stringify(miniAppEmbed) },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${doto.variable} ${displayFont.variable} ${accentFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <MiniAppReady />
          {children}
        </Providers>
      </body>
    </html>
  );
}
