// IRONIC COMPUTER — product listing, full product details and dedicated checkout
(function(){
 const firebaseConfig={
  apiKey:"AIzaSyAzj42Ns1OrZkpTyfk9dscCTFqc2FpoXI4",
  authDomain:"ironic-computer.firebaseapp.com",
  projectId:"ironic-computer",
  storageBucket:"ironic-computer.firebasestorage.app",
  messagingSenderId:"845083360989",
  appId:"1:845083360989:web:2c2c3493a40cc14c31a534",
  measurementId:"G-3T180YD1ZJ"
 };
 const categoryMap={
  'processor':['processor','cpu'],'motherboard':['motherboard','mainboard'],'ram':['ram','memory'],
  'ssd & hdd':['ssd','hdd','storage'],'graphics card':['graphics card','gpu','vga'],
  'power supply':['power supply','psu'],'pc casing':['pc casing','casing','case'],'monitor':['monitor','display'],
  'keyboard & mouse':['keyboard & mouse','keyboard','mouse'],'audio':['audio','headphone','headphones','speaker','speakers','earphone','earphones'],
  'laptop':['laptop','notebook'],'networking':['networking','router','wifi','wi-fi','network'],
  'smart watch':['smart watch','smartwatch','watch'],'power bank':['power bank','powerbank','portable charger'],
  'neckband':['neckband','neck band'],'earbuds':['earbuds','earbud','tws','true wireless'],
  'charger & cable':['charger & cable','charger','charging cable','adapter','cable'],
  'mobile accessories':['mobile accessories','phone stand','mobile stand','otg','phone cover','mobile cover'],
  'gaming gadgets':['gaming gadgets','gaming','gaming mouse','gaming keyboard','gamepad'],'other gadgets':['other gadgets','gadget','accessory','accessories']
 };
 let allProducts=[],activeCategory='',selectedProduct=null;
 const $=id=>document.getElementById(id);
 const money=v=>{const n=Number(String(v??'').replace(/[^\d.]/g,''));return n?`৳ ${n.toLocaleString('en-BD')}`:(v?'৳ '+v:'দাম জানতে যোগাযোগ করুন');};
 const norm=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
 function load(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
 function categoryMatches(p,key){return (categoryMap[key]||[key]).some(a=>norm([p.category,p.name,p.brand,p.model].join(' ')).includes(norm(a)));}
 function safeText(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 function renderProducts(){
  const grid=$('productNotice');if(!grid)return;
  grid.innerHTML='';
  const shown=activeCategory?allProducts.filter(p=>categoryMatches(p,activeCategory)):allProducts;
  if(!shown.length){grid.innerHTML='<div class="ic-empty-products">এখনো কোনো পণ্য যোগ করা হয়নি।</div>';return;}
  shown.forEach(p=>{
   const card=document.createElement('article');card.className='product-card';card.dataset.productId=p.id;
   const art=document.createElement('div');art.className='product-art';
   if(p.imageUrl){const im=document.createElement('img');im.src=p.imageUrl;im.alt=p.name||'Product';im.loading='lazy';art.appendChild(im);}else art.textContent='🖥️';
   const body=document.createElement('div');body.className='product-body';
   const tag=document.createElement('span');tag.className='product-tag';tag.textContent=p.category||'PRODUCT';
   const h=document.createElement('h3');h.textContent=p.name||'Product';
   const model=document.createElement('div');model.className='product-model';model.textContent=[p.brand,p.model].filter(Boolean).join(' • ');
   const price=document.createElement('div');price.className='product-price';price.textContent=money(p.price);
   const actions=document.createElement('div');actions.className='product-actions';
   const view=document.createElement('button');view.type='button';view.className='product-view-btn';view.textContent='বিস্তারিত দেখুন';
   const buy=document.createElement('button');buy.type='button';buy.className='product-buy-btn';buy.textContent='Buy Now';
   view.onclick=e=>{e.stopPropagation();openProduct(p.id);};buy.onclick=e=>{e.stopPropagation();openProduct(p.id,true);};
   actions.append(view,buy);body.append(tag,h);if(model.textContent)body.append(model);body.append(price,actions);card.append(art,body);
   card.addEventListener('click',()=>openProduct(p.id));grid.appendChild(card);
  });
 }
 function setupCategories(){
  document.querySelectorAll('.cat').forEach(cat=>cat.addEventListener('click',e=>{
   e.preventDefault();activeCategory=norm(cat.querySelector('b')?.textContent||cat.textContent);
   document.querySelectorAll('.cat').forEach(c=>c.classList.toggle('ic-category-active',c===cat));
   renderProducts();$('products')?.scrollIntoView({behavior:'smooth',block:'start'});
  }));
 }
 function parseRows(value){
  return String(value||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>{
   const i=line.indexOf(':');return i>0?{label:line.slice(0,i).trim(),value:line.slice(i+1).trim()}:{label:'',value:line};
  });
 }
 function renderRows(rows){
  if(!rows.length)return '<div class="ic-detail-empty">তথ্য শিগগিরই যোগ করা হবে।</div>';
  return `<div class="ic-spec-table">${rows.map(r=>`<div class="ic-spec-row">${r.label?`<div class="ic-spec-label">${safeText(r.label)}</div>`:''}<div class="ic-spec-value">${safeText(r.value)}</div></div>`).join('')}</div>`;
 }
 function parseRows(value){
  return String(value||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>{const i=line.indexOf(':');return i>0?{label:line.slice(0,i).trim(),value:line.slice(i+1).trim()}:{label:'',value:line};});
 }
 function renderRows(rows){
  if(!rows.length)return '<div class="ic-detail-empty">তথ্য শিগগিরই যোগ করা হবে।</div>';
  return `<div class="ic-spec-table">${rows.map(r=>`<div class="ic-spec-row">${r.label?`<div class="ic-spec-label">${safeText(r.label)}</div>`:''}<div class="ic-spec-value">${safeText(r.value)}</div></div>`).join('')}</div>`;
 }
 function openProduct(id,goCheckout=false){
  const p=allProducts.find(x=>x.id===id);if(!p)return;
  selectedProduct=p;
  const detail=$('icProductDetail');
  const image=p.imageUrl?`<img src="${safeText(p.imageUrl)}" alt="${safeText(p.name)}">`:'<div style="font-size:90px">🖥️</div>';
  const features=parseRows(p.keyFeatures);
  if(!features.length){if(p.model)features.push({label:'Model',value:p.model});if(p.category)features.push({label:'Category',value:p.category});}
  const spec=parseRows(p.specifications),physical=parseRows(p.physicalSpecifications);
  const status=p.stockStatus||'স্টক জানতে যোগাযোগ করুন',code=p.productCode||p.id;
  const old=Number(String(p.regularPrice||'').replace(/[^\d.]/g,'')),current=Number(String(p.price||'').replace(/[^\d.]/g,''));
  detail.innerHTML=`<div class="ic-detail-card"><div class="ic-detail-image">${image}</div><div class="ic-detail-info">
   <div class="ic-detail-brand">IRONIC COMPUTER · PRODUCT DETAILS</div><h1>${safeText(p.name||'Product')}</h1>
   <div class="ic-meta">${p.brand?`<span>Brand: <b>${safeText(p.brand)}</b></span>`:''}<span>Status: <b>${safeText(status)}</b></span><span>Product Code: <b>${safeText(code)}</b></span></div>
   <div class="ic-detail-price">${money(p.price)} ${old>current&&current>0?`<del class="ic-detail-old">${money(old)}</del>`:''}</div>
   ${old>current&&current>0?`<div class="ic-save-note">You save ${money(old-current)}</div>`:''}
   <h3>Key Features</h3><ul class="ic-feature-list">${features.length?features.map(f=>`<li>${safeText(f.label?f.label+': ':'')}${safeText(f.value)}</li>`).join(''):'<li>পণ্যের বিস্তারিত তথ্য নিচে দেওয়া হয়েছে।</li>'}</ul>
   ${spec.length?`<h2 class="ic-section-title">Specification</h2><h3 class="ic-spec-heading">Main Feature</h3>${renderRows(spec)}`:''}
   ${physical.length?`<h3 class="ic-spec-heading">Physical Specification</h3>${renderRows(physical)}`:''}
   ${p.warranty?`<h3 class="ic-spec-heading">Manufacturer Warranty</h3><div class="ic-warranty">${safeText(p.warranty)}</div>`:''}
   ${p.description?`<h3>বিস্তারিত বিবরণ</h3><div class="ic-detail-desc">${safeText(p.description)}</div>`:''}
   <button class="ic-detail-buy" type="button" id="icDetailBuy">BUY NOW — অর্ডার করুন</button></div></div>`;
  $('icDetailBuy').onclick=showCheckout;
  const u=new URL(location.href);u.searchParams.set('product',id);u.searchParams.delete('checkout');history.pushState({},'',u.pathname+u.search+u.hash);
  $('icProductScreen').classList.add('active');$('icCheckoutScreen').classList.remove('active');document.body.classList.add('ic-screen-open');window.scrollTo(0,0);
  if(goCheckout)showCheckout();
 }
 function showCheckout(){
  if(!selectedProduct)return;
  const p=selectedProduct;
  $('icCheckoutMount').innerHTML=`<div class="ic-checkout-card">
   <div class="ic-checkout-head"><h1>আপনার অর্ডার সম্পন্ন করুন</h1><p>IRONIC COMPUTER থেকে কেনাকাটার জন্য ধন্যবাদ। নিচের তথ্যগুলো পূরণ করুন।</p></div>
   <div class="ic-checkout-content">
    <form class="ic-checkout-form" id="icCheckoutForm">
     <div class="ic-checkout-field"><label for="icName">আপনার নাম *</label><input id="icName" name="name" required autocomplete="name" placeholder="সম্পূর্ণ নাম লিখুন"><small class="ic-hint">যে নামে পণ্যটি গ্রহণ করবেন</small></div>
     <div class="ic-checkout-field"><label for="icPhone">মোবাইল নম্বর *</label><input id="icPhone" name="phone" type="tel" required placeholder="01XXXXXXXXX" autocomplete="tel"><small class="ic-hint">সচল নম্বর দিন, প্রয়োজনে যোগাযোগ করা হবে</small></div>
     <div class="ic-checkout-field"><label for="icEmail">ইমেইল ঠিকানা *</label><input id="icEmail" name="email" type="email" required autocomplete="email" placeholder="example@email.com"></div>
     <div class="ic-checkout-field"><label for="icQty">পরিমাণ *</label><input id="icQty" name="quantity" type="number" min="1" value="1" required></div>
     <div class="ic-checkout-field"><label for="icArea">জেলা ও শহর *</label><input id="icArea" name="area" required placeholder="যেমন: চট্টগ্রাম"></div>
     <div class="ic-checkout-field"><label for="icPostcode">পোস্ট কোড (ঐচ্ছিক)</label><input id="icPostcode" name="postcode" inputmode="numeric" placeholder="যেমন: 4000"></div>
     <div class="ic-checkout-field full"><label for="icZone">ডেলিভারি এলাকা *</label><select id="icZone" name="zone"><option value="ctg_city">চট্টগ্রাম সিটির মধ্যে — ৳৭০</option><option value="outside_ctg">চট্টগ্রামের বাইরে — ৳১৮০</option></select></div>
     <div class="ic-delivery-hint"><b>🚚 নির্ধারিত কুরিয়ার চার্জ</b><br><span class="ic-hint">চট্টগ্রাম সিটি ৳৭০ · চট্টগ্রামের বাইরে ৳১৮০</span></div>
     <div class="ic-checkout-field full"><label for="icAddress">সম্পূর্ণ ডেলিভারি ঠিকানা *</label><textarea id="icAddress" name="address" required placeholder="বাসা/ফ্ল্যাট, রোড, এলাকা, থানা, জেলা"></textarea><small class="ic-hint">সঠিক ঠিকানা দিলে ডেলিভারি সহজ হবে</small></div>
     <div class="ic-checkout-field full"><label for="icPayment">পেমেন্ট পদ্ধতি *</label><select id="icPayment" name="payment" required><option value="ক্যাশ অন ডেলিভারি">ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে মূল্য পরিশোধ)</option><option value="bKash">মোবাইল ব্যাংকিং — bKash</option><option value="Nagad">মোবাইল ব্যাংকিং — Nagad</option><option value="Rocket">মোবাইল ব্যাংকিং — Rocket</option><option value="Upay">মোবাইল ব্যাংকিং — Upay</option><option value="দোকান থেকে সংগ্রহ ও পেমেন্ট">দোকান থেকে সংগ্রহ ও পেমেন্ট</option></select><small class="ic-hint">ক্যাশ অন ডেলিভারি অথবা আপনার পছন্দের মোবাইল ব্যাংকিং নির্বাচন করুন।</small></div>
     <div class="ic-mobile-payment" id="icBankInfo" hidden><b>মোবাইল ব্যাংকিং নম্বর: 01853627911</b><div class="ic-hint">পেমেন্ট করার আগে WhatsApp-এ অর্ডার ও মোট টাকা নিশ্চিত করুন।</div><div class="ic-checkout-field" style="margin-top:10px"><label for="icTrx">ট্রানজেকশন আইডি (ঐচ্ছিক)</label><input id="icTrx" name="trx" placeholder="TrxID লিখুন"></div></div>
     <div class="ic-checkout-field full"><label for="icNotes">অতিরিক্ত নির্দেশনা (ঐচ্ছিক)</label><textarea id="icNotes" name="notes" placeholder="পছন্দের মডেল, রং বা ডেলিভারি সংক্রান্ত তথ্য"></textarea></div>
     <button class="ic-checkout-submit" type="submit">WhatsApp-এ অর্ডার পাঠান</button>
    </form>
    <aside class="ic-order-summary"><h3>অর্ডারের সারাংশ</h3><div class="ic-summary-product">${p.imageUrl?`<img src="${safeText(p.imageUrl)}" alt="">`:'<span style="font-size:35px">🖥️</span>'}<div><b>${safeText(p.name)}</b><div class="ic-hint">${safeText([p.brand,p.model].filter(Boolean).join(' • '))}</div></div></div><p>পণ্যের মূল্য: <b>${money(p.price)}</b></p><p>কুরিয়ার চার্জ: <b id="icDeliveryFee">৳ ৮০</b></p><div class="ic-summary-total"><span>সর্বমোট</span><span id="icTotal">${money(p.price)}</span></div></aside>
   </div></div>`;
  $('icProductScreen').classList.remove('active');$('icCheckoutScreen').classList.add('active');document.body.classList.add('ic-screen-open');
  const payment=$('icPayment'),bank=$('icBankInfo');payment.addEventListener('change',()=>bank.hidden=!['bKash','Nagad','Rocket','Upay'].includes(payment.value));
  const priceNum=Number(String(p.price||'').replace(/[^\d.]/g,''))||0;
  const deliveryFor=zone=>zone==='ctg_city'?70:180;
  const fmt=n=>'৳ '+Number(n||0).toLocaleString('en-BD');
  function refreshTotals(){const q=Math.max(1,Number($('icQty').value)||1),fee=deliveryFor($('icZone').value);$('icDeliveryFee').textContent=fmt(fee);$('icTotal').textContent=priceNum?fmt(priceNum*q+fee):'দাম জানতে যোগাযোগ করুন';}
  $('icQty').addEventListener('input',refreshTotals);$('icZone').addEventListener('change',refreshTotals);refreshTotals();
  $('icCheckoutForm').addEventListener('submit',async e=>{
   e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;
   const f=new FormData(form),q=Math.max(1,Number(f.get('quantity'))||1),zone=String(f.get('zone')),delivery=deliveryFor(zone),subtotal=priceNum*q,total=subtotal+delivery;
   const order={productId:p.id,productName:p.name||'',brand:p.brand||'',model:p.model||'',unitPrice:priceNum,quantity:q,subtotal,deliveryZone:zone,deliveryLabel:zone==='ctg_city'?'চট্টগ্রাম সিটির মধ্যে':'চট্টগ্রামের বাইরে',deliveryCharge:delivery,total,customerName:String(f.get('name')).trim(),phone:String(f.get('phone')).trim(),email:String(f.get('email')).trim(),area:String(f.get('area')).trim(),postcode:String(f.get('postcode')||'').trim(),address:String(f.get('address')).trim(),payment:String(f.get('payment')),trx:String(f.get('trx')||'').trim(),notes:String(f.get('notes')||'').trim(),status:'নতুন',createdAt:firebase.firestore.FieldValue.serverTimestamp()};
   const btn=form.querySelector('.ic-checkout-submit');btn.disabled=true;btn.textContent='অর্ডার সংরক্ষণ হচ্ছে...';
   try{
    const doc=await firebase.firestore().collection('orders').add(order);order.orderId=doc.id;
    const msg=['নতুন পণ্য অর্ডার — IRONIC COMPUTER','',`অর্ডার আইডি: ${doc.id}`,`পণ্য: ${order.productName}`,`পণ্যের একক মূল্য: ${fmt(priceNum)}`,`পরিমাণ: ${q}`,`পণ্যের মোট: ${fmt(subtotal)}`,`ডেলিভারি: ${order.deliveryLabel}`,`কুরিয়ার চার্জ: ${fmt(delivery)}`,`সর্বমোট: ${fmt(total)}`,`নাম: ${order.customerName}`,`মোবাইল: ${order.phone}`,`ইমেইল: ${order.email}`,`জেলা/শহর: ${order.area}`,`পোস্ট কোড: ${order.postcode||'দেওয়া হয়নি'}`,`সম্পূর্ণ ঠিকানা: ${order.address}`,`পেমেন্ট: ${order.payment}`,`TrxID: ${order.trx||'দেওয়া হয়নি'}`,`নির্দেশনা: ${order.notes||'নেই'}`,'','দয়া করে অর্ডারটি নিশ্চিত করুন।'].join('\n');
    const wa='https://wa.me/8801630274300?text='+encodeURIComponent(msg);
    $('icCheckoutMount').innerHTML=`<div class="ic-confirm-screen"><h2>অর্ডার গ্রহণ করা হয়েছে!</h2><p>আপনার অর্ডার নম্বর: <b>${safeText(doc.id)}</b></p><p>অর্ডারটি নিশ্চিত হলে দোকান থেকে রিসিপ্ট/অর্ডার স্লিপ তৈরি করা যাবে।</p><button class="ic-detail-buy" id="icSendWhatsApp">WhatsApp-এ অর্ডার পাঠান</button><button class="ic-back" onclick="icShowHome()">হোমপেজে ফিরে যান</button></div>`;
    $('icSendWhatsApp').onclick=()=>window.open(wa,'_blank','noopener');
   }catch(err){alert('অর্ডার সংরক্ষণ হয়নি: '+err.message+'। Firebase Firestore Rules পরীক্ষা করুন।');btn.disabled=false;btn.textContent='আবার চেষ্টা করুন';}
  });
  const u=new URL(location.href);u.searchParams.set('product',p.id);u.searchParams.set('checkout','1');history.pushState({},'',u.pathname+u.search+u.hash);window.scrollTo(0,0);
 }
 window.icRenderProductFromUrl=function(){
  const q=new URLSearchParams(location.search),id=q.get('product');if(!id){icShowHome();return;}
  const p=allProducts.find(x=>x.id===id);if(!p)return;
  selectedProduct=p;
  if(q.has('checkout'))showCheckout();else openProduct(id);
 };
 async function start(){
  try{
   if(!window.firebase)await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
   if(!firebase.firestore)await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
   if(!firebase.apps.length)firebase.initializeApp(firebaseConfig);
   const grid=$('productNotice');if(!grid)return;
   let snap;try{snap=await firebase.firestore().collection('products').orderBy('createdAt','desc').get();}catch(e){snap=await firebase.firestore().collection('products').get();}
   allProducts=snap.docs.map(d=>({...d.data(),id:d.id}));
   renderProducts();setupCategories();
   const q=new URLSearchParams(location.search),id=q.get('product');
   if(id){const p=allProducts.find(x=>x.id===id);if(p){selectedProduct=p;if(q.has('checkout'))showCheckout();else openProduct(id);}}
  }catch(e){console.error('Product list could not load:',e);}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();