"use client";

import { useEffect } from "react";
import { sdk } from "@farcaster/miniapp-sdk";

// Hides the Farcaster splash screen once the UI has mounted.
// Outside a Farcaster client this is a harmless no-op.
export function MiniAppReady() {
  useEffect(() => {
    sdk.actions.ready().catch(() => {});
  }, []);
  return null;
}
