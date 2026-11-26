import { farcasterMiniApp } from "@farcaster/miniapp-wagmi-connector";
import { createConfig, http } from "wagmi";
import { base } from "wagmi/chains";
import { injected } from "wagmi/connectors";

// First connector is the Farcaster wallet (used inside a mini app). The
// injected connector lets us test in a normal desktop browser.
export const wagmiConfig = createConfig({
  chains: [base],
  connectors: [farcasterMiniApp(), injected()],
  transports: { [base.id]: http() },
  ssr: true,
});
