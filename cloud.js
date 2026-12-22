import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendPasswordResetEmail,signOut} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {initializeFirestore,persistentLocalCache,doc,setDoc,onSnapshot,collection,query,orderBy,limit,getDocs,increment} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app=initializeApp({apiKey:"AIzaSyAXkoZisDw0zZyfp28ia8bhym4chErCPEY",authDomain:"my-games-f7395.firebaseapp.com",projectId:"my-games-f7395",storageBucket:"my-games-f7395.firebasestorage.app",messagingSenderId:"211874200731",appId:"1:211874200731:web:a27a1c07b5c7e582695a3e"});
const auth=getAuth(app),db=initializeFirestore(app,{localCache:persistentLocalCache()});
auth.languageCode='ar';
const A=window.AL,el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
let user=null,me=null,gate=null,stop=null,newName='';
const get=()=>{try{return JSON.parse(localStorage.getItem('profiles'))||{}}catch(e){return {}}};
const ref=()=>doc(db,'players',user.uid);
const fail=e=>({'auth/invalid-credential':'الإيميل أو الباسورد غلط','auth/email-already-in-use':'الإيميل ده متسجل قبل كده. ادخل بيه','auth/weak-password':'الباسورد لازم ٦ حروف على الأقل','auth/invalid-email':'اكتب إيميل صحيح','auth/network-request-failed':'مفيش إنترنت','permission-denied':'راجع Rules في Firestore'}[e.code]||'حصلت مشكلة: '+e.code);
function setName(v){const h=document.getElementById('hname');h.value=v;h.dispatchEvent(new Event('input'));h.dispatchEvent(new Event('change'))}
function field(box,type,ph){const i=el('input');i.type=type;i.placeholder=ph;i.onkeydown=e=>e.stopPropagation();box.append(i);return i}

function login(){
  if(gate)return;const m=gate=A.modal('حسابك',false),b=m.box;
  const name=field(b,'text','اسم اللاعب');name.maxLength=12;
  const mail=field(b,'email','الإيميل'),pass=field(b,'password','الباسورد');
  const go=el('button'),swap=el('button'),reset=el('button','نسيت الباسورد'),msg=el('p');b.append(go,swap,reset,msg);
  let isNew=true;const mode=()=>{name.hidden=!isNew;go.textContent=isNew?'اعمل حساب':'ادخل';swap.textContent=isNew?'عندي حساب':'حساب جديد';reset.hidden=isNew};mode();
  swap.onclick=()=>{isNew=!isNew;msg.textContent='';mode()};
  go.onclick=async()=>{if(isNew&&!name.value.trim())return msg.textContent='اكتب اسم اللاعب';newName=isNew?name.value.trim():'';msg.textContent='لحظة...';
    try{await (isNew?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,mail.value.trim(),pass.value)}catch(e){msg.textContent=fail(e)}};
  reset.onclick=async()=>{try{await sendPasswordResetEmail(auth,mail.value.trim());msg.textContent='لو الإيميل متسجل هيوصلك رابط'}catch(e){msg.textContent=fail(e)}};
}

onAuthStateChanged(auth,u=>{
  user=u;if(stop){stop();stop=null}me=null;
  if(!u)return login();
  if(gate){gate.bg.remove();gate=null}
  stop=onSnapshot(ref(),{includeMetadataChanges:true},s=>{
    if(!s.exists()){if(s.metadata.fromCache)return;const n=newName||'لاعب',old=get()[n]||{};
      setDoc(ref(),{name:n,points:old.points||0,wins:old.wins||0,updatedAt:Date.now()}).catch(e=>alert(fail(e)));return}
    me=s.data();const all=get();all[me.name]={points:me.points,wins:me.wins};localStorage.setItem('profiles',JSON.stringify(all));setName(me.name);A.paint();
  },e=>alert(fail(e)));
});

addEventListener('game-win',()=>{if(user&&me)setDoc(ref(),{name:me.name,points:increment(50),wins:increment(1),updatedAt:Date.now()},{merge:true}).catch(e=>console.warn(e))});

window.CLOUD={
  async board(){const m=A.modal('🏆 المتصدرين',true),p=el('p','بنحمّل...');m.box.append(p);
    try{const s=await getDocs(query(collection(db,'players'),orderBy('points','desc'),limit(50))),t=el('table');let n=0;
      s.forEach(d=>{const x=d.data(),tr=t.insertRow();[['🥇','🥈','🥉'][n]||n+1,x.name+(user&&d.id===user.uid?' (إنت)':''),x.points+' نقطة',x.wins+' فوز'].forEach(v=>tr.insertCell().textContent=v);n++});
      p.textContent=n?'':'لسه مفيش لاعبين';m.box.append(t)}catch(e){p.textContent=fail(e)}},
  account(){if(!user)return login();const m=A.modal('حسابك',true),b=m.box;b.append(el('p',user.email));
    const name=field(b,'text','اسم اللاعب');name.maxLength=12;name.value=me?me.name:'';
    const save=el('button','احفظ الاسم'),out=el('button','تسجيل الخروج');b.append(save,out);
    save.onclick=()=>{const v=name.value.trim();if(!v||!me)return;setDoc(ref(),{name:v,updatedAt:Date.now()},{merge:true}).catch(e=>alert(fail(e)));m.bg.remove()};
    out.onclick=()=>{m.bg.remove();signOut(auth)}}
};
