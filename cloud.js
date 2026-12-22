import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendPasswordResetEmail,signOut,deleteUser,reauthenticateWithCredential,EmailAuthProvider,GoogleAuthProvider,signInWithPopup,reauthenticateWithPopup} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {initializeFirestore,persistentLocalCache,doc,setDoc,getDoc,deleteDoc,onSnapshot,collection,query,orderBy,limit,getDocs,increment} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app=initializeApp({apiKey:"AIzaSyAXkoZisDw0zZyfp28ia8bhym4chErCPEY",authDomain:"my-games-f7395.firebaseapp.com",projectId:"my-games-f7395",storageBucket:"my-games-f7395.firebasestorage.app",messagingSenderId:"211874200731",appId:"1:211874200731:web:a27a1c07b5c7e582695a3e"});
const auth=getAuth(app),db=initializeFirestore(app,{localCache:persistentLocalCache()});
auth.languageCode='ar';
const A=window.AL,el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
let user=null,me=null,gate=null,stop=null,newName='';
const get=()=>{try{return JSON.parse(localStorage.getItem('profiles'))||{}}catch(e){return {}}};
const ref=()=>doc(db,'players3',user.uid);
const hasPass=()=>user.providerData.some(p=>p.providerId==='password');
const fail=e=>({'auth/popup-blocked':'المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة','auth/popup-closed-by-user':'قفلت نافذة جوجل','auth/unauthorized-domain':'ضيف الموقع في Authorized domains','auth/operation-not-allowed':'فعّل Google في Firebase','auth/invalid-credential':'الإيميل أو الباسورد غلط','auth/email-already-in-use':'الإيميل ده متسجل قبل كده. ادخل بيه','auth/weak-password':'الباسورد لازم ٦ حروف على الأقل','auth/invalid-email':'اكتب إيميل صحيح','auth/network-request-failed':'مفيش إنترنت','permission-denied':'راجع Rules في Firestore'}[e.code]||'حصلت مشكلة: '+e.code);
function setName(v){const h=document.getElementById('hname');h.value=v;h.dispatchEvent(new Event('input'));h.dispatchEvent(new Event('change'))}
const AV=['🦁','🐯','🦊','🐼','🐸','🦅','🐺','🦄','🐙','🤖','👑','⚽'];
const okName=v=>{v=v.trim().replace(/\s+/g,' ');const k=v.split(' ').length;return k>=3&&k<=4&&v.length<=40?v:''};
const NAMEMSG='اكتب الاسم ثلاثي أو رباعي (لحد ٤٠ حرف)';
const arch=()=>doc(db,'archive',user.email.toLowerCase());
function picker(box,cur){const w=el('div');let v=cur||AV[0];AV.forEach(a=>{const b=el('button',a);b.type='button';const mark=()=>[...w.children].forEach(x=>x.style.outline=x.textContent===v?'3px solid #ffd45a':'');b.onclick=()=>{v=a;mark()};w.append(b);mark()});box.append(el('p','اختار صورتك'),w);return ()=>v}
let newAv='';
function field(box,type,ph){const i=el('input');i.type=type;i.placeholder=ph;i.onkeydown=e=>e.stopPropagation();box.append(i);return i}

function login(){
  if(gate)return;const m=gate=A.modal('حسابك',false),b=m.box;
  const name=field(b,'text','اسم اللاعب');name.maxLength=40;name.placeholder='الاسم ثلاثي أو رباعي';
  const mail=field(b,'email','الإيميل'),pass=field(b,'password','الباسورد');
  const av=el('div'),pick=picker(av);b.append(av);
  const go=el('button'),swap=el('button'),reset=el('button','نسيت الباسورد'),msg=el('p');b.append(go,swap,reset,msg);
  const gg=el('button','الدخول بجوجل');gg.type='button';msg.before(gg);
  gg.onclick=async()=>{newName='';newAv='';try{await signInWithPopup(auth,new GoogleAuthProvider())}catch(e){msg.textContent=fail(e)}};
  let isNew=true;const mode=()=>{name.hidden=av.hidden=!isNew;go.textContent=isNew?'اعمل حساب':'ادخل';swap.textContent=isNew?'عندي حساب':'حساب جديد';reset.hidden=isNew};mode();
  swap.onclick=()=>{isNew=!isNew;msg.textContent='';mode()};
  go.onclick=async()=>{if(isNew&&!okName(name.value))return msg.textContent=NAMEMSG;newName=isNew?okName(name.value):'';newAv=isNew?pick():'';msg.textContent='لحظة...';
    try{await (isNew?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,mail.value.trim(),pass.value)}catch(e){msg.textContent=fail(e)}};
  reset.onclick=async()=>{try{await sendPasswordResetEmail(auth,mail.value.trim());msg.textContent='لو الإيميل متسجل هيوصلك رابط'}catch(e){msg.textContent=fail(e)}};
}

onAuthStateChanged(auth,u=>{
  user=u;if(stop){stop();stop=null}me=null;
  if(!u)return login();
  if(gate){gate.bg.remove();gate=null}
  let creating=false,asked=false;
  stop=onSnapshot(ref(),{includeMetadataChanges:true},async s=>{
    if(!s.exists()){if(s.metadata.fromCache||creating)return;creating=true;
      try{const old=(await getDoc(arch())).data()||{};
        await setDoc(ref(),{name:old.name||newName||'لاعب',avatar:newAv||old.avatar||AV[0],points:old.points||0,wins:old.wins||0,updatedAt:Date.now()})}catch(e){alert(fail(e))}return}
    me=s.data();localStorage.setItem('profiles',JSON.stringify({[me.name]:{points:me.points,wins:me.wins}}));localStorage.setItem('avatar',me.avatar||AV[0]);setName(me.name);A.paint();
    if(!asked&&!okName(me.name)){asked=true;window.CLOUD.account()}
  },e=>alert(fail(e)));
});

