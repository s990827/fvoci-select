import fs from 'node:fs/promises';
const products=[...JSON.parse(await fs.readFile('data/products-source.json','utf8')),...JSON.parse(await fs.readFile('data/additional-products.json','utf8'))];
await fs.mkdir('public/images',{recursive:true});
const queue=[...products];let good=0,failed=[];
await Promise.all(Array.from({length:5},async()=>{while(queue.length){let p=queue.shift();try{let path=`public/images/${p.id}.jpg`;try{await fs.access(path);good++;continue;}catch{}let r=await fetch(p.image,{signal:AbortSignal.timeout(25000)});if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error(r.status);await fs.writeFile(path,new Uint8Array(await r.arrayBuffer()));good++;}catch(e){failed.push({id:p.id,error:String(e)});}}}));
console.log(JSON.stringify({good,failed}));if(failed.length)process.exitCode=1;
