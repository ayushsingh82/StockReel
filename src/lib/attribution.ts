import { Attribution } from "ox/erc8021";

// Base Builder Code (register at dashboard.base.org). Without a code the app
// still works; trades just aren't attributed.
const code = process.env.NEXT_PUBLIC_BUILDER_CODE;

export const DATA_SUFFIX: `0x${string}` | undefined = code
  ? Attribution.toDataSuffix({ codes: [code] })
  : undefined;

/** Append the ERC-8021 suffix to raw calldata (for wallets without the capability). */
export function withSuffix(data: `0x${string}`): `0x${string}` {
  return DATA_SUFFIX ? (`${data}${DATA_SUFFIX.slice(2)}` as `0x${string}`) : data;
}
