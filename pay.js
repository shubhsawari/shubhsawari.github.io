import {getApp} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {getFirestore,collection,doc,setDoc,updateDoc,deleteDoc,getDoc,onSnapshot,query,where,serverTimestamp} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
const UPI="966753363@ybl",NAME="KUNDAN KUMAR",PCT=10;
const db=getFirestore(getApp()),box=document.createElement('section');
document.querySelector('main').append(box);
const total=f=>f+Math.round(f*PCT/100);
const TEXT={sent:'Payment bheja gaya, Admin ki jaanch baaki',received:'Payment mil gaya',paidout:'Payment mil gaya, driver ko de diya'};
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text||'';if(cls)e.className=cls;return e}
function btn(text,fn,cls){const b=el('button',text,cls);b.onclick=fn;return b}
const fail=e=>alert('Kaam nahi hua: '+(e.code||e.message));
let stops=[];
onAuthStateChanged(getAuth(getApp()),async u=>{
stops.forEach(s=>s());stops=[];box.textContent='';if(!u)return;
let admin=false;try{await getDoc(doc(db,'admin','check'));admin=true}catch(e){}
const mine=el('div'),drv=el('div'),adm=el('div');box.append(el('h2','Payment'),mine,drv,adm);
let bookings=[],pays={};const typed={};
const watch=(q,fn)=>stops.push(onSnapshot(q,fn,fail));
function customer(){mine.textContent='';
bookings.forEach(b=>{const p=pays[b.id];if(!b.driverUid||(b.status==='cancelled'&&!p))return;
const amt=total(b.fare),c=el('article',`${b.from} se ${b.to}\nKul rakam: ₹${p?p.amount:amt}`);
if(p){c.append(el('p',b.status==='cancelled'?'Booking cancel hui. Refund ke liye Admin se sampark karein.':TEXT[p.status]))}
else{const a=el('a','UPI se pay karein','call');a.href=`upi://pay?pa=${UPI}&pn=${encodeURIComponent(NAME)}&am=${amt}&cu=INR&tn=ShubhSawari`;
const img=el('img');img.src='qr.png';img.alt='Payment QR';img.style.cssText='width:100%;margin-top:.5rem;background:#fff;padding:8px';
const i=el('input');i.inputMode='numeric';i.maxLength=12;i.placeholder='12 ank ka UTR number';i.value=typed[b.id]||'';i.oninput=()=>typed[b.id]=i.value;
c.append(a,el('p',`Ya QR scan karein. Naam ${NAME} hi dikhna chahiye. ₹${amt} bharein.`),img,i,btn('Maine pay kar diya',()=>{const utr=i.value.trim();
if(!/^\d{12}$/.test(utr))return alert('12 ank ka UTR number likhein.');
setDoc(doc(db,'payments',b.id),{uid:u.uid,driverUid:b.driverUid,amount:amt,utr,status:'sent',created:serverTimestamp()}).catch(fail)},'ok'))}
mine.append(c)})}
watch(query(collection(db,'bookings'),where('uid','==',u.uid)),s=>{bookings=s.docs.map(d=>({id:d.id,...d.data()}));customer()});
watch(query(collection(db,'payments'),where('uid','==',u.uid)),s=>{pays={};s.forEach(d=>pays[d.id]=d.data());customer()});
const route=(c,id)=>getDoc(doc(db,'bookings',id)).then(s=>{const b=s.data();if(b)c.prepend(el('p',`${b.name}: ${b.from} se ${b.to}${b.status==='cancelled'?' (CANCEL)':''}`))}).catch(()=>{});
watch(query(collection(db,'payments'),where('driverUid','==',u.uid)),s=>{drv.textContent='';s.forEach(d=>{const c=el('article','Aapki booking: '+TEXT[d.data().status]);route(c,d.id);drv.append(c)})});
if(admin)watch(collection(db,'payments'),s=>{adm.textContent='';adm.append(el('h2','Admin: payments'));
s.forEach(d=>{const p=d.data(),r=doc(db,'payments',d.id),c=el('article',`₹${p.amount}\nUTR: ${p.utr}\n${TEXT[p.status]}\nDriver ko dena: ₹${Math.round(p.amount*100/(100+PCT))}`);route(c,d.id);
if(p.status==='sent')c.append(btn('Payment mil gaya',()=>updateDoc(r,{status:'received'}).catch(fail),'ok'),btn('Galat UTR, hatayein',()=>{if(confirm('Hatayein?'))deleteDoc(r).catch(fail)},'danger'));
if(p.status==='received')c.append(btn('Driver ko de diya',()=>{if(confirm('Driver ko paisa de diya?'))updateDoc(r,{status:'paidout'}).catch(fail)}));
adm.append(c)})});
});
