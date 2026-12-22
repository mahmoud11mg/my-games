import {getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,setDoc,getDoc,deleteDoc,addDoc,collection,onSnapshot,query,orderBy} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const app=getApp(),auth=getAuth(app),db=getFirestore(app),A=window.AL;
const el=(t,x)=>{const e=document.createElement(t);if(x)e.textContent=x;return e};
let user=null,me=null,stop=null;
onAuthStateChanged(auth,u=>{user=u;me=null;if(stop){stop();stop=null}if(!u)return;
  stop=onSnapshot(doc(db,'players3',u.uid),s=>{if(!s.exists())return;me=s.data();
    setDoc(doc(db,'emails',u.email.toLowerCase()),{uid:u.uid,name:me.name,avatar:me.avatar||'🙂'}).catch(e=>console.warn(e))})});
const URL_=location.origin+location.pathname;
async function share(text){try{if(navigator.share)await navigator.share({title:'ألعابي',text,url:URL_});else{await navigator.clipboard.writeText(text+' '+URL_);alert('الرابط اتنسخ')}}catch(e){}}
const room=()=>{try{const r=JSON.parse(sessionStorage.getItem('my-room'));return r&&r.code}catch(e){return null}};
function button(box,t,fn){const b=el('button',t);b.type='button';b.onclick=fn;box.append(b);return b}

function chat(fid,f){const m=A.modal(' '+f.name,true),b=m.box,list=el('div'),i=el('input');b.firstChild.prepend(A.av(f.avatar));
  list.style.cssText='height:45vh;overflow:auto;text-align:right';i.placeholder='اكتب رسالة';i.maxLength=500;i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')send()};b.append(list,i);
  const msgs=collection(db,'chats',[user.uid,fid].sort().join('_'),'messages');
  const post=text=>addDoc(msgs,{from:user.uid,text,at:Date.now()}).catch(e=>alert(e.code));
  const send=()=>{const t=i.value.trim();if(t){post(t);i.value=''}};
  button(b,'ابعت',send);
  button(b,'🎮 ادعيه',()=>{const c=room();post(c?'تعالى العب معايا، كود الغرفة: '+c:'تعالى العب معايا على ألعابي '+URL_)});
  button(b,'🗑 شيله من أصحابي',async()=>{if(!confirm('تشيل '+f.name+'؟'))return;await deleteDoc(doc(db,'players3',user.uid,'friends',fid));await deleteDoc(doc(db,'players3',fid,'friends',user.uid));m.bg.remove()});
  const off=onSnapshot(query(msgs,orderBy('at')),s=>{if(!list.isConnected&&!m.bg.isConnected)return off();list.textContent='';s.forEach(d=>{const x=d.data(),p=el('p',x.text);p.title=new Date(x.at).toLocaleString('ar-EG');p.style.cssText='padding:8px 12px;border-radius:12px;background:'+(x.from===user.uid?'#7c3aed':'#ffffff1a');list.append(p)});list.scrollTop=list.scrollHeight})}

function open(){if(!user||!me)return window.CLOUD&&window.CLOUD.account();
  const m=A.modal('👥 أصحابي',true),b=m.box,i=el('input'),msg=el('p'),list=el('div');
  i.type='email';i.placeholder='إيميل صاحبك';i.onkeydown=e=>e.stopPropagation();b.append(i);
  button(b,'🔍 ضيف صديق',async()=>{const mail=i.value.trim().toLowerCase();if(!mail||mail===user.email.toLowerCase())return msg.textContent='اكتب إيميل صاحبك';
    try{const s=await getDoc(doc(db,'emails',mail));if(!s.exists())return msg.textContent='مفيش حساب بالإيميل ده. ابعتله دعوة';const f=s.data();
      if((await getDoc(doc(db,'players3',user.uid,'friends',f.uid))).exists())return msg.textContent='ده من أصحابك خلاص';
      await setDoc(doc(db,'players3',f.uid,'requests',user.uid),{name:me.name,avatar:me.avatar||'🙂'});msg.textContent='📩 اتبعت طلب صداقة لـ '+f.name;i.value=''}catch(e){msg.textContent=e.code}});
  button(b,'📨 ادعي صاحب للتطبيق',()=>share('تعالى العب معايا على ألعابي'));
  const reqs=el('div');b.append(msg,reqs,list);
  const offR=onSnapshot(collection(db,'players3',user.uid,'requests'),s=>{if(!m.bg.isConnected)return offR();reqs.textContent='';s.forEach(d=>{const f=d.data(),row=el('div'),ref=doc(db,'players3',user.uid,'requests',d.id);row.append(el('p',' '+f.name+' عايز يبقى صاحبك'));
    row.firstChild.prepend(A.av(f.avatar));
    button(row,'✅ قبول',async()=>{try{await setDoc(doc(db,'players3',user.uid,'friends',d.id),{name:f.name,avatar:f.avatar});await setDoc(doc(db,'players3',d.id,'friends',user.uid),{name:me.name,avatar:me.avatar||'🙂'});await deleteDoc(ref)}catch(e){msg.textContent=e.code}});
    button(row,'❌ رفض',()=>deleteDoc(ref).catch(e=>msg.textContent=e.code));reqs.append(row)})},e=>msg.textContent=e.code);
  const off=onSnapshot(collection(db,'players3',user.uid,'friends'),s=>{if(!m.bg.isConnected)return off();list.textContent='';s.forEach(d=>{const f=d.data(),x=button(list,' '+f.name+' 💬',()=>chat(d.id,f));x.prepend(A.av(f.avatar));x.style.width='100%'});if(s.empty)list.append(el('p','لسه مفيش أصحاب'))},e=>msg.textContent=e.code)}

const links=document.querySelector('#nav .links');const mine=button(links,'أصحابي',open);let offN=null;
onAuthStateChanged(auth,u=>{if(offN){offN();offN=null}mine.textContent='أصحابي';if(u)offN=onSnapshot(collection(db,'players3',u.uid,'requests'),s=>{mine.textContent='أصحابي'+(s.size?' 🔴'+s.size:'')},e=>console.warn(e))});button(links,'مشاركة التطبيق',()=>share('جرّب ألعابي'));
