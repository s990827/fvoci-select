import {contentFor} from './product-content.mjs';
import {enhanceHtml} from './search-enhancements.mjs';
import fs from 'node:fs/promises';
const notes=JSON.parse(await fs.readFile('data/product-notes.json','utf8'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function improveSeo(html,path,products,origin,categories){
 const en=path.startsWith('/en/'), prefix=en?'/en':'', local=path.replace(/^\/en(?=\/)/,'');
 const p=products.find(x=>local===`/products/${x.id}/`);
 const label=en?'Hailey Select':'海莉代購';
 const searchLabels={hair:['洗髮精、潤髮乳與髮膜','Shampoo, conditioner and hair masks'],bath:['沐浴乳、身體乳與護手保養','Body wash, body lotion and hand care'],skin:['化妝水、精華與面膜','Toners, serums and face masks'],home:['洗衣清潔、居家收納與生活用品','Laundry, storage and home essentials'],food:['咖啡、熱可可與茶飲','Coffee, hot chocolate and tea']};
 let title,description;
 if(p){
  const name=en?p.en:p.name, cat=categories[p.category][en?1:0];
  const c=contentFor(p,notes[p.noteIndex]||[],en?'en':'zh');
  title=`${name}｜${cat}｜${label}`;
  description=`${name}。${c.bullets.slice(0,3).join(' ')} ${en?'View options on Shopee.':'查看商品特色與規格，前往蝦皮選購。'}`;
  const items=[[en?'Home':'首頁',prefix+'/'],[cat,`${prefix}/collections/${p.category}/`],[name,path]];
  const crumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:origin+url}))};
  html=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify(crumb).replaceAll('<','\\u003c')}</script></head>`);
 }else if(local.startsWith('/collections/')){
  const key=local.split('/')[2], cat=categories[key];
  if(cat){title=`${searchLabels[key]?.[en?1:0]||cat[en?1:0]}｜${label}`;description=cat[en?3:2]+(en?' Browse product details and shop on Shopee.':' 瀏覽原料、香氣與使用特色，前往蝦皮下單。');}
 }else if(local==='/'){title=en?'International beauty, hair & home finds | Hailey Select':'海莉代購｜海外洗沐、護髮與生活選品';}
 if(title)html=html.replace(/<title>[\s\S]*?<\/title>/,`<title>${esc(title)}</title>`);
 if(description)html=html.replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(description.slice(0,175))}">`);
 return enhanceHtml(html,path,products,origin,categories);
}
