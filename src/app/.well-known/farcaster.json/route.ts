// Farcaster mini app manifest. accountAssociation must be signed by the
// owner's Farcaster account for the deployed domain (Phase 5).
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export async function GET() {
  const accountAssociation = process.env.FARCASTER_ACCOUNT_ASSOCIATION
    ? JSON.parse(process.env.FARCASTER_ACCOUNT_ASSOCIATION)
    : undefined;

  return Response.json({
    ...(accountAssociation ? { accountAssociation } : {}),
    miniapp: {
      version: "1",
      name: "Stock Reels",
      homeUrl: `${appUrl}/feed`,
      iconUrl: `${appUrl}/icon.png`,
      splashImageUrl: `${appUrl}/icon.png`,
      splashBackgroundColor: "#0b0b0f",
      subtitle: "Swipe. Tap. Own the stock.",
      description:
        "A swipe feed of trending tokenized stocks on Base. One tap buys $1.",
      primaryCategory: "finance",
      tags: ["stocks", "base", "trading"],
      requiredChains: ["eip155:8453"],
      requiredCapabilities: ["wallet.getEthereumProvider"],
    },
  });
}
