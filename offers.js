// IRONIC COMPUTER offer poster layout: one large poster and two smaller posters
(function(){
 const config={apiKey:"AIzaSyAzj42Ns1OrZkpTyfk9dscCTFqc2FpoXI4",authDomain:"ironic-computer.firebaseapp.com",projectId:"ironic-computer",storageBucket:"ironic-computer.firebasestorage.app",messagingSenderId:"845083360989",appId:"1:845083360989:web:2c2c3493a40cc14c31a534"};
 function load(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
 function makeCard(o){
  const card=document.createElement('article');card.className='offer-card';
  const img=document.createElement('img');img.src=o.imageUrl;img.alt=o.title||'Special offer';img.loading='lazy';card.appendChild(img);
  if(o.title){const title=document.createElement('h3');title.textContent=o.title;card.appendChild(title);}
  if(o.description){const desc=document.createElement('p');desc.textContent=o.description;card.appendChild(desc);}
  if(o.link){const a=document.createElement('a');a.href=o.link;a.target='_blank';a.rel='noopener';a.textContent='অফার দেখুন';card.appendChild(a);}
  return card;
 }
 async function start(){
  try{
   if(!window.firebase)await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
   if(!firebase.firestore)await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
   if(!firebase.apps.length)firebase.initializeApp(config);
   const section=document.getElementById('offersSection'),grid=document.getElementById('offersGrid'),more=document.getElementById('offersMoreGrid');if(!section||!grid)return;
   let snap;
   try{snap=await firebase.firestore().collection('offers').orderBy('createdAt','desc').get();}
   catch(e){snap=await firebase.firestore().collection('offers').get();}
   const items=snap.docs.map(d=>d.data()).filter(o=>o.imageUrl);
   if(!items.length)return;
   section.hidden=false;grid.innerHTML='';if(more)more.innerHTML='';
   items.slice(0,3).forEach(o=>grid.appendChild(makeCard(o)));
   items.slice(3).forEach(o=>more&&more.appendChild(makeCard(o)));
  }catch(e){console.error('Offers could not load:',e);}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();