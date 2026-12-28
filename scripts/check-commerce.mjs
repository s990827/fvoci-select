import fs from 'node:fs/promises';
import{createRequire}from'node:module';
const require=createRequire(import.meta.url);const{chromium}=require('playwright');
const snapshot=JSON.parse(await fs.readFile('data/shopee-metrics.json','utf8'));
const b=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE_PATH?{executablePath:process.env.BROWSER_EXECUTABLE_PATH}:{})});
function ok(x,s){if(!x)throw Error(s);}
try{
 const p=await b.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await p.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 ok(await p.locator('[data-slide]').count()===5,'Five carousel cards required');ok(await p.locator('[data-slide]:visible').count()===1,'One visible slide');
 await p.locator('[data-carousel-next]').click();ok(await p.locator('[data-slide]').nth(1).isVisible(),'Next slide');
 await p.locator('[data-slide-to="4"]').click();await p.locator('[data-carousel-next]').click();ok(await p.locator('[data-slide]').first().isVisible(),'Carousel wraps');
 await p.locator('[data-carousel-next]').press('ArrowLeft');ok(await p.locator('[data-slide]').nth(4).isVisible(),'Keyboard navigation');
 ok(await p.locator('[data-carousel-pause]').getAttribute('aria-pressed')==='true','Reduced motion starts paused');
 const ids=await p.locator('[data-product]>.photo').evaluateAll(xs=>xs.slice(0,20).map(x=>x.href.match(/products\/(\d+)/)[1]));ok(JSON.stringify(ids)===JSON.stringify(snapshot.top20),'Top 20 must exactly match observed Shopee order');
 const unknown=p.locator('[data-product]').filter({has:p.locator('a[href="/products/51822431004/"]')});ok(await unknown.locator('[data-metric]').count()===0,'Unknown metrics must be absent, not zero or store rating');
 const first=p.locator('[data-product]').first();ok(await first.locator('[data-metric="monthly"]').innerText()==='月銷量 26','Monthly count');ok((await first.locator('[data-metric="rating"]').innerText()).includes('5.0'),'Product rating');
 await p.selectOption('[data-sort]','low');await p.selectOption('[data-sort]','default');ok((await p.locator('[data-product]>.photo').first().getAttribute('href')).includes(snapshot.top20[0]),'Restore Shopee order');
 for(const lang of['','/en'])for(const id of snapshot.top20){await p.goto(`http://127.0.0.1:4173${lang}/products/${id}/`);ok(await p.locator('.product-bullets li').count()>=4,'Four detail bullets: '+id);ok((await p.locator('.detail-price').innerText()).startsWith('NT$'),'Currency prefix: '+id);ok(await p.locator('.source-details a').count()>0,'Reference source: '+id);}
 await p.close();
 const auto=await b.newPage({viewport:{width:390,height:900}});await auto.goto('http://127.0.0.1:4173/');await auto.waitForTimeout(6300);ok(await auto.locator('[data-slide]').nth(1).isVisible(),'Autoplay moves after interval');await auto.locator('[data-carousel-pause]').click();const selected=await auto.locator('[data-slide]:visible').getAttribute('aria-label');await auto.waitForTimeout(6300);ok(await auto.locator('[data-slide]:visible').getAttribute('aria-label')===selected,'Pause prevents movement');await auto.close();
 console.log(JSON.stringify({top20:'all present and ordered',productPages:40,bulletLists:'passed',unknownMetrics:'hidden',carousel:'arrows, dots, wrap, keyboard, reduced motion, autoplay and pause passed'}));
}finally{await b.close();}
