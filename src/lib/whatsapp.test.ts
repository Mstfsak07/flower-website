import { it,expect } from "vitest";
import { whatsappLink } from "./site-config";
import { onlinePaymentEnabled } from "./payment-flags";
it("opens only a WhatsApp draft with the existing shop number",()=>{
  const text = "Şakayık & Gül (RV-VBT1445)";
  const url = new URL(whatsappLink(text));
  expect(url.origin + url.pathname).toBe("https://wa.me/905316442880");
  expect(url.searchParams.get("text")).toBe(text);
  expect(onlinePaymentEnabled).toBe(false);
});
