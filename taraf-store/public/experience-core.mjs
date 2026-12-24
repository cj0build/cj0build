/** Collection sharing never includes customer or quote-form information. */
export function toggleComparison(current,id,products){
 const allowed=new Set(products.map(p=>p.id));
 const clean=[...new Set((Array.isArray(current)?current:[]).filter(x=>allowed.has(x)))].slice(0,3);
 if(!allowed.has(id))return clean;
 if(clean.includes(id))return clean.filter(x=>x!==id);
 return clean.length<3?[...clean,id]:clean;
}
export function parseCollectionLink(search,products){
 const params=new URLSearchParams(search),id=params.get('collection');
 if(!products.some(p=>p.id===id))return null;
 return {id,lang:params.get('lang')==='en'?'en':'ar'};
}
export function collectionURL(base,id,lang,products){
 if(!products.some(p=>p.id===id))throw new RangeError('Unknown collection');
 const u=new URL(base);
 if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw new TypeError('Invalid store URL');
 u.search='';u.hash='';u.searchParams.set('collection',id);u.searchParams.set('lang',lang==='en'?'en':'ar');
 return u.href;
}
