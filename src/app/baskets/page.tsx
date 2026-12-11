import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { SavedBaskets } from "@/components/SavedBaskets";

export const metadata: Metadata = { title: "My baskets · Stock Reels" };

export default function BasketsPage() {
  return (
    <Page active="/baskets" title="My baskets" lead="Baskets you saved in this browser. Open one to buy or share it.">
      <SavedBaskets />
    </Page>
  );
}
