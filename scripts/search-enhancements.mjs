import fs from 'node:fs/promises';
import {contentFor} from './product-content.mjs';
import {brandDirectory,productBrandLink} from './brand-navigation.mjs';

const guides=JSON.parse(await fs.readFile('data/seo-guides.json','utf8'));
const notes=JSON.parse(await fs.readFile('data/product-notes.json','utf8'));
const feedback=JSON.parse(await fs.readFile('data/user-feedback.json','utf8'));
const updated='2026-12-31';
let imageInfo={};
export async function loadOptimizedImages(){imageInfo=JSON.parse(await fs.readFile('public/images/optimized-manifest.json','utf8'));}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c');
const route=(lang,p)=>(lang==='en'?'/en':'')+p;
const guideLink=(key,lang)=>route(lang,`/guides/${key}/`);
const categoryCopy={
 hair:{zh:['洗髮精、潤髮乳與髮膜選品','從simplyO生物素、Nature Republic黑豆到DR. BANGGIWON，先認識洗髮系列的成分與洗護特色。洗髮精用於清潔，潤髮乳和髮膜則接續照顧髮絲，可以依自己的洗護習慣搭配。'],en:['Shampoos, conditioners and hair masks','Explore simplyO, Nature Republic Black Bean and DR. BANGGIWON. Compare the exact formula, scent and place in your routine.']},
 bath:{zh:['香氛沐浴乳、身體乳與香皂選品','山羊奶蜂蜜的淡甜、薰衣草麝香與倫敦麝香，各有不同的香氣方向。這裡分開介紹清潔用沐浴乳、香皂，以及洗後使用的身體乳，挑喜歡的香味也挑對用途。'],en:['Body washes, lotions and scented soaps','Browse honey, lavender-musk and London Musk scent directions. Compare rinse-off washes with leave-on body care.']},
 skin:{zh:['化妝水、精華與保濕面膜選品','從KIRO COS化妝水到Torriden面膜，依清潔、保濕與日常保養步驟找商品。成分、劑型和容量一併列在商品頁，方便接續手邊的保養程序。'],en:['Toners, serums and moisturising face masks','Browse by skincare step and compare ingredients, format and size before adding to your routine.']},
 home:{zh:['洗衣清潔、羊毛烘衣球與居家用品','Nellie’s洗衣粉用在洗衣階段，羊毛球則搭配烘乾機；餐具與收納用品另看材質和尺寸。先從家裡的設備與擺放位置挑，用品比較容易派上用場。'],en:['Laundry care and practical home finds','Compare laundry detergent with dryer accessories, then explore tableware and storage by material and format.']},
 pet:{zh:['貓咪餐包、高湯與寵物用品','找貓咪餐包與高湯時，先看商品類型、口味和包裝。不同系列的用途分開介紹，可依平常餵食習慣繼續認識。'],en:['Cat food pouches, broths and pet essentials','Compare the product type, flavour and format to fit your existing feeding routine.']},
 style:{zh:['日常服飾、配件與隨身小物','從真絲內搭、棉質上衣到晴雨傘和包款，依材質、尺寸與使用場合找選品。二手品和日常配件分開標示，方便確認想看的款式。'],en:['Everyday clothing and accessories','Explore silk layers, cotton clothing, umbrellas and bags by material, format and occasion.']},
 food:{zh:['咖啡、熱可可、茶飲與蜂蜜選品','喜歡深焙咖啡、分包茶飲或早餐加一匙蜂蜜，可以從風味和沖泡方式開始逛。咖啡豆與即沖飲品的準備方式不同，商品頁各自介紹。'],en:['Coffee, hot cocoa, tea and honey','Browse by flavour and preparation, from dark-roast beans to individually packed drinks and breakfast honey.']}
};

function teaser(lang){return `<section id="guides" class="search-guides"><h2>${lang==='en'?'Choose by ingredients, scent and routine':'先看香氣、成分與使用差異'}</h2><div class="search-guide-grid">${guides.map(g=>`<a href="${guideLink(g.key,lang)}"><h3>${esc(g[lang].title)}</h3><p>${esc(g[lang].lead)}</p></a>`).join('')}</div></section>`;}

