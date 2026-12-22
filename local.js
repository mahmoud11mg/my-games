// لعب على الهوت اسبوت من غير نت: الموبايلات بتتوصل ببعض مباشرة (WebRTC) والاقتران بـ QR
(function(){
var A=window.AL,$=function(i){return document.getElementById(i)},real=null,lan=false,host=false,code='',peers=[],clients=[];
function el(t,x){var e=document.createElement(t);if(x)e.textContent=x;return e}
// بديل لخادم الغرف
function deliver(t,m){clients.forEach(function(c){if(c.topics[t]&&c.h.message)setTimeout(function(){c.h.message(t,m)},0)})}
function wire(data,skip){peers.forEach(function(p){if(p!==skip&&p.dc.readyState==='open')p.dc.send(data)})}
var fake={connect:function(){var c={connected:true,topics:{},h:{},
on:function(e,f){c.h[e]=f;if(e==='connect')setTimeout(f,0);return c},
subscribe:function(t,o,cb){c.topics[t]=1;var m=/v1\/(\d{6})$/.exec(t);if(m&&host){code=m[1];wire(JSON.stringify({code:code}))}cb=typeof o==='function'?o:cb;if(cb)setTimeout(cb,0)},
publish:function(t,m){m=String(m);deliver(t,m);wire(JSON.stringify({t:t,m:m}))},
end:function(){c.connected=false;clients.splice(clients.indexOf(c),1)}};clients.push(c);return c}};
function start(){if(!lan){real=window.mqtt;window.mqtt=fake;lan=true}}
function inRoom(){var d=$('mpdel');return !!d&&!d.hidden}

function peer(status){var p={pc:new RTCPeerConnection({iceServers:[]})};
function ready(dc){p.dc=dc;dc.onopen=function(){peers.push(p);status('✅ اتوصلتوا');start();
  if(host){if(inRoom())dc.send(JSON.stringify({code:code}));else $('mph').click()}};
  dc.onmessage=function(e){var j=JSON.parse(e.data);
   if(j.code){if(!host){$('mpc').value=j.code;$('mpjp').value='';$('mpbox').hidden=false;$('mpj').click()}return}
   deliver(j.t,j.m);if(host)wire(e.data,p)};
  dc.onclose=function(){peers=peers.filter(function(x){return x!==p})}}
if(host)ready(p.pc.createDataChannel('g'));else p.pc.ondatachannel=function(e){ready(e.channel)};
return p}
function gathered(pc){return new Promise(function(ok){if(pc.iceGatheringState==='complete')return ok();pc.addEventListener('icegatheringstatechange',function(){if(pc.iceGatheringState==='complete')ok()});setTimeout(ok,3000)})}
async function pack(d){var b=await new Response(new Blob([JSON.stringify(d)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();return btoa(String.fromCharCode.apply(null,new Uint8Array(b)))}
async function unpack(s){var u=Uint8Array.from(atob(s.trim()),function(c){return c.charCodeAt(0)});return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text())}
// إذن الكاميرا كمان بيخلي المتصفح يدّي عنوان الشبكة المحلية
function camera(){return navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}

function show(box,text,label){box.textContent='';box.append(el('p',label));
try{var q=qrcode(0,'L');q.addData(text);q.make();var im=el('img');im.src=q.createDataURL(5,12);im.style.cssText='width:100%;image-rendering:pixelated';box.append(im)}catch(e){box.append(el('p','انسخ الكود وابعته'))}
var b=el('button','📋 انسخ الكود');b.onclick=function(){navigator.clipboard.writeText(text)};box.append(b)}
async function scan(box,label,done){var wrap=el('div'),v=el('video'),i=el('input'),b=el('button','تمام'),stream=null,over=false;
v.playsInline=true;v.muted=true;v.style.width='100%';i.placeholder='أو الصق الكود هنا';i.onkeydown=function(e){e.stopPropagation()};wrap.append(el('p',label),v,i,b);box.append(wrap);
function end(t){if(over)return;over=true;if(stream)stream.getTracks().forEach(function(x){x.stop()});wrap.remove();done(t)}
b.onclick=function(){if(i.value.trim())end(i.value)};
try{stream=await camera();v.srcObject=stream;await v.play();var c=el('canvas'),g=c.getContext('2d',{willReadFrequently:true});
(function tick(){if(over||!v.isConnected)return stream.getTracks().forEach(function(x){x.stop()});
 if(v.videoWidth&&window.jsQR){c.width=v.videoWidth;c.height=v.videoHeight;g.drawImage(v,0,0);var r=jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);if(r&&r.data)return end(r.data)}
 setTimeout(tick,250)})()}catch(e){v.hidden=true}}
async function permit(){try{(await camera()).getTracks().forEach(function(x){x.stop()})}catch(e){}}

function open(){var m=A.modal('📶 لعب على الهوت اسبوت',true),b=m.box,area=el('div'),msg=el('p','شغّل الهوت اسبوت على موبايل، ووصّل الباقيين بيه.');
var H=el('button','أنا صاحب الغرفة'),G=el('button','أنا هدخل عند صاحبي');b.append(msg,H,G,area);
function status(t){msg.textContent=t;if(t.charAt(0)==='✅'){area.textContent='';H.textContent='➕ ضيف لاعب كمان';H.hidden=!host;if(!host)setTimeout(function(){m.bg.remove()},800)}}
function fail(){msg.textContent='الكود مش مظبوط، جرّب تاني'}
H.onclick=async function(){if(!lan&&inRoom())return status('اخرج من الغرفة الحالية الأول');host=true;H.hidden=G.hidden=true;status('بنجهّز الكود...');await permit();
 var p=peer(status);await p.pc.setLocalDescription(await p.pc.createOffer());await gathered(p.pc);
 show(area,await pack(p.pc.localDescription),'١. خلّي صاحبك يمسح الكود ده');
 var next=el('button','٢. امسح كود الرد من صاحبك');area.append(next);
 next.onclick=function(){area.textContent='';scan(area,'وجّه الكاميرا على كود صاحبك',async function(t){try{await p.pc.setRemoteDescription(await unpack(t));status('بنتوصل...')}catch(e){fail();H.hidden=false}})}};
G.onclick=function(){if(!lan&&inRoom())return status('اخرج من الغرفة الحالية الأول');host=false;H.hidden=G.hidden=true;area.textContent='';
 scan(area,'امسح كود صاحب الغرفة',async function(t){try{var p=peer(status);await p.pc.setRemoteDescription(await unpack(t));await p.pc.setLocalDescription(await p.pc.createAnswer());await gathered(p.pc);show(area,await pack(p.pc.localDescription),'خلّي صاحب الغرفة يمسح الكود ده')}catch(e){fail();G.hidden=false}})}}

var btn=el('button','📶 هوت اسبوت من غير نت');btn.type='button';btn.onclick=function(e){e.stopPropagation();open()};$('hero').append(btn);
// بعد الخروج من الغرفة نرجّع وضع الإنترنت
document.addEventListener('click',function(e){if(lan&&e.target.id==='mpdel')setTimeout(function(){peers.forEach(function(p){p.pc.close()});peers=[];window.mqtt=real;lan=false;code=''},900)},true);
addEventListener('pagehide',function(){if(lan)try{sessionStorage.removeItem('my-room')}catch(e){}});
})();
