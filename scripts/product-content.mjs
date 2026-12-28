import fs from 'node:fs/promises';
export const sales=JSON.parse(await fs.readFile('data/shopee-metrics.json','utf8'));
const expansion=(await fs.readFile('data/catalog-expansion.tsv','utf8')).trim().split(/\r?\n/).map(line=>{
 const [id,im,price,category,name,en]=line.split('|');
 const prefix=['47569387361','47673777229','47723828492','42535498024'].includes(id)?'tw-11134201-':'tw-11134207-';
 const url='https://shopee.tw/product/72811805/'+id;
 return {id,name,en,category,price:Number(price).toLocaleString('en-US'),brand:name.split(' ')[0],image:'https://down-tw.img.susercontent.com/file/'+prefix+im,url,
 notes:[name+'，商品規格與選項請參考蝦皮賣場。','商品規格｜選購資訊',en+'. Check available options on Shopee.','Product details｜Available options'],
 bulletsZh:['商品名稱與規格：'+name+'。','選購時請核對圖片、容量或款式，並確認所選規格的入數。','價格為賣場頁面擷取時的參考價格，優惠與庫存以蝦皮為準。'],
 bulletsEn:['Listed product: '+en+'.','Check the selected variant, size and quantity against the listing photos.','Reference price is from the shop listing. Confirm current offers and availability on Shopee.'],
 useZh:'使用方式與注意事項請依商品包裝及賣場說明確認。',useEn:'Follow the product packaging and listing instructions.',sourceUrl:url,sourceLabel:'海莉蝦皮商品頁 / Hailey on Shopee'};
});
const descriptions=new Map((await fs.readFile('data/expansion-descriptions.tsv','utf8')).trim().split(/\r?\n/).map(line=>{const [id,...fields]=line.split('|');return [id,fields];}));
const highlights=new Map((await fs.readFile('data/card-highlights.tsv','utf8')).trim().split(/\r?\n/).map(line=>{const [id,...fields]=line.split('|');return [id,fields];}));
export function cardHighlight(p,lang,notes){
 const en=lang==='en', explicit=highlights.get(p.id);
 if(explicit)return explicit[en?1:0];
 const tags=notes?.[en?3:1]?.split('｜').map(x=>x.trim()).filter(x=>x&&x!==p.name&&x!==p.en)||[];
 return tags.slice(0,2).join(' · ')||(en?'Explore product features':'查看商品特色');
}
for(const p of expansion){
 const d=descriptions.get(p.id);if(!d||d.length!==4)throw Error('Missing description '+p.id);
 p.notes=[d[0],p.name,d[2],p.en];
 p.bulletsZh=[d[0],d[1]];p.bulletsEn=[d[2],d[3]];
 p.useZh=d[1];p.useEn=d[3];
}
export const extras=[...JSON.parse(await fs.readFile('data/additional-products.json','utf8')),...expansion];
const research=JSON.parse(await fs.readFile('data/product-research.json','utf8'));
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function contentFor(p,notes,lang){
 const en=lang==='en';
 if(p.bulletsZh)return {bullets:en?p.bulletsEn:p.bulletsZh,sources:[{url:p.sourceUrl||p.url,label:p.sourceLabel||'海莉蝦皮 / Hailey on Shopee'}],use:en?p.useEn:p.useZh};
 const r=research.find(x=>x[0]===p.noteIndex);if(!r)throw Error('Missing researched content: '+p.id);
 const sentences=notes[en?2:0].split(en?/(?<=\.)\s+/:/(?<=。)/).filter(Boolean);
 const intro=sentences.slice(0,2).map(x=>x.trim());
 const bullets=[...intro,...r[en?2:1]];
 if(bullets.length<4)bullets.push((en?'Format and features: ':'規格與特色：')+notes[en?3:1].split('｜').join(' / '));
 return {bullets,sources:[{url:r[3]||p.url,label:r[4]||'海莉蝦皮 / Hailey on Shopee'}],scope:r[5]};
}
export function metricsHtml(p,lang,detail=false){const m=sales.products[p.id];if(!m)return '';const en=lang==='en';const pieces=[];
 if(Number.isFinite(m.sold)&&m.sold>0)pieces.push(`<span data-metric="sold">${en?'Total sold':'累計售出'} <b>${m.sold.toLocaleString('en-US')}</b></span>`);
 if(Number.isFinite(m.monthly)&&m.monthly>0&&(detail||!(m.sold>0)))pieces.push(`<span data-metric="monthly">${en?'Monthly sold':'月銷量'} <b>${m.monthly.toLocaleString('en-US')}</b></span>`);
 if((m.sold>0||m.monthly>0)&&m.rank<=20)pieces.unshift(`<span class="bestseller-badge">${en?'Bestseller pick':'熱銷推薦'}</span>`);
 if(Number.isFinite(m.rating))pieces.push(`<span data-metric="rating" aria-label="${en?'Shopee product rating':'蝦皮商品評分'} ${m.rating.toFixed(1)} / 5"><i aria-hidden="true">★</i> <b>${m.rating.toFixed(1)}</b></span>`);
 return pieces.length?`<div class="product-metrics${detail?' detailed-metrics':''}">${pieces.join('')}</div>`:'';
}
export function bulletsHtml(p,notes,lang){const c=contentFor(p,notes,lang);return `<ul class="product-bullets">${c.bullets.map(b=>`<li>${e(b)}</li>`).join('')}</ul>`;}
export function sourceHtml(p,notes,lang){const c=contentFor(p,notes,lang);return `<details class="source-details"><summary>${lang==='en'?'Product references':'商品資料來源'}</summary><ul>${c.sources.map(s=>`<li><a href="${e(s.url)}" target="_blank" rel="noopener noreferrer">${e(s.label)} ↗</a></li>`).join('')}</ul></details>`;}
