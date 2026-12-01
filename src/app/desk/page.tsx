import type { Metadata } from "next";
import { Desk } from "@/components/Desk";

export const metadata: Metadata = {
  title: "Desk · Stock Reels",
  description:
    "Scroll Farcaster and X. Every $TICKER you read lands in a basket you can buy in one tap.",
};

export default function DeskPage() {
  return <Desk />;
}
