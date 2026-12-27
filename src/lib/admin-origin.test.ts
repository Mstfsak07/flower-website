import {expect,it} from "vitest";
import {sameAdminOrigin} from "./admin-origin";

it("checks the incoming host even when Next uses an internal listener URL",()=>{
  const check = (origin:string) => sameAdminOrigin(new Request("http://localhost:3352/api/admin/settings",{
    headers:{host:"127.0.0.1:3352",origin},
  }));
  expect(check("http://127.0.0.1:3352")).toBe(true);
  expect(check("http://127.0.0.1:3353")).toBe(false);
  expect(check("https://example.org")).toBe(false);
  expect(check("null")).toBe(false);
});
