import { create } from "zustand";
import { CONFIG } from "./config";
import { idbDel, idbPut } from "./idb";
import type { CartItem } from "./types";

const KEY = "tcb-cart-v1";
const SHIP_KEY = "tcb-freeship-used";

type PersistResult = "ok" | "trimmed" | "full";

function readItems(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as { items?: CartItem[] };
    return Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

function writeItems(items: CartItem[]): PersistResult {
  const payload = (list: CartItem[]) => JSON.stringify({ items: list });
  try {
    localStorage.setItem(KEY, payload(items));
    return "ok";
  } catch {
    try {
      localStorage.setItem(KEY, payload(items.map((item) => ({ ...item, thumb: "" }))));
      return "trimmed";
    } catch {
      return "full";
    }
  }
}

type CartState = {
  items: CartItem[];
  hydrated: boolean;
  freeshipUsed: boolean;
  notice: string;
  hydrate: () => void;
  add: (item: CartItem, photo: Blob | null) => Promise<PersistResult>;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  markFreeship: () => void;
  setNotice: (notice: string) => void;
};

export const useCart = create<CartState>((set, get) => ({
  items: [],
  hydrated: false,
  freeshipUsed: false,
  notice: "",
  hydrate: () => {
    if (get().hydrated) return;
    let used = false;
    try {
      used = localStorage.getItem(SHIP_KEY) === "1";
    } catch {
      used = false;
    }
    set({ items: readItems(), freeshipUsed: used, hydrated: true });
  },
  add: async (item, photo) => {
    if (photo && item.photoKey) {
      try {
        await idbPut(item.photoKey, photo);
      } catch {
        set({ notice: "the photo couldn't be saved in this browser. try a smaller file." });
        return "full";
      }
    }
    const items = get().items;
    const next = items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [...items, item];
    const result = writeItems(next);
    if (result === "full") {
      set({ notice: "this browser's storage is full. remove a card and try again." });
      return result;
    }
    set({
      items: next,
      notice: result === "trimmed" ? "saved the order, but preview thumbnails were trimmed to fit storage." : "",
    });
    return result;
  },
  remove: (id) => {
    const item = get().items.find((i) => i.id === id);
    if (item?.photoKey) void idbDel(item.photoKey).catch(() => undefined);
    const next = get().items.filter((i) => i.id !== id);
    writeItems(next);
    set({ items: next });
  },
  setQty: (id, qty) => {
    const nextQty = Math.max(1, Math.min(20, qty));
    const next = get().items.map((i) => (i.id === id ? { ...i, qty: nextQty } : i));
    writeItems(next);
    set({ items: next });
  },
  clear: () => {
    for (const item of get().items) {
      if (item.photoKey) void idbDel(item.photoKey).catch(() => undefined);
    }
    writeItems([]);
    set({ items: [] });
  },
  markFreeship: () => {
    try {
      localStorage.setItem(SHIP_KEY, "1");
    } catch {
      /* still honour it this session */
    }
    set({ freeshipUsed: true });
  },
  setNotice: (notice) => set({ notice }),
}));

export function quote(subtotal: number, code: string, used: boolean, hasItems: boolean) {
  const normalized = code.trim().toUpperCase();
  const known = normalized === CONFIG.freeShipCode;
  const codeOk = known && !used && hasItems;
  const thresholdFree = hasItems && subtotal >= CONFIG.freeShipAt;
  const fee = !hasItems || codeOk || thresholdFree ? 0 : CONFIG.shipping;
  return {
    subtotal,
    fee,
    total: subtotal + fee,
    codeOk,
    known,
    rejected: Boolean(normalized) && !known,
    usedAlready: known && used,
    thresholdFree,
    progress: Math.min(1, subtotal / CONFIG.freeShipAt),
    away: Math.max(0, CONFIG.freeShipAt - subtotal),
  };
}