function feedbackHtml(id,lang){
 const record=feedback[id];if(!record)return '';
 const c=record[lang];
 return `<section class="customer-feedback" aria-label="${lang==='en'?'Selected user highlights':'使用者喜歡的特色'}"><p class="eyebrow">${lang==='en'?'SELECTED USER HIGHLIGHTS':'使用者喜歡的特色'}</p><h2>${esc(c.heading)}</h2>${c.scope?`<p class="small">${esc(c.scope)}</p>`:''}<ul>${c.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><a href="${esc(record.url)}" target="_blank" rel="noopener noreferrer">${lang==='en'?'Read the customer comments on':'心得來源：'} ${esc(record.label)} ↗</a></section>`;
}
function faqHtml(items,lang){
 if(!items?.length)return '';
 return `<section class="guide-faq"><h2>${lang==='en'?'Questions before you choose':'選購前常見問題'}</h2>${items.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>`;
}

export function renderGuide(key,lang,products,card){
 const g=guides.find(g=>g.key===key);if(!g)return null;
 const c=g[lang],picked=g.ids.map(id=>products.find(p=>p.id===id));
 if(picked.some(p=>!p))throw Error('Guide product missing: '+key);
 const sources=[...new Map(picked.flatMap(p=>contentFor(p,p.notes||notes[p.noteIndex],lang).sources).map(s=>[s.url,s])).values()];
 const body=`<div class="wrap"><article class="search-article"><nav class="crumbs" aria-label="${lang==='en'?'Breadcrumb':'麵包屑'}"><a href="${route(lang,'/')}">${lang==='en'?'Home':'首頁'}</a> / <a href="${route(lang,'/guides/')}">${lang==='en'?'Shopping guides':'選購指南'}</a></nav><span class="eyebrow">INGREDIENTS / SCENTS / EVERYDAY USE</span><h1>${esc(c.title)}</h1><p class="lead">${esc(c.lead)}</p><p class="small">${lang==='en'?'Hailey Select editorial team · Updated 31 Dec 2026':'海莉代購編輯整理 · 更新：2026年12月31日'}</p><figure class="guide-hero"><img src="/images/${g.ids[0]}.jpg" alt="${esc(lang==='en'?picked[0].en:picked[0].name)}" width="700" height="700" fetchpriority="high"></figure><h2>${lang==='en'?'The differences at a glance':'先看差異，再往下挑'}</h2><div class="comparison-scroll" tabindex="0" role="region" aria-label="${lang==='en'?'Product comparison':'商品比較表'}"><table><thead><tr>${c.columns.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${c.rows.map((r,i)=>`<tr><th scope="row"><a href="${route(lang,`/products/${g.ids[i]}/`)}">${esc(r[0])}</a></th>${r.slice(1).map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${c.sections.map(s=>`<section><h2>${esc(s.h)}</h2>${s.p.map(p=>`<p>${esc(p)}</p>`).join('')}</section>`).join('')}<section class="source-details"><h2>${lang==='en'?'Product references':'商品資料來源'}</h2><ul>${sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a></li>`).join('')}</ul></section></article><section class="section"><h2>${lang==='en'?'Explore these products':'查看文中商品'}</h2><div class="grid">${picked.map(p=>card(p,lang)).join('')}</div></section>${teaser(lang)}</div>`;
 const enrichedBody=body.replace('<section class="source-details">',g.ids.map(id=>feedbackHtml(id,lang)).join('')+faqHtml(c.faq,lang)+'<section class="source-details">');
 return {...c,body:enrichedBody,schema:{'@context':'https://schema.org','@type':'Article',headline:c.title,description:c.description,image:[`/images/${g.ids[0]}.jpg`],datePublished:updated,dateModified:updated,author:{'@type':'Organization',name:'Hailey Select 海莉代購'}}};
}

export function renderGuideIndex(lang){
 const title=lang==='en'?'Shopping guides: Korean hair care, body wash and laundry':'選購指南｜韓國洗髮精、香氛沐浴乳與洗衣用品比較';
 return {title,description:lang==='en'?'Compare real product ingredients, scent directions and everyday uses.':'比較simplyO、Nature Republic、Shower Mate、NARD與Nellie’s的成分、香氣和使用差異，查看對應商品介紹。',body:`<div class="wrap content"><p class="eyebrow">THE SHOPPING JOURNAL</p><h1>${title}</h1><p>${lang==='en'?'Start with the differences that matter to your routine, then explore the exact product.':'先把香氣、成分和用途看清楚，再挑喜歡的那一款。'}</p>${teaser(lang)}</div>`};
}

export function enhanceHtml(html,path,products,origin,categories){
 const lang=path.startsWith('/en/')?'en':'zh',prefix=lang==='en'?'/en':'',local=path.replace(/^\/en(?=\/)/,'');
 const product=products.find(p=>local===`/products/${p.id}/`);
 const cat=local.match(/^\/collections\/([^/]+)\/$/)?.[1];
 if(local==='/'){
  html=html.replace('<section id="products"',`<nav class="browse-categories" aria-label="${lang==='en'?'Product categories':'商品分類'}"><a href="${prefix}/catalog/#brands">${lang==='en'?'Shop by brand':'按品牌找商品'}</a>${Object.entries(categories).map(([k,v])=>`<a href="${prefix}/collections/${k}/">${esc(v[lang==='en'?1:0])}</a>`).join('')}</nav>${teaser(lang)}<section id="products"`);
 }
 if(local==='/catalog/')html=html.replace('<form class="filter"',`<nav class="browse-categories" aria-label="${lang==='en'?'Product categories':'商品分類'}"><a href="${prefix}/catalog/#brands">${lang==='en'?'Shop by brand':'按品牌找商品'}</a>${Object.entries(categories).map(([k,v])=>`<a href="${prefix}/collections/${k}/">${esc(v[lang==='en'?1:0])}</a>`).join('')}</nav><form class="filter"`);
 if(cat&&categoryCopy[cat]){
  const [title,desc]=categoryCopy[cat][lang];
  const related=guides.find(g=>g.key===cat);
  const section=`<section class="category-intro"><h2>${esc(title)}</h2><p>${esc(desc)}</p>${related?`<a class="textlink" href="${guideLink(cat,lang)}">${esc(related[lang].title)} →</a>`:''}</section>`;
  html=html.replace(/(<h1>[\s\S]*?<\/h1>)/,`$1${section}`);
 }
 html=html.replace(/<a href="(?:\/en)?\/catalog\/">(?:品牌與商品|Brands &amp; products|Brands & products)<\/a>/,`<a href="${prefix}/guides/">${lang==='en'?'Shopping guides':'選購指南'}</a>`);
 if(local==='/catalog/')html=html.replace('<form class="filter"',brandDirectory(products,lang)+'<form class="filter"');
 if(product){
  html=html.replace('<article><div class="product-detail">','<article>'+productBrandLink(product,products,lang)+'<div class="product-detail">');
  html=html.replace('</article>',feedbackHtml(product.id,lang)+'</article>');
  const g=guides.find(g=>g.key===product.category);
  if(g)html=html.replace('</article><section id="related"',`</article><aside class="product-guide-link"><span>${lang==='en'?'Compare before you choose':'想比較同類商品？'}</span><a href="${guideLink(g.key,lang)}">${esc(g[lang].title)} →</a></aside><section id="related"`);
 }
 const title=html.match(/<title>([\s\S]*?)<\/title>/)?.[1]||'';
 const desc=html.match(/<meta name="description" content="([^"]*)"/)?.[1]||'';
 const image=product?`${origin}/images/${product.id}.webp`:`${origin}/images/44551672286.webp`;
 for(const [name,value]of [['og:title',title],['og:description',desc],['og:image',image],['og:url',origin+path],['og:type',local.startsWith('/guides/')&&local!='/guides/'?'article':'website']]){
  const re=new RegExp(`<meta property="${name}" content="[^"]*">`);
  html=re.test(html)?html.replace(re,`<meta property="${name}" content="${value}">`):html.replace('</head>',`<meta property="${name}" content="${value}"></head>`);
 }
 html=html.replace('</head>',`<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${image}"><link rel="stylesheet" href="/search.css"></head>`);
 html=html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(tag,data)=>{
  const schema=JSON.parse(data);
  if(schema['@type']==='Product'&&product){
   schema.description=contentFor(product,product.notes||notes[product.noteIndex],lang).bullets.slice(0,3).join(' ');
   schema.image=`${origin}/images/${product.id}.webp`;
   if(product.brand)schema.brand={'@type':'Brand',name:product.brand};
  }
  if(schema['@type']==='Article'){
   schema.mainEntityOfPage=origin+path;schema.publisher={'@id':origin+'/#organization'};
   schema.image=schema.image.map(x=>new URL(x,origin).href.replace(/\.jpg$/,'.webp'));
  }
  return `<script type="application/ld+json">${json(schema)}</script>`;
 });
 const graph=[{'@type':'Organization','@id':origin+'/#organization',name:'Hailey Select 海莉代購',url:origin+'/',sameAs:['https://shopee.tw/fvoci']},{'@type':'WebSite','@id':origin+'/#website',name:'Hailey Select 海莉代購',url:origin+'/',inLanguage:['zh-Hant','en'],publisher:{'@id':origin+'/#organization'}}];
 if(cat||local==='/catalog/'){
  const selected=cat?products.filter(p=>p.category===cat):products;
  graph.push({'@type':'CollectionPage','@id':origin+path,name:cat?categoryCopy[cat][lang][0]:(lang==='en'?'Product catalogue':'商品目錄'),url:origin+path,mainEntity:{'@type':'ItemList',numberOfItems:selected.length,itemListElement:selected.map((p,i)=>({'@type':'ListItem',position:i+1,url:origin+prefix+`/products/${p.id}/`,name:lang==='en'?p.en:p.name}))}});
 }
 if(local!=='/'&&!product){
  const label=local==='/guides/'?(lang==='en'?'Shopping guides':'選購指南'):cat?categories[cat][lang==='en'?1:0]:guides.find(g=>local===`/guides/${g.key}/`)?.[lang].title;
  if(label)graph.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:lang==='en'?'Home':'首頁',item:origin+prefix+'/'},{'@type':'ListItem',position:2,name:label,item:origin+path}]});
 }
 html=html.replace('</head>',`<script type="application/ld+json">${json({'@context':'https://schema.org','@graph':graph})}</script></head>`);
 html=html.replace(/<img\b[^>]*\bsrc="\/images\/(\d+)\.jpg"[^>]*>/g,(tag,id)=>tag.replace(`src="/images/${id}.jpg"`,`src="/images/${id}.webp" srcset="/images/${id}-320.webp ${imageInfo[id].thumbWidth}w, /images/${id}.webp ${imageInfo[id].width}w" sizes="${tag.includes('width="700"')?'(max-width: 900px) 90vw, 560px':'(max-width: 600px) 90vw, (max-width: 1000px) 44vw, 320px'}"`).replace('<img ','<img decoding="async" '));
 if(product || /^\/guides\/(hair|bath|home)\/$/.test(local)){
  let index=0;const entries=[];
  html=html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g,(tag,attrs,label)=>{
   if(label.includes('同類商品')||label.includes('Compare similar')||label.includes('先看香氣')||label.includes('Choose by'))return tag;
   const id=attrs.match(/\bid="([^"]+)"/)?.[1]||`reading-section-${++index}`;
   entries.push({id,label:label.replace(/<[^>]+>/g,'')});
   return `<h2${attrs.includes('id="')?attrs:attrs+` id="${id}"`}>${label}</h2>`;
  });
  if(entries.length>2){
   const toc=`<nav class="reading-toc" aria-label="${lang==='en'?'On this page':'本頁內容'}"><strong>${lang==='en'?'On this page':'快速閱讀'}</strong><ul>${entries.map(e=>`<li><a href="#${esc(e.id)}">${e.label}</a></li>`).join('')}</ul></nav>`;
   html=product?html.replace('<section id="product-story"',toc+'<section id="product-story"'):html.replace('<h2',toc+'<h2');
  }
 }
 return html;
}

