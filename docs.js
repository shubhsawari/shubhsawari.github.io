import {getApp} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {getFirestore,collection,doc,setDoc,updateDoc,getDoc,onSnapshot} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
const db=getFirestore(getApp()),box=document.createElement('section'),adm=document.createElement('section');
document.getElementById('drv').append(box);
document.getElementById('adm').append(adm);
const FIELDS=[['vno','Gaadi number','text'],['dl','Driving licence number','text'],['dob','Janm tareekh','date'],['dlx','Licence kab tak','date'],['rcx','RC / fitness kab tak','date'],['inx','Insurance kab tak (commercial)','date'],['px','Permit kab tak','date']];
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text||'';if(cls)e.className=cls;return e}
function btn(text,fn,cls){const b=el('button',text,cls);b.onclick=fn;return b}
const fail=e=>alert('Kaam nahi hua: '+(e.code||e.message));
const fmt=d=>d.split('-').reverse().join('-');
const today=()=>new Date().toLocaleDateString('en-CA');
const expired=k=>FIELDS.slice(3).filter(f=>k[f[0]]<today()).map(f=>f[1]);
let stops=[];
onAuthStateChanged(getAuth(getApp()),async u=>{
stops.forEach(s=>s());stops=[];box.textContent='';adm.textContent='';if(!u)return;
const inputs={},state=el('p');box.append(el('h2','Mere kagaz'),state);
FIELDS.forEach(([key,label,type])=>{const l=el('label',label),i=el('input');i.type=type;l.style.cssText='display:block;margin-top:.5rem';l.append(i);inputs[key]=i;box.append(l)});
box.append(btn('Kagaz jaanch ke liye bhejein',()=>{const k={checked:false};
for(const [key] of FIELDS){k[key]=inputs[key].value.trim();if(!k[key])return alert('Sabhi jaankari bharein.')}
setDoc(doc(db,'kyc',u.uid),k).then(()=>alert('Kagaz bhej diye.')).catch(fail)},'ok'));
stops.push(onSnapshot(doc(db,'kyc',u.uid),s=>{const k=s.data();if(!k){state.textContent='Kagaz abhi nahi bheje.';return}
FIELDS.forEach(([key])=>inputs[key].value=k[key]||'');
const x=expired(k);state.textContent=x.length?'Tareekh nikal chuki: '+x.join(', '):k.checked?'Kagaz jaanche ja chuke hain.':'Admin ki jaanch baaki hai.'},fail));
try{await getDoc(doc(db,'admin','check'))}catch(e){return}
stops.push(onSnapshot(collection(db,'kyc'),s=>{adm.textContent='';adm.append(el('h2','Drivers ke kagaz'));
s.forEach(d=>{const k=d.data(),x=expired(k),name=el('strong','Driver'),c=el('article');
getDoc(doc(db,'drivers',d.id)).then(v=>{if(v.exists())name.textContent=v.data().name+' ('+v.data().phone+')'}).catch(()=>{});
c.append(name,el('p',FIELDS.map(([key,label])=>label+': '+(/x$|^dob$/.test(key)?fmt(k[key]||''):k[key])).join('\n')),el('p',x.length?'CHETAVNI, tareekh nikal chuki: '+x.join(', '):k.checked?'Jaanch ho chuki':'Jaanch baaki'));
const a=el('a','Parivahan website par jaanchein','call');a.href='https://parivahan.gov.in';a.target='_blank';a.rel='noopener';
c.append(a,btn(k.checked?'Jaanch hataayein':'Kagaz sahi hain',()=>updateDoc(doc(db,'kyc',d.id),{checked:!k.checked}).catch(fail),k.checked?'alt':'ok'));
adm.append(c)})},fail));
});
