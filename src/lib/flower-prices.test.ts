import { expect, it } from "vitest";
import { products } from "./data";
import { displayPrice, publicProduct, salePrice } from "./flower-prices";

it("keeps all reference amounts private, including legacy approvals", () => {
  expect(new Set(products.map(p => p.sku)).size).toBe(55);
  expect(products.filter(p => !p.basePrice).map(p => p.sku).sort()).toEqual(["RV-CPRM145", "RV-VBT1445"]);
  for (const p of products) {
    const item = publicProduct({...p, confirmedPrice:true}, true);
    expect(item.basePrice).toBe(0);
    expect(displayPrice(item.basePrice, "tr")).toBe("Fiyat Sor");
    expect(item.availabilityUnknown).toBe(true);
  }
});
it("only publishes a confirmed amount until it changes", () => {
  const item = {...products[0], confirmedPrice:true, approvedPrice:products[0].basePrice};
  expect(salePrice(publicProduct(item, true))).toBe(item.basePrice);
  expect(salePrice({...item, basePrice:42})).toBeNull();
  expect(salePrice({...item, confirmedPrice:false})).toBeNull();
});