export async function writeSearchFiles(paths,products,origin){
 const unique=[...new Set(paths)];
 const xml=(list)=>`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">${list.map(path=>{
  const local=path.replace(/^\/en(?=\/)/,'');const p=products.find(p=>local===`/products/${p.id}/`);
  return `<url><loc>${esc(origin+path)}</loc><lastmod>${updated}</lastmod>${[['zh-Hant',local],['en','/en'+local],['x-default',local]].map(([lang,url])=>`<xhtml:link rel="alternate" hreflang="${lang}" href="${esc(origin+url)}"/>`).join('')}${p?`<image:image><image:loc>${origin}/images/${p.id}.webp</image:loc></image:image>`:''}</url>`;
 }).join('')}</urlset>`;
 await fs.writeFile('dist/sitemap-products.xml',xml(unique.filter(p=>p.includes('/products/'))));
 await fs.writeFile('dist/sitemap-pages.xml',xml(unique.filter(p=>!p.includes('/products/'))));
 await fs.writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['sitemap-products.xml','sitemap-pages.xml'].map(file=>`<sitemap><loc>${origin}/${file}</loc></sitemap>`).join('')}</sitemapindex>`);
 await fs.appendFile('dist/_headers','/sitemap*.xml\n  Content-Type: application/xml; charset=utf-8\n  Cache-Control: public, max-age=300\n/robots.txt\n  Content-Type: text/plain; charset=utf-8\n  Cache-Control: public, max-age=300\n');
 console.log(JSON.stringify({uniqueProducts:products.length,indexablePages:unique.length,sitemaps:2}));
}
