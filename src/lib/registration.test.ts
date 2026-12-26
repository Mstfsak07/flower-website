import { expect,it } from "vitest";
import { authRegisterSchema } from "./schemas";
it("accepts absent or blank optional phone, validates supplied numbers",()=>{
  const fields = {name:"Yerel Test",email:"test@example.org",password:"Test1234",confirmPassword:"Test1234"};
  for(const phone of [undefined,"","   "]) expect(authRegisterSchema.parse({...fields,phone}).phone).toBeUndefined();
  expect(authRegisterSchema.safeParse({...fields,phone:"123"}).success).toBe(false);
});
