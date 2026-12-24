import {PRODUCTS,CATEGORIES} from './catalogue.mjs';
import {escapeHTML as esc} from './core.mjs';
import {toggleComparison,parseCollectionLink,collectionURL} from './experience-core.mjs';
import {RELEASE} from './release.mjs';
const $=s=>document.querySelector(s),isNative=navigator.userAgent.includes('TarafAndroid/');
const lang=()=>document.documentElement.lang==='en'?'en':'ar';
const L=(ar,en)=>lang()==='ar'?ar:en;
const releaseURL=`https://github.com/${RELEASE.repository}/releases/tag/${RELEASE.tag}`;
const apkURL=`https://github.com/${RELEASE.repository}/releases/download/${RELEASE.tag}/${RELEASE.apkName}`;
let compared=[],returnFocus=null,scheduled=false;
const dialog=document.createElement('dialog');dialog.id='extra-dialog';document.body.append(dialog);
const feedback=document.createElement('p');feedback.id='extra-status';feedback.className='sr-only';feedback.setAttribute('role','status');document.body.append(feedback);
function announce(ar,en){feedback.textContent=L(ar,en);}
function show(title,body){returnFocus=document.activeElement;dialog.innerHTML=`<div class="modal-header"><h2 id="extra-title">${esc(title)}</h2><button type="button" class="icon-button" data-extra="close" aria-label="${L('إغلاق','Close')}">×</button></div><div class="modal-body">${body}</div>`;dialog.setAttribute('aria-labelledby','extra-title');dialog.showModal();document.body.classList.add('modal-open');dialog.querySelector('button').focus();}
dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-open');if(returnFocus?.isConnected)returnFocus.focus();});
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
function comparison(){
 const products=compared.map(id=>PRODUCTS.find(p=>p.id===id)).filter(Boolean);
 if(products.length<2)return;
 show(L('قارن اختياراتك','Compare your selections'),`<p class="form-note">${L('قارن المجموعات، ثم اطلب العينات والمواصفات والأسعار. لا تعني المقارنة تأكيد توفر المنتجات.','Compare the ranges, then request samples, specifications and prices. This comparison does not confirm product availability.')}</p><div class="comparison-grid">${products.map(p=>{const category=CATEGORIES.find(c=>c[0]===p.category);return `<article class="comparison-item"><img src="${esc(p.image)}" alt="${esc(p.name[lang()])}" width="300" height="180"><h3>${esc(p.name[lang()])}</h3><small>${esc(category?.[lang()==='ar'?1:2]||'')}</small><p>${esc(p.description[lang()])}</p><strong>${L('السعر والتوفر عند الطلب','Price and availability on request')}</strong><button class="btn green" type="button" data-extra="quote-add" data-action="add" data-id="${p.id}">${L('أضف لعرض السعر','Add to quote')}</button></article>`;}).join('')}</div>`);
}
function share(id){
 const p=PRODUCTS.find(p=>p.id===id);if(!p)return;
 const url=collectionURL(new URL('./',location.href).href,id,lang(),PRODUCTS);
 show(L('مشاركة المجموعة','Share this collection'),`<p>${esc(p.name[lang()])}</p><label class="field">${L('رابط المجموعة فقط — دون بياناتك الشخصية','Collection link only — no personal information')}<input id="collection-link" readonly dir="ltr" value="${esc(url)}"></label><button class="btn green" data-extra="copy-link" type="button">${L('نسخ الرابط','Copy link')}</button><p id="share-result" role="status"></p>`);
}
function updateComparison(){
 const bar=$('#compare-bar');if(bar){bar.querySelector('[data-compare-count]').textContent=L(`تم اختيار ${compared.length} من 3 مجموعات`,`Selected ${compared.length} of 3 collections`);bar.querySelector('[data-extra="compare-open"]').disabled=compared.length<2;bar.querySelector('[data-extra="compare-clear"]').hidden=compared.length===0;}
 document.querySelectorAll('[data-extra="compare-toggle"]').forEach(b=>{const active=compared.includes(b.dataset.id),value=String(active);if(b.getAttribute('aria-pressed')!==value)b.setAttribute('aria-pressed',value);});
}
function downloadsMarkup(){
 const download=isNative?'downloads/taraf-store-preview.apk':apkURL;
 return `<div class="download-card"><div><div class="eyebrow">TARAF · ${esc(RELEASE.version)} PREVIEW</div><h2 id="downloads-title">${L('ترف معك، أينما كانت مساحتك.','Your next space. In your pocket.')}</h2><p>${L('نزّل نسخة أندرويد التجريبية أو ثبّت الموقع من متصفحك. نسخة خفيفة، دون حساب أو دفع إلكتروني.','Download the Android preview or install the website from your browser. Lightweight, with no account or online payment.')}</p><div class="download-actions"><a class="btn gold" ${isNative?'download':''} href="${download}">${L('تنزيل APK لأندرويد','Download Android APK')}</a>${isNative?'':`<a class="btn ghost" href="${releaseURL}" rel="noopener noreferrer">${L('الإصدار وملفات التحقق','Release and verification files')}</a>`}<button class="btn ghost" data-action="install">${L('تثبيت الموقع','Install website')}</button></div><p class="download-note">${L('أندرويد 8 فأحدث · 140.7 كيلوبايت · نسخة تجريبية خارج Google Play. لم تُختبر على جهاز فعلي.','Android 8+ · 140.7 KB · Sideloading preview, not a Google Play release. Not tested on a physical device.')}</p></div><div class="download-mark" aria-hidden="true"><img src="assets/mark.svg" width="144" height="92" alt=""><span>01 / MATERIAL EDIT</span></div></div><div class="help-grid"><div><div class="eyebrow">${L('قبل أن تبدأ','BEFORE YOU BEGIN')}</div><h2>${L('كل التفاصيل، بوضوح.','A few things, made clear.')}</h2><p>${L('من أول اختيار إلى عرض السعر.','From your first selection to a quotation.')}</p></div><div class="help-answers"><details><summary>${L('كيف أطلب عرض سعر؟','How do I request a quotation?')}</summary><p>${L('أضف المجموعات إلى السلة، وحدّد المساحة اختيارياً. جهّز رسالة واتساب، ثم راجعها واضغط إرسال داخل واتساب. لا يوجد دفع أو طلب شراء مؤكد هنا.','Add collections to your basket and optionally enter an area. Prepare the WhatsApp message, then review and send it in WhatsApp. This is not a checkout or confirmed purchase.')}</p></details><details><summary>${L('هل الصور والأسعار والمخزون مؤكدة؟','Are photos, prices and stock confirmed?')}</summary><p>${L('الصور من كتالوج ترف، وبعض الأنماط والألوان توضيحية. الأسعار والمخزون والمقاسات والتوريد تحتاج إلى تأكيد من الفريق.','Photos come from the Taraf catalogue; some patterns and colours are illustrative. The team must confirm prices, availability, dimensions and supply.')}</p></details><details><summary>${L('كيف أثبّت التطبيق؟','How do I install the app?')}</summary><p>${L('نزّل APK على أندرويد، ثم افتحه واسمح لهذا المصدر فقط عند الطلب. أبقِ Play Protect مفعلاً. على iPhone استخدم Safari ثم مشاركة وإضافة إلى الشاشة الرئيسية.','Download the APK on Android, open it and allow that source only when prompted. Keep Play Protect enabled. On iPhone, use Safari, Share, then Add to Home Screen.')}</p></details><details><summary>${L('ماذا يحدث عند انقطاع الإنترنت؟','What happens without internet?')}</summary><p>${L('الموقع يحفظ صفحات التصفح بعد الزيارة. حزمة أندرويد تتضمن نسخة التصفح الأصلية؛ التحسينات الجديدة تظهر عند الاتصال بالموقع. إرسال واتساب والتنزيل يحتاجان إلى الإنترنت.','The website caches browsing after a visit. The Android package contains the original offline edition; new website features appear when connected. WhatsApp and downloads need internet.')}</p></details><details><summary>${L('هل يتم حفظ بياناتي؟','Is my information saved?')}</summary><p>${L('اللغة والمفضلة وسلة العرض تُحفظ على جهازك. المقارنة تبقى في الجلسة الحالية فقط. روابط المشاركة لا تتضمن بيانات النموذج. راجع الخصوصية أسفل الصفحة.','Language, favourites and the quote basket are stored on your device. Comparisons last only for the current session. Shared links exclude form details. See Privacy in the footer.')}</p></details></div></div>`;
}
function decorate(){
 const grid=$('#product-grid');if(!grid)return;
 for(const card of grid.querySelectorAll('.product')){
  if(card.querySelector('.product-extras'))continue;
  const id=card.querySelector('[data-action="detail"]')?.dataset.id,p=PRODUCTS.find(p=>p.id===id);if(!p)continue;
  const row=document.createElement('div');row.className='product-extras';row.innerHTML=`<button type="button" data-extra="compare-toggle" data-id="${p.id}" aria-pressed="${compared.includes(p.id)}" aria-label="${L('مقارنة','Compare')} — ${esc(p.name[lang()])}">${L('مقارنة','Compare')}</button><button type="button" data-extra="share" data-id="${p.id}" aria-label="${L('مشاركة','Share')} — ${esc(p.name[lang()])}">${L('مشاركة','Share')}</button>`;card.querySelector('.product-info').append(row);
 }
 if(!$('#compare-bar')){const bar=document.createElement('div');bar.id='compare-bar';bar.className='compare-bar';bar.innerHTML=`<span data-compare-count></span><div><button type="button" class="btn green" data-extra="compare-open">${L('مقارنة الاختيارات','Compare selections')}</button><button type="button" class="text-button" data-extra="compare-clear">${L('مسح','Clear')}</button></div>`;grid.before(bar);updateComparison();}
 if(!$('#downloads')){const section=document.createElement('section');section.id='downloads';section.className='downloads-section wrap';section.setAttribute('aria-labelledby','downloads-title');section.innerHTML=downloadsMarkup();$('#app main').append(section);}
 const footer=$('.footer-actions');if(footer&&!footer.querySelector('a[href="#downloads"]')){const a=document.createElement('a');a.href='#downloads';a.textContent=L('التنزيل والمساعدة','Downloads & help');footer.append(a);}
 const nav=$('.nav-links');if(nav&&!nav.querySelector('a[href="#downloads"]')){const a=document.createElement('a');a.href='#downloads';a.textContent=L('التطبيق','Get the app');nav.append(a);}
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-extra]');if(!b)return;
 const action=b.dataset.extra,id=b.dataset.id;
 if(action==='close'){dialog.close();return;}
 if(action==='compare-toggle'){
  const limited=compared.length===3&&!compared.includes(id);compared=toggleComparison(compared,id,PRODUCTS);updateComparison();
  if(limited){announce('يمكن مقارنة ثلاث مجموعات. أزل اختياراً أولاً.','Compare up to three collections. Remove a selection first.');const bar=$('#compare-bar');bar.querySelector('[data-compare-count]').textContent=L('الحد 3 مجموعات — أزل اختياراً أولاً','Limit: 3 collections — remove one first');}
  return;
 }
 if(action==='compare-open'){comparison();return;}
 if(action==='compare-clear'){compared=[];updateComparison();return;}
 if(action==='share'){share(id);return;}
 if(action==='quote-add'){b.textContent=L('أضيفت إلى السلة','Added to basket');b.disabled=true;return;}
 if(action==='copy-link'){const input=$('#collection-link');try{await navigator.clipboard.writeText(input.value);$('#share-result').textContent=L('تم نسخ الرابط','Link copied');}catch{input.focus();input.select();$('#share-result').textContent=L('انسخ الرابط المحدّد يدوياً','Copy the selected link manually');}}
});
// A language change rebuilds #app; filtered product cards also need controls.
new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;decorate();});}).observe($('#app'),{childList:true,subtree:true});
decorate();
const shared=parseCollectionLink(location.search,PRODUCTS);
if(shared){if(shared.lang!==lang())$('[data-action="language"]')?.click();$(`[data-action="detail"][data-id="${shared.id}"]`)?.click();}
