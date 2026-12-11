import { Attribution } from "ox/erc8021";

// Stock Reels' Base Builder Code (dashboard.base.org). It is public: it ends up
// in the calldata of every buy. The env var overrides it for another deployment.
const code = process.env.NEXT_PUBLIC_BUILDER_CODE || "bc_9n83ncxy";

export const DATA_SUFFIX: `0x${string}` | undefined = code
  ? Attribution.toDataSuffix({ codes: [code] })
  : undefined;

/** Append the ERC-8021 suffix to raw calldata (for wallets without the capability). */
export function withSuffix(data: `0x${string}`): `0x${string}` {
  return DATA_SUFFIX ? (`${data}${DATA_SUFFIX.slice(2)}` as `0x${string}`) : data;
}
