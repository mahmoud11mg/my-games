(function(){var K=window.GK,page=K.page,idx=K.idx,rnd=K.rnd,mix=K.mix,int=K.int;
function make(id,ico,name,desc,tags,cols,label,opts,rules,init){K.card([id,ico,name,desc,tags]);var P=page(id,cols,[['lv',label,opts]],rules,function(){go()});
var click,first=true,key='play-'+id,keep=id!=='cups',snd=P.snd,win=P.win;
var go=function(){var s=null;if(first&&keep)try{s=JSON.parse(localStorage.getItem(key))}catch(e){}first=false;
if(!s||s.lv!==P.cfg.lv)s={lv:P.cfg.lv,seed:Math.random()*1e9|0,log:[]};
function save(){if(keep)try{localStorage.setItem(key,JSON.stringify(s))}catch(e){}}
function fixed(n,f){if(!keep)return f();var r=Math.random,a=n>>>0;Math.random=function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{Math.random=r}}
P.gb.onclick=null;click=fixed(s.seed,function(){return init(P,P.cfg.lv,function(t){P.msg.textContent=t})});
P.snd=P.win=function(){};s.log.forEach(function(i,k){fixed(s.seed+k+1,function(){click(i)})});P.snd=snd;P.win=win;save();
P.gb.onclick=function(e){var i=idx(P,e);if(i<0)return;fixed(s.seed+s.log.length+1,function(){click(i)});s.log.push(i);save()}};go()}
function lv(a,b,c){return [[a[0],a[1]],[b[0],b[1]],[c[0],c[1]]]}
function txt(P,a){a.forEach(function(v,i){P.c[i].textContent=v})}
function near(a,b,n){return Math.abs((a/n|0)-(b/n|0))+Math.abs(a%n-b%n)===1}

make('maze','🌀','المتاهة','وصّل الفار للجبنة.','ذكاء لغز',9,'الحجم',lv(['7','صغيرة'],['9','وسط'],['11','كبيرة']),'دوس على خانة فاضية جنب الفار لحد ما توصل للجبنة.',function(P,v,say){var n=+v,w=Array(n*n).fill(1),p=0,m=0;
(function dig(c){w[c]=0;mix([[0,2],[0,-2],[2,0],[-2,0]]).forEach(function(d){var r=(c/n|0)+d[0],k=c%n+d[1],t=r*n+k;if(r>=0&&k>=0&&r<n&&k<n&&w[t]){w[(c+t)/2]=0;dig(t)}})})(0);
P.fill(n*n,n);function show(){txt(P,w.map(function(x,i){return i===p?'🐭':i===n*n-1?'🧀':x?'🧱':''}))}show();say('خطوات: 0');
return function(i){if(p===n*n-1||w[i]||!near(i,p,n))return;p=i;m++;show();P.snd(400,.05);if(p===n*n-1){P.win();say('برافو! '+m+' خطوة')}else say('خطوات: '+m)}});

make('match3','🍓','ثلاثيات الفاكهة','بدّل وكوّن تلاتة.','ذكاء تركيز',6,'الهدف',lv(['100','100 نقطة'],['200','200'],['350','350']),'بدّل فاكهتين جنب بعض علشان تعمل ٣ في صف أو عمود. معاك ٢٥ حركة.',function(P,v,say){var F=['🍓','🍋','🍇','🍏','🫐'],g=[],s=-1,pts=0,left=25,i;
function runs(){var o={};for(var i=0;i<36;i++)[1,6].forEach(function(d){if((d===1&&i%6>3)||(d===6&&i>23))return;if(g[i]===g[i+d]&&g[i]===g[i+2*d])o[i]=o[i+d]=o[i+2*d]=1});return Object.keys(o).map(Number).sort(function(a,b){return a-b})}
function clean(){var r,n=0;while((r=runs()).length){n+=r.length;r.forEach(function(c){for(;c>5;c-=6)g[c]=g[c-6];g[c]=rnd(F)})}return n}
for(i=0;i<36;i++)g[i]=rnd(F);clean();P.fill(36);function show(){txt(P,g);if(s>=0)P.c[s].textContent='✨'+g[s]}
function info(){say('نقط '+pts+' من '+v+' | حركات '+left)}show();info();
return function(i){if(!left||pts>=+v)return;if(s<0||!near(s,i,6)){s=i;return show()}var t=g[s];g[s]=g[i];g[i]=t;var n=clean();if(n){pts+=n*5;left--;P.snd(600,.08)}else{g[i]=g[s];g[s]=t}s=-1;show();info();if(pts>=+v){P.win();say('برافو! جمعت '+pts)}else if(!left)say('خسرت، الحركات نفدت')}});

make('blocks','🟦','فجّر الألوان','فضّي اللوحة.','ذكاء الوان',7,'الألوان',lv(['3','٣ ألوان'],['4','٤'],['5','٥']),'دوس على مجموعة من نفس اللون (اتنين أو أكتر). الهدف يفضل ٥ مربعات أو أقل.',function(P,v,say){var C=['🟥','🟦','🟩','🟨','🟪'].slice(0,+v),g=[],i;for(i=0;i<49;i++)g[i]=rnd(C);P.fill(49);
function group(i,o){o[i]=1;[i-7,i+7,i%7?i-1:-1,i%7<6?i+1:-1].forEach(function(j){if(j>=0&&j<49&&!o[j]&&g[j]===g[i])group(j,o)});return o}
function left(){return g.filter(Boolean).length}txt(P,g);say('باقي 49');
return function(i){if(!g[i])return;var o=Object.keys(group(i,{})).map(Number);if(o.length<2)return;o.sort(function(a,b){return a-b}).forEach(function(c){for(;c>6;c-=7)g[c]=g[c-7];g[c]=''});txt(P,g);P.snd(500,.08);var more=g.some(function(x,j){return x&&Object.keys(group(j,{})).length>1});if(left()<=5){P.win();say('برافو! باقي '+left())}else say(more?'باقي '+left():'خسرت، مفيش حركات')}});

make('water','🧪','فرز الألوان','كل لون في أنبوبة.','ذكاء الوان',3,'الألوان',lv(['3','٣'],['4','٤'],['5','٥']),'دوس على أنبوبة وبعدها التانية علشان تنقل اللون اللي فوق.',function(P,v,say){var n=+v,C=['🔴','🔵','🟢','🟡','🟣'].slice(0,n),all=mix(C.concat(C,C,C)),t=[],s=-1,m=0,i;for(i=0;i<n;i++)t.push(all.slice(i*4,i*4+4));t.push([],[]);P.fill(n+2);
function show(){t.forEach(function(a,i){var b=P.c[i];b.style.whiteSpace='pre';b.style.height='auto';b.textContent=[3,2,1,0].map(function(k){return a[k]||'⚪'}).join('\n');b.style.outline=i===s?'3px solid #ffd45a':''})}show();say('نقلات: 0');
return function(i){if(s<0){if(t[i].length)s=i;return show()}var a=t[s],b=t[i],c=a[a.length-1];if(i!==s&&b.length<4&&(!b.length||b[b.length-1]===c)){while(a[a.length-1]===c&&b.length<4)b.push(a.pop());m++;P.snd(450,.1)}s=-1;show();if(t.every(function(x){return !x.length||x.length===4&&x.every(function(y){return y===x[0]})})){P.win();say('برافو! '+m+' نقلة')}else say('نقلات: '+m)}});

make('frogs','🐸','نطّة الضفادع','بدّل أماكن الفريقين.','ذكاء لغز',7,'العدد',lv(['2','٢ لكل فريق'],['3','٣'],['4','٤']),'الضفدع يتحرك لقدّام خطوة أو ينط فوق واحد. لو اتزنقت دوس ↻.',function(P,v,say){var n=+v,a=Array(n).fill('🐸'),b=Array(n).fill('🦀'),g=a.concat('',b),goal=b.concat('',a).join();P.fill(g.length,g.length);txt(P,g);say('الضفادع يمين الفريق التاني');
return function(i){var d=g[i]==='🐸'?1:g[i]==='🦀'?-1:0;if(!d)return;var j=!g[i+d]&&g[i+d]===''?i+d:g[i+2*d]===''?i+2*d:-1;if(j<0)return;g[j]=g[i];g[i]='';txt(P,g);P.snd(350,.08);if(g.join()===goal){P.win();say('برافو! بدّلتهم')}}});

make('queens','👑','لغز الملكات','ولا ملكة تضرب التانية.','ذكاء لغز',6,'الحجم',lv(['5','5×5'],['6','6×6'],['8','8×8']),'حط ملكة في كل صف من غير ما يتقابلوا في صف أو عمود أو ميل.',function(P,v,say){var n=+v,q={},done=false;P.fill(n*n,n);say('حط '+n+' ملكات');
return function(i){if(done)return;if(q[i])delete q[i];else q[i]=1;var k=Object.keys(q).map(Number),bad=k.filter(function(a){return k.some(function(b){var r=Math.abs((a/n|0)-(b/n|0)),c=Math.abs(a%n-b%n);return a!==b&&(!r||!c||r===c)})});for(var j=0;j<n*n;j++)P.c[j].textContent=q[j]?(bad.indexOf(j)<0?'👑':'❗'):'';P.snd(500,.05);if(k.length===n&&!bad.length){done=true;P.win();say('برافو! حليتها')}else say('ملكات '+k.length+' من '+n)}});

make('knight','🐴','جولة الحصان','زور كل الخانات.','ذكاء شطرنج',5,'الحجم',lv(['5','5×5'],['6','6×6'],['7','7×7']),'حرّك الحصان على شكل L من غير ما تزور خانة مرتين.',function(P,v,say){var n=+v,at=-1,c=0,seen={};P.fill(n*n,n);say('اختار خانة البداية');
function ok(a,b){var r=Math.abs((a/n|0)-(b/n|0)),k=Math.abs(a%n-b%n);return r*k===2}
return function(i){if(seen[i]||(at>=0&&!ok(at,i)))return;if(at>=0)P.c[at].textContent='✅';at=i;seen[i]=1;c++;P.c[i].textContent='🐴';P.snd(400,.06);if(c===n*n){P.win();say('برافو! زرت كل الخانات')}else{var j=0,m=false;for(;j<n*n;j++)if(!seen[j]&&ok(i,j))m=true;say(m?'زرت '+c+' من '+n*n:'خسرت، الحصان اتزنق')}}});

make('peg','🔵','سوليتير الكرات','نط وشيل الكرات.','ذكاء لغز',7,'الهدف',lv(['4','يفضل ٤'],['2','يفضل ٢'],['1','يفضل واحدة']),'اختار كرة وبعدها خانة فاضية على بعد خانتين علشان تنط فوق كرة.',function(P,v,say){var g=[],s=-1,i;for(i=0;i<49;i++){var r=i/7|0,c=i%7;g[i]=(r<2||r>4)&&(c<2||c>4)?null:i===24?0:1}P.fill(49);
function can(a,b){var d=b-a;return g[a]===1&&g[b]===0&&(Math.abs(d)===14||Math.abs(d)===2&&(a/7|0)===(b/7|0))&&g[a+d/2]===1}
function count(){return g.filter(function(x){return x===1}).length}
function show(){g.forEach(function(x,i){var b=P.c[i];b.textContent=x?(i===s?'🟡':'🔵'):'';b.style.visibility=x===null?'hidden':''})}show();say('كرات: 32');
return function(i){if(g[i]===1){s=i;return show()}if(s<0||!can(s,i))return;g[(s+i)/2]=0;g[s]=0;g[i]=1;s=-1;show();P.snd(550,.07);var more=g.some(function(x,a){return [-14,14,-2,2].some(function(d){return can(a,a+d)})});if(count()<=+v){P.win();say('برافو! باقي '+count())}else say(more?'كرات: '+count():'خسرت، مفيش نطّات')}});

make('sum','🎯','صيد المجموع','اجمع للرقم المطلوب.','ذكاء سرعه حساب',4,'المستوى',lv(['9','سهل'],['15','وسط'],['30','صعب']),'اختار أرقام مجموعها يساوي الهدف. ٥ جولات.',function(P,v,say){var g,t,sel,round=0;P.fill(16);
function next(){sel={};g=[];for(var i=0;i<16;i++)g[i]=int(1,+v);t=mix(g).slice(0,3).reduce(function(a,b){return a+b});show()}
function show(){var s=0;g.forEach(function(x,i){P.c[i].textContent=x;P.c[i].style.background=sel[i]?'#7c3aed':'';if(sel[i])s+=x});say('الهدف '+t+' | معاك '+s);return s}next();
return function(i){if(round>=5)return;sel[i]=!sel[i];P.snd(500,.05);var s=show();if(s===t){P.win();if(++round<5)next();else say('برافو! خمس جولات')}}});

make('cups','🥤','فين الكورة','ركّز في الكوباية.','سرعه تركيز اطفال',3,'السرعة',lv(['600','هادي'],['400','سريع'],['250','صاروخ']),'بص على الكورة وتابع الكوباية بعد الخلط.',function(P,v,say){var at=int(0,2),ready=false,n=0,run=P.seq=(P.seq||0)+1;P.fill(3);
function show(open){txt(P,[0,1,2].map(function(i){return open&&i===at?'⚽':'🥤'}))}show(true);say('ركّز...');
setTimeout(function step(){if(run!==P.seq)return;if(n++>7){ready=true;return say('فين الكورة؟')}show(false);var a=int(0,2),b=(a+int(1,2))%3;if(at===a)at=b;else if(at===b)at=a;[a,b].forEach(function(i){P.c[i].animate&&P.c[i].animate([{transform:'translateY(-18px)'},{transform:'none'}],+v)});P.snd(300,.05);setTimeout(step,+v)},1200);
return function(i){if(!ready)return;ready=false;show(true);if(i===at){P.win();say('برافو! لقيتها')}else say('خسرت، مكانها اتكشف')}});
})();
