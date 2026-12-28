import fs from 'node:fs/promises';
export const sales=JSON.parse(await fs.readFile('data/shopee-metrics.json','utf8'));
export const extras=JSON.parse(await fs.readFile('data/additional-products.json','utf8'));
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
