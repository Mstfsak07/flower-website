import type { Product } from "./types";

export function available(product: Product) {
  return product.isActive && !product.stockClosed && (!product.stockTracking || product.stockQuantity > 0);
}

export function mergeCatalog(base: Product[], changes: Product[]) {
  const overrides = new Map(changes.map(item => [item.id, item]));
  const originals = new Set(base.map(p => p.id));
  return [
    ...changes.filter(item => !originals.has(item.id)).sort((a,b) => b.revision!.localeCompare(a.revision!)),
    ...base.map(item => overrides.get(item.id) ?? item),
  ];
}
