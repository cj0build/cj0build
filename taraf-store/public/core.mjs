/** Pure business logic. No payments, fabricated prices or server-side orders. */
export const normalizeText = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').trim();
export function calculateArea(length,width,waste=7){
 const l=Number(length),w=Number(width),p=Number(waste);
 if(!Number.isFinite(l)||!Number.isFinite(w)||l<=0||w<=0||l>1000||w>1000)throw new RangeError('Invalid dimensions');
 if(!Number.isFinite(p)||p<0||p>30)throw new RangeError('Invalid allowance');
 return {net:Math.round(l*w*100)/100,total:Math.ceil((l*w*(1+p/100)-1e-9)*100)/100,waste:p};
}
export function filterProducts(products,category='all',query=''){
 const q=normalizeText(query);return products.filter(p=>(category==='all'||p.category===category)&&(!q||normalizeText(`${p.name.ar} ${p.name.en} ${p.description?.ar??''} ${p.description?.en??''}`).includes(q)));
}
export function sanitizeBasket(input,products){
 if(!Array.isArray(input))return [];const allowed=new Set(products.map(p=>p.id)),result=new Map();
 for(const item of input.slice(0,100)){if(!item||!allowed.has(item.id))continue;const a=item.area==null||item.area===''?null:Number(item.area);if(a!==null&&(!Number.isFinite(a)||a<=0||a>1000000))continue;result.set(item.id,{id:item.id,area:a});}
 return [...result.values()];
}
export function safeState(raw,products){
 const blank={lang:'ar',basket:[],favourites:[]};try{const s=JSON.parse(raw);if(!s||typeof s!=='object')return blank;return {lang:s.lang==='en'?'en':'ar',basket:sanitizeBasket(s.basket,products),favourites:Array.isArray(s.favourites)?[...new Set(s.favourites.filter(id=>products.some(p=>p.id===id)))]:[]};}catch{return blank;}
}
export function quoteMessage(basket,products,customer={},lang='ar'){
 const ar=lang!=='en',lines=[ar?'طلب عرض سعر — ترف الخيوط الذهبية':'Quotation enquiry — Taraf Alkhuyut Aldhahabiya',''];
 for(const item of sanitizeBasket(basket,products)){const p=products.find(x=>x.id===item.id);lines.push(`• ${p.name[ar?'ar':'en']}${item.area?` — ${item.area} ${ar?'م²':'m²'}`:''}`);}
 for(const [key,label]of [['name',ar?'الاسم':'Name'],['city',ar?'المدينة':'City'],['notes',ar?'تفاصيل المشروع':'Project details']]){const v=String(customer[key]??'').trim().slice(0,key==='notes'?500:100);if(v)lines.push(`${label}: ${v}`);}
 lines.push('',ar?'يرجى تأكيد الخيارات المتاحة والمقاسات والسعر والتوريد. هذا استفسار وليس طلب شراء مؤكداً.':'Please confirm available options, dimensions, price and supply. This is an enquiry, not a confirmed purchase.');return lines.join('\n');
}
export function whatsappURL(phone,message){if(!/^[1-9]\d{7,14}$/.test(phone))throw new TypeError('Invalid international phone');return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;}
export function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
