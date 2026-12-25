import { chromium } from 'playwright';
import { randomUUID } from 'node:crypto';
const site='https://rivacicekantalya.com';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:390,height:844}});
page.on('pageerror',e=>console.log('PAGE ERROR',e.message));
const results=[];
async function test(name,run){try{await run();results.push([name,'PASS']);}catch(e){results.push([name,'FAIL',e.message.split('\n')[0]]);}}
const check=(x,message)=>{if(!x)throw Error(message)};
for(const path of ['/','/magaza','/aranjmanlar','/arama','/giris','/kayit-ol','/iletisim','/sepet','/odeme','/siparis-takip','/admin']){
 await test('Load '+path,async()=>{let res=await page.goto(site+path);check(res?.ok(),'status '+res?.status());});
}
await test('Shop catalog, category, search and product',async()=>{
 await page.goto(site+'/magaza');
 await page.getByRole('button',{name:'Orkideler',exact:true}).click();
 check(await page.locator('article a[href^="/urun/"]').count()>0,'no orchids');
 const search=page.getByRole('searchbox');
 await search.fill('zz-no-flowers-zzz');
 check(await page.locator('article a[href^="/urun/"]').count()===0,'search still has results');
 await page.getByRole('button',{name:'Aramayı ve filtreleri temizle'}).click();
 let links=await page.locator('article a[href^="/urun/"]').count();
 check(links===55,'product count '+links);
 await page.locator('article a[href^="/urun/"]').first().click();
 await page.waitForURL('**/urun/**');
 check(await page.locator('h1').count()===1,'missing title');
});
await test('WhatsApp menu and four options',async()=>{
 await page.goto(site);
 await page.getByRole('button',{name:'WhatsApp ile sipariş'}).click();
 for(const name of ['Çiçek siparişi','Bugün teslimat','Özel buket','Fiyat ve stok']){
  await page.getByRole('button',{name,exact:true}).click();
  const href=await page.getByRole('link',{name:'WhatsApp’ta aç'}).getAttribute('href');
  check(href.startsWith('https://wa.me/')&&href.includes('?text='),'missing WhatsApp message');
 }
 await page.keyboard.press('Escape');
 check(await page.getByRole('dialog').count()===0,'dialog still open');
});
let id=randomUUID();
const email='qa+'+id+'@example.com';
const password='Qa!'+randomUUID();
await test('Registration (test customer)',async()=>{
 const response=await page.request.post(site+'/api/auth/register',{data:{name:'Riva QA',email,password,confirmPassword:password}});
 const data=await response.json(); console.log('REGISTER',response.status());
 check(response.ok(),data.message??'register failure');
});
await test('Valid login and invalid password',async()=>{
 let bad=await page.request.post(site+'/api/auth/login',{data:{email,password:'Invalid123!'}});
 check(bad.status()===401,'wrong password status '+bad.status());
 let good=await page.request.post(site+'/api/auth/login',{data:{email,password}});
 let data=await good.json();
 check(good.ok()&&data.redirectTo==='/hesabim','valid login status '+good.status());
 let admin=await page.request.get(site+'/admin',{maxRedirects:0});
 check(admin.status()>=300&&admin.status()<400,'customer admin status '+admin.status());
});
await test('55 product links, all source photos and categories', async()=>{
 const res=await page.request.get(site+'/api/products');
 const items=await res.json();
 check(items.length===55,'catalog count '+items.length);
 const results=await Promise.all(items.map(async item=>{
   const [product,photo]=await Promise.all([page.request.get(site+'/urun/'+item.slug),page.request.get(site+item.images[0].imageUrl)]);
   return [item.slug,product.ok(),photo.ok() && (photo.headers()['content-type']??'').startsWith('image/') && (await photo.body()).length>1500];
 }));
 check(results.every(row=>row[1]&&row[2]),'failed detail or image '+JSON.stringify(results.filter(row=>!row[1]||!row[2])));
});
await test('Mobile and desktop product image rendering',async()=>{
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:844});
  await page.goto(site+'/magaza');
  const photo=page.locator('article img').first();
  await photo.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>{const img=document.querySelector('article img');return img?.complete&&img.naturalWidth>0;});
  const state=await photo.evaluate(img=>({width:img.naturalWidth,fit:getComputedStyle(img).objectFit,overflow:document.documentElement.scrollWidth>innerWidth}));
  console.log('IMAGE',width,state);
  check(state.width>=300 && state.fit==='cover' && !state.overflow,'image or layout check failed');
 }
});
await browser.close();
for(const row of results) console.log(JSON.stringify(row));
if(results.some(row=>row[1]==='FAIL'))process.exitCode=1;
