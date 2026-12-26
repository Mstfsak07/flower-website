import { expect, it, vi } from "vitest";
import { GET } from "./route";

const lookup = vi.hoisted(() => vi.fn());
vi.mock("@/lib/prisma", () => ({prisma:{order:{findUnique:lookup}}}));
const query = () => GET(new Request("http://localhost/track?contact=a%40example.org"), {params:Promise.resolve({orderNumber:"local-order"})});
it("does not fall back to demo orders or disclose mismatched orders", async () => {
  lookup.mockRejectedValueOnce(new Error()).mockResolvedValueOnce(null).mockResolvedValueOnce({customerEmail:"b@example.org",customerPhone:"1234567890"});
  expect((await query()).status).toBe(503);
  expect((await query()).status).toBe(404);
  expect((await query()).status).toBe(404);
});
it("only returns tracking fields after contact verification", async () => {
  lookup.mockResolvedValueOnce({customerEmail:"a@example.org",status:"PENDING",items:[]});
  expect(await (await query()).json()).toEqual({status:"PENDING",items:[]});
});
