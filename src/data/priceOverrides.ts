import { MENU_ITEMS } from './menuData';

export interface PriceData {
  /** itemId -> price, or itemId -> { sizeId -> price } */
  prices: Record<string, number | Record<string, number>>;
  /** ids of items hidden from the public menu */
  hidden: string[];
}

export const EMPTY_PRICE_DATA: PriceData = { prices: {}, hidden: [] };

// Snapshot of the built-in prices, so overrides can always be reset / diffed.
const BASE = new Map<string, number>();
const BASE_AVAILABLE = new Map<string, boolean>();
for (const item of MENU_ITEMS) {
  BASE_AVAILABLE.set(item.id, item.available);
  if (item.sizes?.length) item.sizes.forEach((s) => BASE.set(`${item.id}::${s.id}`, s.price));
  else BASE.set(item.id, item.price ?? 0);
}

export const getBasePrice = (key: string) => BASE.get(key);

/** Apply owner overrides onto the menu in place (always starts from the built-in prices). */
export function applyPriceData(data: PriceData) {
  for (const item of MENU_ITEMS) {
    const o = data.prices[item.id];
    if (item.sizes?.length) {
      item.sizes.forEach((s) => {
        const v = o && typeof o === 'object' ? o[s.id] : undefined;
        s.price = typeof v === 'number' ? v : BASE.get(`${item.id}::${s.id}`)!;
      });
    } else {
      item.price = typeof o === 'number' ? o : BASE.get(item.id)!;
    }
    item.available = data.hidden.includes(item.id) ? false : BASE_AVAILABLE.get(item.id)!;
  }
}

export async function loadPriceOverrides(): Promise<void> {
  try {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch('/api/prices', { signal: ctrl.signal, cache: 'no-store' });
    window.clearTimeout(timer);
    if (!res.ok) return;
    const data = (await res.json()) as PriceData;
    if (data && typeof data.prices === 'object' && Array.isArray(data.hidden)) applyPriceData(data);
  } catch {
    // Static hosting / server offline: keep the built-in prices.
  }
}
