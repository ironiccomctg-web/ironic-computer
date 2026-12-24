// IRONIC COMPUTER public product loader with working category filters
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
    'processor':['processor','cpu'],
    'motherboard':['motherboard','mainboard'],
    'ram':['ram','memory'],
    'ssd & hdd':['ssd','hdd','storage'],
    'graphics card':['graphics card','gpu','vga'],
    'power supply':['power supply','psu'],
    'pc casing':['pc casing','casing','case'],
    'monitor':['monitor','display'],
    'keyboard & mouse':['keyboard & mouse','keyboard','mouse'],
    'audio':['audio','headphone','headphones','speaker','speakers','earphone','earphones'],
    'laptop':['laptop','notebook'],
    'networking':['networking','router','wifi','wi-fi','network'],
    'smart watch':['smart watch','smartwatch','watch'],
    'power bank':['power bank','powerbank','portable charger'],
    'neckband':['neckband','neck band'],
    'earbuds':['earbuds','earbud','tws','true wireless'],
    'charger & cable':['charger & cable','charger','charging cable','adapter','cable'],
    'mobile accessories':['mobile accessories','phone stand','mobile stand','otg','phone cover','mobile cover'],
    'gaming gadgets':['gaming gadgets','gaming','gaming mouse','gaming keyboard','gamepad'],
    'other gadgets':['other gadgets','gadget','accessory','accessories']
  };
  let allProducts=[];
  let activeCategory='';
  function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim();}
  function categoryMatches(p, key){
    const aliases=categoryMap[key]||[key];
    const value=norm([p.category,p.name,p.brand,p.model].join(' '));
    return aliases.some(alias=>value.includes(norm(alias)));
  }
  function load(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
  function addStyles(){
    if(document.getElementById('ic-product-card-styles')) return;
    const style=document.createElement('style');
    style.id='ic-product-card-styles';
    style.textContent=`
      #productNotice .product-card{display:flex;flex-direction:column;height:100%;overflow:hidden}
      #productNotice .product-art{height:250px;min-height:250px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff;padding:12px}
      #productNotice .product-art img{display:block;width:100%;height:100%;max-height:226px;object-fit:contain;position:static}
      #productNotice .product-body{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:18px}
      #productNotice .product-body h3{margin:2px 0;font-size:20px;line-height:1.4;color:#172331;overflow-wrap:anywhere}
      #productNotice .product-model{font-size:14px;line-height:1.55;color:#425466;overflow-wrap:anywhere}
      #productNotice .product-price{font-size:25px;font-weight:800;line-height:1.3;color:#0878d1;margin-top:3px}
      #productNotice .product-description{font-size:13px;line-height:1.6;color:#667789;margin:2px 0 0;min-height:0}
      .ic-filter-status{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:14px 0;color:#435466;font-size:14px}
      .ic-filter-status button{border:0;border-radius:7px;padding:8px 13px;background:#0878d1;color:#fff;font-weight:bold;cursor:pointer}
      .cat.ic-category-active{outline:3px solid #0878d1;outline-offset:2px;background:#eef8ff}
      .ic-empty-products{grid-column:1/-1;background:#fff;border:1px dashed #b9c9d7;border-radius:12px;padding:28px;text-align:center;color:#667789}
      #productNotice .product-card.ic-linked-product{outline:4px solid #0878d1;outline-offset:4px;box-shadow:0 0 0 8px #0878d122}
      @media(max-width:520px){#productNotice .product-art{height:220px;min-height:220px}#productNotice .product-price{font-size:24px}}
    `;
    document.head.appendChild(style);
  }
  function setupCategoryLinks(){
    const cats=[...document.querySelectorAll('.cat')];
    cats.forEach(cat=>{
      cat.addEventListener('click',e=>{
        e.preventDefault();
        const label=norm(cat.querySelector('b')?.textContent||cat.textContent);
        activeCategory=label;
        cats.forEach(c=>c.classList.toggle('ic-category-active',c===cat));
        renderProducts();
        document.getElementById('products')?.scrollIntoView({behavior:'smooth',block:'start'});
      });
    });
  }
  function setupFilterStatus(){
    const heading=document.querySelector('#products');
    if(!heading||document.getElementById('icFilterStatus')) return;
    const status=document.createElement('div');
    status.id='icFilterStatus';
    status.className='ic-filter-status';
    status.hidden=true;
    const label=document.createElement('span');label.id='icFilterLabel';
    const clear=document.createElement('button');clear.type='button';clear.textContent='সব পণ্য দেখুন';
    clear.onclick=()=>{
      activeCategory='';
      document.querySelectorAll('.cat').forEach(c=>c.classList.remove('ic-category-active'));
      renderProducts();
    };
    status.append(label,clear);
    heading.appendChild(status);
  }
  function focusSharedProduct(){
    const productId=new URLSearchParams(window.location.search).get('product');
    if(!productId)return;
    const card=[...document.querySelectorAll('#productNotice .product-card')].find(el=>el.dataset.productId===productId);
    if(card){card.classList.add('ic-linked-product');card.scrollIntoView({behavior:'smooth',block:'center'});}
  }
  function renderProducts(){
    const grid=document.getElementById('productNotice');if(!grid)return;
    const status=document.getElementById('icFilterStatus');
    if(status){
      status.hidden=!activeCategory;
      const label=document.getElementById('icFilterLabel');
      if(label)label.textContent=activeCategory?'দেখছেন: '+activeCategory:'';
    }
    const shown=activeCategory?allProducts.filter(p=>categoryMatches(p,activeCategory)):allProducts;
    grid.innerHTML='';
    if(!shown.length){
      const empty=document.createElement('div');empty.className='ic-empty-products';
      empty.textContent=activeCategory?activeCategory+' ক্যাটাগরিতে এখনো কোনো পণ্য যোগ করা হয়নি।':'এখনো কোনো পণ্য যোগ করা হয়নি।';
      grid.appendChild(empty);return;
    }
    shown.forEach(p=>{
      const card=document.createElement('article');card.className='product-card';
      if(p.id)card.dataset.productId=p.id;
      const art=document.createElement('div');art.className='product-art';
      if(p.imageUrl){
        const img=document.createElement('img');img.src=p.imageUrl;img.alt=[p.brand,p.name,p.model].filter(Boolean).join(' ')||'Product';img.loading='lazy';art.appendChild(img);
      }else{art.textContent='🖥️';}
      const body=document.createElement('div');body.className='product-body';
      const tag=document.createElement('span');tag.className='product-tag';tag.textContent=p.category||'PRODUCT';
      const h=document.createElement('h3');h.textContent=p.name||'Product';
      const model=document.createElement('div');model.className='product-model';
      model.textContent=[p.brand,p.model].filter(Boolean).join(' • ');
      const price=document.createElement('div');price.className='product-price';
      const numericPrice=String(p.price??'').trim();
      price.textContent=numericPrice?'৳ '+(Number(numericPrice)?Number(numericPrice).toLocaleString('en-BD'):numericPrice):'দাম জানতে যোগাযোগ করুন';
      const desc=document.createElement('p');desc.className='product-description';desc.textContent=p.description||'';
      body.append(tag,h);
      if(model.textContent)body.appendChild(model);
      body.append(price);
      if(desc.textContent)body.append(desc);
      card.append(art,body);grid.appendChild(card);
    });
    requestAnimationFrame(focusSharedProduct);
  }
  async function start(){
    try{
      if(!window.firebase)await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
      if(!firebase.firestore)await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
      if(!firebase.apps.length)firebase.initializeApp(firebaseConfig);
      const grid=document.getElementById('productNotice');if(!grid)return;
      addStyles();setupFilterStatus();setupCategoryLinks();
      let snap;
      try{snap=await firebase.firestore().collection('products').orderBy('createdAt','desc').get();}
      catch(orderError){console.warn('Using product list without date sorting:',orderError);snap=await firebase.firestore().collection('products').get();}
      allProducts=snap.docs.map(doc=>({...doc.data(),id:doc.id}));
      renderProducts();
    }catch(e){console.error('Product list could not load:',e);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
