import { farcasterMiniApp } from "@farcaster/miniapp-wagmi-connector";
import { sdk } from "@farcaster/miniapp-sdk";
import { createConfig, http, type Connector } from "wagmi";
import { injected } from "wagmi/connectors";
import { CHAIN } from "@/lib/net";

// The Farcaster wallet inside a mini app, MetaMask in a normal browser. No
// other browser wallet is offered.
export const wagmiConfig = createConfig({
  chains: [CHAIN],
  connectors: [farcasterMiniApp(), injected({ target: "metaMask" })],
  transports: { [CHAIN.id]: http() },
  ssr: true,
});

export async function pickConnector(connectors: readonly Connector[]): Promise<Connector> {
  if (await sdk.isInMiniApp()) return connectors[0];
  // MetaMask announces itself as io.metamask (EIP-6963). The targeted injected
  // connector covers older versions.
  const found = connectors.find((c) => c.id === "io.metamask") ?? connectors.find((c) => c.id === "metaMask");
  if (!found || !(await found.getProvider())) throw new Error("MetaMask not found. Install it to continue.");
  return found;
}
