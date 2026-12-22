(function(){
function $(i){return document.getElementById(i)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function myName(){var n='';try{n=localStorage.getItem('player-name')||''}catch(e){}return n.trim()}
function profile(all){var n=myName();if(!Object.prototype.hasOwnProperty.call(all,n))all[n]={points:0,wins:0};return all[n]}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();

var nav=$('nav'),brand=nav.querySelector('.brand'),img=brand.querySelector('img');
brand.textContent='';var bt=el('span');bt.append(el('b',0,'ألعابي'),el('small',0,'منصة ألعابك المفضلة'));brand.append(img||el('i',0,'🎮'),bt);
var find=$('find');find.placeholder='ابحث عن لعبتك المفضلة.. ('+document.querySelectorAll('#home .card').length+' لعبة)';
var links=el('div','links');
function link(t,fn){var b=el('button',0,t);b.type='button';b.onclick=fn;links.appendChild(b);return b}
function filter(v){var b=document.querySelector('#gf [data-v="'+v+'"]');if(b){b.click();$('gf').scrollIntoView({behavior:'smooth'})}}
link('الرئيسية',function(){filter('all');scrollTo(0,0)}).className='on';
link('ألعاب أونلاين',function(){filter('multi')});
link('المتصدرين',function(){window.CLOUD?CLOUD.board():board()});link('عن الموقع',about);
var chip=el('button','chip-user');chip.type='button';chip.onclick=function(){window.CLOUD?CLOUD.account():askName(true)};
nav.append(links);if($('inst'))nav.append($('inst'));nav.append(chip);nav.querySelector('.user').hidden=true;
function paint(){var p=profile(get('profiles',{})),n=myName()||'لاعب';chip.textContent='';var t=el('span');t.append(el('b',0,n),el('small',0,'مستوى '+(1+Math.floor(p.points/500))+' • '+p.points+' نقطة'));chip.append(el('i',0,n.charAt(0)),t)}

function modal(title,closable){var bg=el('div','modal'),box=el('div','box');box.append(el('h2',0,title));bg.append(box);document.body.append(bg);
if(closable){var x=el('button','x','✕');x.onclick=function(){bg.remove()};box.append(x);bg.onclick=function(e){if(e.target===bg)bg.remove()}}return {bg:bg,box:box}}
function askName(change){var m=modal(change?'غيّر اسمك':'اكتب اسمك علشان تبدأ',change),i=el('input'),b=el('button','go','ابدأ اللعب');i.maxLength=12;i.value=myName();i.placeholder='اسمك';m.box.append(i,b);
b.onclick=function(){var v=i.value.trim();if(!v)return i.focus();var h=$('hname');h.value=v;h.dispatchEvent(new Event('input'));h.dispatchEvent(new Event('change'));m.bg.remove();paint()};
i.onkeydown=function(e){e.stopPropagation();if(e.key==='Enter')b.click()};i.focus()}
function table(box,title,rows){box.append(el('h3',0,title));if(!rows.length)return box.append(el('p',0,'لسه مفيش نتايج. العب واكسب علشان تظهر هنا.'));
var t=el('table');rows.forEach(function(r,n){var tr=t.insertRow();[['🥇','🥈','🥉'][n]||n+1].concat(r).forEach(function(v){tr.insertCell().textContent=v})});box.append(t)}
function board(){var m=modal('🏆 المتصدرين',true),all=get('profiles',{}),friends={};
table(m.box,'لاعبين الجهاز ده',Object.keys(all).filter(Boolean).sort(function(a,b){return all[b].points-all[a].points}).map(function(n){return [n,all[n].points+' نقطة',all[n].wins+' فوز']}));
Object.keys(localStorage).filter(function(k){return k.indexOf('tally-')===0}).forEach(function(k){var T=get(k,{});Object.keys(T).forEach(function(id){var f=friends[id]||(friends[id]={n:T[id].n,w:0});f.w+=T[id].w})});
table(m.box,'الغرف المفتوحة مع صحابك',Object.keys(friends).map(function(i){return friends[i]}).sort(function(a,b){return b.w-a.w}).map(function(f){return [f.n,f.w+' فوز']}))}
function about(){var m=modal('عن الموقع',true);m.box.append(el('p',0,'ألعابي: منصة ألعاب عربية، فيها '+document.querySelectorAll('#home .card').length+' لعبة.'),el('p',0,'الإصدار 22'),el('p',0,'نقطك محفوظة على حسابك.'))}

// النقط: ٥٠ لكل فوز
var WIN=/برافو|كسبت|فكيت|صح! |ممتاز|وصلت للهدف|خلصت في/,last={};
setInterval(function(){var id=location.hash.slice(1),b=id==='four'?$('f_msg'):document.querySelector('main.mg:not([hidden]) .bar4 b');if(!b||!myName())return;
var w=WIN.test(b.textContent);if(id in last&&w&&!last[id]){var all=get('profiles',{}),p=profile(all);p.points+=50;p.wins++;put('profiles',all);paint();dispatchEvent(new Event('game-win'))}last[id]=w},400);

// الغرفة في نافذة منبثقة
var box=$('mpbox'),x=el('button','x','✕');x.type='button';x.onclick=function(){box.hidden=true};box.prepend(x);
$('mpo').textContent='🚪 الغرفة';
setInterval(function(){var d=$('mpdel');$('mpo').classList.toggle('in',!!d&&!d.hidden)},500);
window.AL={modal:modal,paint:paint};paint();setTimeout(function(){if(!window.CLOUD&&!myName())askName(false)},5000);
})();
