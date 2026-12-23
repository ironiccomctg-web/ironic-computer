// IRONIC COMPUTER public product loader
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
      @media(max-width:520px){#productNotice .product-art{height:220px;min-height:220px}#productNotice .product-price{font-size:24px}}
    `;
    document.head.appendChild(style);
  }
  async function start(){
    try{
      if(!window.firebase) await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
      if(!firebase.firestore) await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
      if(!firebase.apps.length) firebase.initializeApp(firebaseConfig);
      const db=firebase.firestore();
      const grid=document.getElementById('productNotice'); if(!grid) return;
      addStyles();
      const snap=await db.collection('products').orderBy('createdAt','desc').get();
      if(snap.empty) return;
      grid.innerHTML='';
      snap.forEach(doc=>{
        const p=doc.data();
        const card=document.createElement('article');card.className='product-card';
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
        price.textContent=numericPrice ? '৳ '+(Number(numericPrice)?Number(numericPrice).toLocaleString('en-BD'):numericPrice) : 'দাম জানতে যোগাযোগ করুন';
        const desc=document.createElement('p');desc.className='product-description';desc.textContent=p.description||'';
        body.append(tag,h);
        if(model.textContent) body.appendChild(model);
        body.append(price);
        if(desc.textContent) body.append(desc);
        card.append(art,body);grid.appendChild(card);
      });
    }catch(e){console.error('Product list could not load:',e);}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
