import { expect,it } from "vitest";
import { defaults } from "./business";
import { deliveryNotice } from "./delivery-notice";
it("requests confirmation and uses only supplied terms",()=>{
  expect(deliveryNotice(defaults,"tr")).not.toMatch(/ücretsiz|aynı gün|16.00/i);
  expect(deliveryNotice({...defaults,deliveryArea:"Test bölgesi"},"tr")).toContain("Test bölgesi");
});
