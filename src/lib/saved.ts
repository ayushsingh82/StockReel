// Baskets saved in this browser only.
import type { SharedLeg } from "@/lib/basket";

export type SavedBasket = { at: number; legs: SharedLeg[] };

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
