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
  async function start(){
    try{
      if(!window.firebase) await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
      if(!firebase.firestore) await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
      if(!firebase.apps.length) firebase.initializeApp(firebaseConfig);
      const db=firebase.firestore();
      const grid=document.getElementById('productNotice'); if(!grid) return;
      const snap=await db.collection('products').orderBy('createdAt','desc').get();
      if(snap.empty) return; // Keep the existing featured cards until the first product is added.
      grid.innerHTML='';
      snap.forEach(doc=>{const p=doc.data();const card=document.createElement('article');card.className='product-card';
        const art=document.createElement('div');art.className='product-art';
        if(p.imageUrl){const img=document.createElement('img');img.src=p.imageUrl;img.alt=p.name||'Product';img.loading='lazy';img.style.cssText='width:100%;height:100%;object-fit:contain';art.appendChild(img);}else{art.textContent='🖥️';}
        const body=document.createElement('div');body.className='product-body';
        const tag=document.createElement('span');tag.className='product-tag';tag.textContent=p.category||p.brand||'PRODUCT';
        const h=document.createElement('h3');h.textContent=p.name||'Product';
        const desc=document.createElement('p');desc.textContent=[p.brand,p.model,p.price?('৳ '+p.price):''].filter(Boolean).join(' • ')||'দাম ও বিস্তারিত জানতে যোগাযোগ করুন।';
        const a=document.createElement('a');a.className='product-btn';a.href='https://wa.me/8801630274300?text='+encodeURIComponent((p.name||'Product')+' এর বিস্তারিত ও দাম জানতে চাই');a.target='_blank';a.rel='noopener';a.textContent='WhatsApp-এ দাম জানুন';
        body.append(tag,h,desc,a);card.append(art,body);grid.appendChild(card);
      });
    }catch(e){console.error('Product list could not load:',e);}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
