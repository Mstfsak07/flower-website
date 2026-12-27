import {expect,it,vi} from "vitest";
import {POST} from "./route";
const save = vi.hoisted(()=>vi.fn());
const notify = vi.hoisted(()=>vi.fn().mockResolvedValue(undefined));
vi.mock("@/lib/services/notification-service",()=>({notifyWholesaleInquiryCreated:notify}));
vi.mock("@/lib/services/wholesale-inquiry-service",()=>({createValidatedWholesaleInquiry:save,WholesaleInquiryError:class extends Error {}}));
const data={fullName:"Test Hesabı",phone:"05310000000",email:"test@example.org",city:"Antalya",district:"Kepez",eventType:"Test",eventDate:"2027-05-04",quantity:3,budget:42.25,details:"Yerel teklif testi"};
const post=(changes={})=>POST(new Request("http://localhost",{method:"POST",body:JSON.stringify({...data,...changes})}));
it("validates inputs and only confirms a persisted inquiry",async()=>{
  for (const changes of [{phone:"abcdefghij"},{quantity:0},{details:" kısa "},{budget:1.321},{eventDate:""}]) expect((await post(changes)).status).toBe(400);
  expect(save).not.toHaveBeenCalled();
  save.mockRejectedValueOnce(new Error()).mockResolvedValueOnce({id:"saved"});
  expect((await post()).status).toBe(500);
  expect(notify).not.toHaveBeenCalled();
  expect((await post()).status).toBe(201);
  expect(notify).toHaveBeenCalledTimes(1);
});

it("limits repeated quotes per client without saving the rejected ones",async()=>{
  save.mockClear();
  save.mockResolvedValue({id:"saved"});
  const from=(ip:string)=>POST(new Request("http://localhost",{method:"POST",headers:{"x-real-ip":ip},body:JSON.stringify(data)}));
  for (let i=0;i<5;i++) expect((await from("203.0.113.7")).status).toBe(201);
  const blocked=await from("203.0.113.7");
  expect(blocked.status).toBe(429);
  expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
  expect(save).toHaveBeenCalledTimes(5);
  expect((await from("203.0.113.8")).status).toBe(201);
});
