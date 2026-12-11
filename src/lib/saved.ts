// Baskets saved in this browser only.
import type { SharedLeg } from "@/lib/basket";

// txHash is set when the basket was bought, not only saved.
export type SavedBasket = { at: number; legs: SharedLeg[]; txHash?: string };

const KEY = "desk:saved";

export function readSaved(): SavedBasket[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function writeSaved(list: SavedBasket[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 20)));
  } catch {}
}

export function addSaved(legs: SharedLeg[], txHash?: string) {
  writeSaved([{ at: Date.now(), legs, txHash }, ...readSaved()]);
}