addEventListener('game-win',()=>{if(user&&me)setDoc(ref(),{name:me.name,points:increment(50),wins:increment(1),updatedAt:Date.now()},{merge:true}).catch(e=>console.warn(e))});

window.CLOUD={
  async board(){const m=A.modal('🏆 المتصدرين',true),p=el('p','بنحمّل...');m.box.append(p);
    try{const s=await getDocs(query(collection(db,'players3'),orderBy('points','desc'),limit(50))),t=el('table');let n=0;
      s.forEach(d=>{const x=d.data(),tr=t.insertRow();[['🥇','🥈','🥉'][n]||n+1,x.name+(user&&d.id===user.uid?' (إنت)':''),x.points+' نقطة',x.wins+' فوز'].forEach(v=>tr.insertCell().textContent=v);tr.cells[1].prepend(A.av(x.avatar));n++});
      p.textContent=n?'':'لسه مفيش لاعبين';m.box.append(t)}catch(e){p.textContent=fail(e)}},
  account(){if(!user)return login();const m=A.modal('⚙ إعداداتي',true),b=m.box;m.bg.classList.add('page');
    const msg=el('p'),btn=(t,f)=>{const x=el('button',t);x.type='button';x.onclick=f;b.append(x);return x};
    if(me){const head=el('div');head.append(A.av(me.avatar),el('h3',me.name));b.append(head,el('p',user.email),el('p','المستوى '+(1+Math.floor(me.points/500))+' | '+me.points+' نقطة | '+me.wins+' فوز'));
      const put=v=>setDoc(ref(),{avatar:v,updatedAt:Date.now()},{merge:true}).then(()=>{head.firstChild.replaceWith(A.av(v));msg.textContent='✅ الصورة اتغيرت'}).catch(e=>msg.textContent=fail(e));
      if(!okName(me.name)){const n=field(b,'text','الاسم ثلاثي أو رباعي (مرة واحدة بس)');btn('سجّل الاسم',()=>{const v=okName(n.value);if(!v)return msg.textContent=NAMEMSG;setDoc(ref(),{name:v,updatedAt:Date.now()},{merge:true}).then(()=>m.bg.remove()).catch(e=>msg.textContent=fail(e))})}
      const file=el('input');file.type='file';file.accept='image/*';file.hidden=true;b.append(file);btn('📷 صورة من الموبايل',()=>file.click());
      file.onchange=async()=>{try{const im=await createImageBitmap(file.files[0]),s=Math.min(im.width,im.height),cv=document.createElement('canvas');cv.width=cv.height=96;cv.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);put(cv.toDataURL('image/jpeg',.7))}catch(e){msg.textContent='الصورة دي مش نافعة'}};
      const w=el('div');AV.forEach(v=>{const x=el('button',v);x.type='button';x.onclick=()=>put(v);w.append(x)});b.append(el('p','أو اختار رمز'),w)}
    else b.append(el('p','بيانات حسابك لسه ما وصلتش. اتأكد من الإنترنت ومن Rules في Firestore.'));
    const muted=()=>localStorage.getItem('mute')==='1',label=()=>muted()?'🔇 الصوت مقفول':'🔊 الصوت شغّال';
    const snd=btn(label(),()=>{localStorage.setItem('mute',muted()?'0':'1');snd.textContent=label()});
    btn('🧹 ابدأ الألعاب المحفوظة من الأول',()=>{if(!confirm('تمسح الأدوار المحفوظة؟ نقطك مش هتتأثر'))return;Object.keys(localStorage).filter(k=>/^(play-|save-|last-page)/.test(k)&&!/cfg|best/.test(k)).forEach(k=>localStorage.removeItem(k));location.hash='';location.reload()});
    if(hasPass())btn('🔑 غيّر الباسورد',async()=>{try{await sendPasswordResetEmail(auth,user.email);msg.textContent='بعتنالك رابط على الإيميل'}catch(e){msg.textContent=fail(e)}});
    btn('تسجيل الخروج',()=>{m.bg.remove();signOut(auth)});
    let pass=null;const del=btn('حذف الحساب',async()=>{if(!me)return;const byPass=hasPass();if(!pass){pass=byPass?field(b,'password','اكتب الباسورد للتأكيد'):true;del.textContent='أكّد الحذف';msg.textContent='حسابك هيتمسح ومش هتظهر في المتصدرين. اسمك ومستواك هيتحفظوا على إيميلك لو سجلت تاني.';return}
      try{await (byPass?reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,pass.value)):reauthenticateWithPopup(user,new GoogleAuthProvider()));
        await setDoc(arch(),{name:me.name,avatar:me.avatar||AV[0],points:me.points,wins:me.wins});
        if(stop){stop();stop=null}await deleteDoc(doc(db,'emails',user.email.toLowerCase()));await deleteDoc(ref());await deleteUser(user);localStorage.removeItem('profiles');localStorage.removeItem('avatar');m.bg.remove()}catch(e){msg.textContent=fail(e)}});
    b.append(msg)}
};
