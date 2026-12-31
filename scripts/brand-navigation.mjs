const definitions=[
 ['shower-mate','Shower Mate',/Shower\s*Mate/i],['nard','NARD',/\bNARD\b/i],
 ['illiyoon','ILLIYOON',/ILLIYOON/i],['derma-factory','Derma Factory',/Derma\s*Factory/i],
 ['nellies','Nellie’s',/Nellie[’']?s/i],['kundal','KUNDAL',/KUNDAL/i],
 ['dr-banggiwon','DR. BANGGIWON',/BANGGIWON/i],['thayers','THAYERS',/THAYERS/i],
 ['avca','AVCA',/\bAVCA\b/i],['kerastase','Kérastase',/K[eé]rastase/i],
];
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function brandsFor(products){
 return definitions.map(([slug,name,pattern])=>({slug,name,products:products.filter(p=>pattern.test(p.name+' '+p.en))})).filter(g=>g.products.length>1);
}
export function brandDirectory(products,lang){
 const groups=brandsFor(products),en=lang==='en',prefix=en?'/en':'';
 return `<section id="brands" class="brand-directory"><h2>${en?'Browse by brand':'按品牌找商品'}</h2><p>${en?'See the different product types and scents from the same brand.':'想找同品牌的洗髮、沐浴或保養品？展開品牌，就能直接看各款介紹。'}</p><div class="brand-directory-grid">${groups.map(g=>`<details id="brand-${g.slug}"><summary>${escape(g.name)} <span>${g.products.length} ${en?'products':'款'}</span></summary><ul>${g.products.map(p=>`<li><a href="${prefix}/products/${p.id}/">${escape(en?p.en:p.name)}</a></li>`).join('')}</ul></details>`).join('')}</div></section>`;
}
export function productBrandLink(product,products,lang){
 const group=brandsFor(products).find(g=>g.products.some(p=>p.id===product.id));
 if(!group)return '';
 return `<p class="product-brand-link"><a href="${lang==='en'?'/en':''}/catalog/#brand-${group.slug}">${lang==='en'?'Explore more from':'查看更多'} ${escape(group.name)} ${lang==='en'?'products':'商品'} →</a></p>`;
}
