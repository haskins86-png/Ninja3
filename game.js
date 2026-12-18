'use strict';
/* =====================================================================
   Ninja del Bosc · joc de plataformes per a tauleta (nens de ~5 anys)
   Tot (gràfics, música i sons) es genera per codi. No cal cap imatge.
   ===================================================================== */
const $=id=>document.getElementById(id);
const cv=$('c'),cx=cv.getContext('2d');
const H=600,GY=470,PX=260,TAU=Math.PI*2,OL='#1b2733',GRAV=1700,TW=1800;
const FONT='"Baloo 2","Arial Rounded MT Bold","Avenir Next Rounded","Nunito","Trebuchet MS",sans-serif';
let W=1000,K=1,layers=null,layersW=-1,starSpr=null;

/* ---------- Personatges (canvia aquí noms i colors) ---------- */
const NINJAS=[
 {n:'Kai',c:'#2f7de1',c2:'#17489c',a:'#ffd23f',k:'kid'},
 {n:'Mei',c:'#ec4f86',c2:'#a8285a',a:'#6fe3ff',k:'kid',bun:1},
 {n:'Pip',c:'#3fb56b',c2:'#1f7a44',a:'#ff9a3c',k:'fox'}];

/* ---------- Boscos: 6 boscos x 5 missions = 30 missions ---------- */
const WORLDS=[
 {n:'Bosc Verd',sky:['#5fc3f4','#e6f8ff'],hill:'#a5d8b8',far:'#6fb58a',mid:'#4a9d62',near:'#2f7d48',gr:['#80d653','#46a136'],dirt:'#8a5a34',fx:'petal',fc:['#ffd1e8','#ffffff','#ffe8a3'],sun:'#fff6c9',tree:'round',pool:['log','rock','big']},
 {n:'Bosc dels Bolets',sky:['#a58cf5','#ffdcef'],hill:'#d9bcf0',far:'#b08fe0',mid:'#8a6cd0',near:'#5a45a8',gr:['#6edcae','#2f9a84'],dirt:'#6a4062',fx:'spore',fc:['#fff59b','#ffffff'],sun:'#fff3e6',tree:'mush',pool:['log','mush','rock','big']},
 {n:'Bosc de Tardor',sky:['#ff9a58','#ffe9c4'],hill:'#ecbf93',far:'#d99558',mid:'#cf6a2e',near:'#93501f',gr:['#cdc24c','#8a8a2c'],dirt:'#6e4326',fx:'leaf',fc:['#e8602c','#f5a623','#d9432a'],sun:'#fff2c0',tree:'round',pool:['log','rock','big','pond']},
 {n:'Bosc Nevat',sky:['#93c2ec','#f4fbff'],hill:'#dbe9f5',far:'#9dbccc',mid:'#5f8f9f',near:'#356a74',gr:['#ffffff','#cfe5f2'],dirt:'#7d6e66',fx:'snow',fc:['#ffffff'],sun:'#ffffff',tree:'pine',snow:1,pool:['log','rock','big','mush']},
 {n:'Bosc de Nit',sky:['#111a48','#4d4499'],hill:'#34437f',far:'#2b4a80',mid:'#20416a',near:'#163454',gr:['#46b884','#1c6a58'],dirt:'#33284a',fx:'fly',fc:['#fff59b'],sun:'#f4f6ff',tree:'pine',night:1,pool:['log','rock','big','pond','mush']},
 {n:'Bosc Màgic',sky:['#46228a','#ff90c4'],hill:'#ab72d6',far:'#9160cc',mid:'#6a4cb6',near:'#3e2c86',gr:['#62e6b8','#2a8a9a'],dirt:'#40285c',fx:'fly',fc:['#ff9de2','#9be7ff','#fff59b'],sun:'#ffe6fb',tree:'mush',night:1,pool:['log','rock','big','pond','mush']}];
const LAST=WORLDS.length*5-1;

/* ---------- Desat ---------- */
const save=(()=>{try{return JSON.parse(localStorage.getItem('nb2')||'{}')}catch(e){return{}}})();
save.best=save.best||{};save.who=save.who||0;if(save.snd===undefined)save.snd=1;if(save.veu===undefined)save.veu=1;
const store=()=>{try{localStorage.setItem('nb2',JSON.stringify(save))}catch(e){}};

/* ---------- Utilitats ---------- */
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const toRGB=c=>{if(c[0]==='#'){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))}return c.match(/[\d.]+/g).slice(0,3).map(Number)};
const mix=(a,b,t)=>{const A=toRGB(a),B=toRGB(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join()+')'};
const rgba=(c,a)=>'rgba('+toRGB(c).join()+','+a+')';
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function starPath(g,x,y,r,rot){g.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,q=i%2?r*.5:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}
function lin(g,x0,y0,x1,y1,stops){const l=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>l.addColorStop(i/(stops.length-1),s));return l}
function rad(g,x,y,r0,r1,stops){const l=g.createRadialGradient(x,y,r0,x,y,r1);stops.forEach((s,i)=>l.addColorStop(i/(stops.length-1),s));return l}
function fs(g,fill,w){g.fillStyle=fill;g.fill();g.strokeStyle=OL;g.lineWidth=w||3;g.stroke()}
function txt(s,x,y,size,col,lw){cx.font='800 '+size+'px '+FONT;cx.textAlign='center';cx.lineJoin='round';cx.lineWidth=lw||size*.28;cx.strokeStyle=OL;cx.strokeText(s,x,y);cx.fillStyle=col||'#fff';cx.fillText(s,x,y)}

function resize(){const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);K=cv.height/H;W=cv.width/K;layers=null;starSpr=null;
 $('rot').classList.toggle('can',state==='play')}
addEventListener('resize',resize);

/* =====================================================================
   SO: efectes, música i veu
   ===================================================================== */
let AC=null,master=null;
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.9;master.connect(AC.destination)}catch(e){}}
 if(AC&&AC.state==='suspended')AC.resume()}
function snd(f,d,type,f2,vol,delay){if(!AC||!save.snd)return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);
 if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.16,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
let NB=null;
function noise(d,vol,freq){if(!AC||!save.snd)return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;s.buffer=NB;f.type='bandpass';f.frequency.value=freq||1500;f.Q.value=.8;
 g.gain.setValueAtTime(vol||.3,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+d)}
const SFX={
 jump:()=>snd(380,.18,'sine',760,.15),
 flip:()=>{snd(500,.3,'triangle',1100,.13);snd(750,.25,'sine',1500,.06,.06)},
 star:n=>{const f=880*Math.pow(2,(n%8)/12);snd(f,.12,'triangle',null,.12);snd(f*1.5,.16,'sine',null,.07,.05)},
 chop:()=>{noise(.12,.45,2200);snd(220,.18,'square',90,.08)},
 cake:()=>{[0,4,7,12].forEach((n,i)=>snd(523*Math.pow(2,n/12),.18,'triangle',null,.11,i*.07))},
 bump:()=>{snd(200,.25,'square',90,.08);noise(.1,.2,600)},
 boing:()=>snd(180,.4,'sine',720,.18),
 splash:()=>{noise(.35,.35,900);snd(300,.3,'sine',120,.08)},
 win:()=>{[0,4,7,12,7,12,16].forEach((n,i)=>snd(523*Math.pow(2,n/12),.25,'triangle',null,.12,i*.11))},
 tap:()=>snd(660,.08,'sine',880,.1)};
/* Música suau (escala pentatònica) */
const MEL=[0,null,4,7,9,null,7,4,2,null,4,null,7,9,12,null,9,7,4,null,2,4,0,null,2,null,4,7,4,2,0,null];
let musT=0,musI=0;
function music(){if(!AC||!save.snd||AC.state!=='running')return;const now=AC.currentTime;if(musT<now)musT=now+.05;
 const root=[392,349,330,370,311,415][state==='play'&&G?G.wi:0];
 while(musT<now+.35){const n=MEL[musI%MEL.length],b=.2;
  if(n!==null)noteAt(root*Math.pow(2,n/12),musT,.32,'triangle',.028);
  if(musI%8===0)noteAt(root/4,musT,.7,'sine',.06);if(musI%8===4)noteAt(root/4*1.5,musT,.6,'sine',.045);
  musT+=b;musI++}}
function noteAt(f,t,d,type,vol){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);
 g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
/* Veu (llegeix les missions en català si la tauleta té veu catalana) */
let voices=[];const hasTTS='speechSynthesis'in window;
function loadV(){try{voices=speechSynthesis.getVoices()||[]}catch(e){}}
if(hasTTS){loadV();try{speechSynthesis.onvoiceschanged=loadV}catch(e){}}
function say(t){if(!save.veu||!hasTTS)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);
 const v=voices.find(v=>/^ca/i.test(v.lang))||voices.find(v=>/^es/i.test(v.lang));if(v){u.voice=v;u.lang=v.lang}else u.lang='ca-ES';
 u.rate=.95;u.pitch=1.2;speechSynthesis.speak(u)}catch(e){}}

/* =====================================================================
   FONS: capes del bosc pre-renderitzades (parallax)
   ===================================================================== */
function treeRound(g,x,base,h,col,trunk,outline){
 const tw=h*.075;g.beginPath();g.moveTo(x-tw,base);g.quadraticCurveTo(x-tw*.5,base-h*.3,x-tw*.45,base-h*.55);g.lineTo(x+tw*.45,base-h*.55);g.quadraticCurveTo(x+tw*.5,base-h*.3,x+tw,base);g.closePath();
 g.fillStyle=lin(g,x-tw,0,x+tw,0,[mix(trunk,'#ffffff',.15),trunk,mix(trunk,'#000000',.35)]);g.fill();if(outline){g.strokeStyle=rgba(OL,.6);g.lineWidth=2.5;g.stroke()}
 const cy=base-h*.68,R=h*.2,blobs=[[0,-.55,1.05],[-.8,0,.9],[.8,.05,.92],[-.35,.45,.85],[.45,.42,.85],[0,.1,1]];
 g.beginPath();blobs.forEach(b=>{g.moveTo(x+b[0]*R+b[2]*R,cy+b[1]*R);g.arc(x+b[0]*R,cy+b[1]*R,b[2]*R,0,TAU)});
 g.fillStyle=rad(g,x-R*.6,cy-R*.9,R*.2,R*2.4,[mix(col,'#ffffff',.3),col,mix(col,'#000000',.32)]);g.fill();
 if(outline){g.strokeStyle=rgba(OL,.55);g.lineWidth=2.5;g.stroke();g.fillStyle=g.fillStyle;g.fill()}
 g.fillStyle=rgba('#ffffff',.18);g.beginPath();g.arc(x-R*.45,cy-R*.7,R*.42,0,TAU);g.arc(x-R*.95,cy-R*.05,R*.25,0,TAU);g.fill()}
function treePine(g,x,base,h,col,trunk,snow){
 g.fillStyle=mix(trunk,'#000000',.2);g.fillRect(x-h*.035,base-h*.2,h*.07,h*.2);
 for(let j=0;j<4;j++){const w=h*.3*(1-j*.17),ty=base-h*.14-j*h*.19,th=h*.34;
  g.fillStyle=lin(g,x-w,0,x+w,0,[mix(col,'#ffffff',.22),col,mix(col,'#000000',.3)]);
  g.beginPath();g.moveTo(x-w,ty);g.quadraticCurveTo(x,ty+h*.05,x+w,ty);g.lineTo(x,ty-th);g.closePath();g.fill();
  if(snow){g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.moveTo(x-w*.55,ty-th*.42);g.quadraticCurveTo(x,ty-th*.25,x+w*.55,ty-th*.42);g.lineTo(x,ty-th);g.closePath();g.fill()}}}
function treeMush(g,x,base,h,col,r){
 const sw=h*.07;g.fillStyle=lin(g,x-sw,0,x+sw,0,['#fff8ee','#efe0cf','#cbb59f']);rr(g,x-sw,base-h*.75,sw*2,h*.75,sw);g.fill();
 const cw=h*.36,cy=base-h*.72;g.beginPath();g.moveTo(x-cw,cy);g.bezierCurveTo(x-cw,cy-h*.36,x+cw,cy-h*.36,x+cw,cy);g.quadraticCurveTo(x,cy+h*.07,x-cw,cy);
 g.fillStyle=rad(g,x-cw*.3,cy-h*.25,4,cw*1.4,[mix(col,'#ffffff',.35),col,mix(col,'#000000',.3)]);g.fill();
 g.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<5;i++){const a=-.8+i*.4+r()*.1;g.beginPath();g.ellipse(x+Math.sin(a)*cw*.7,cy-h*.12-Math.cos(a)*h*.1,h*.035,h*.025,a,0,TAU);g.fill()}}
function mkLayer(draw){const LK=Math.min(K,1.6),c=document.createElement('canvas');c.width=Math.ceil(TW*LK);c.height=Math.ceil(H*LK);const g=c.getContext('2d');g.scale(LK,LK);draw(g);return c}
function mkLayers(wi){
 const w=WORLDS[wi];layersW=wi;const sky=w.sky[1];
 const forest=(col,n,hmin,hmax,base,seed,fog,outline)=>mkLayer(g=>{const r=rng(seed),list=[];
  for(let i=0;i<n;i++)list.push({x:i*TW/n+r()*TW/n*.6,h:hmin+r()*(hmax-hmin),s:r()*1e6|0});
  list.sort((a,b)=>a.h-b.h);
  for(const t of list)for(const o of [0,-TW,TW]){const x=t.x+o;if(x<-300||x>TW+300)continue;const c=mix(col,sky,fog),rr2=rng(t.s);
   const kind=w.tree==='mush'&&(t.s%3)?'mush':w.tree==='mush'?'round':w.tree;
   if(kind==='round')treeRound(g,x,base,t.h,mix(c,['#ffffff','#000000'][t.s%2],.06),mix(w.dirt,sky,fog*.8),outline);
   else if(kind==='pine')treePine(g,x,base,t.h,c,mix(w.dirt,sky,fog),w.snow);
   else treeMush(g,x,base,t.h,mix(['#ff6b8a','#ffb347','#7be0ff','#c58cff'][t.s%4],sky,fog+.1),rr2)}});
 return[
  mkLayer(g=>{const hills=(col,base,amp,ph,k)=>{g.beginPath();g.moveTo(0,H);for(let x=0;x<=TW;x+=12){const y=base-(Math.sin(x/TW*TAU*2+ph)*.5+.5)*amp-(Math.sin(x/TW*TAU*5+ph*2)*.5+.5)*amp*.3-(Math.sin(x/TW*TAU*k)*.5+.5)*amp*.1;g.lineTo(x,y)}g.lineTo(TW,H);g.closePath()};
   hills(0,330,170,1,11);g.fillStyle=lin(g,0,160,0,GY,[mix(w.hill,sky,.45),mix(w.hill,sky,.75)]);g.fill();
   if(w.snow){g.save();g.clip();g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,0,TW,230);g.restore()}
   hills(0,390,120,3.2,13);g.fillStyle=lin(g,0,260,0,GY,[mix(w.hill,sky,.2),mix(w.hill,sky,.55)]);g.fill()}),
  forest(w.far,26,150,240,GY+4,11,.5,false),
  forest(w.mid,15,250,360,GY+14,23,.24,false),
  forest(w.near,9,380,520,GY+40,37,.04,true)];
}

/* ---------- Sprite d'estrella (es dibuixa una vegada) ---------- */
function mkStar(){const s=Math.ceil(80*K),c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.scale(s/80,s/80);
 g.fillStyle=rad(g,40,40,4,40,['rgba(255,236,130,.7)','rgba(255,236,130,0)']);g.fillRect(0,0,80,80);
 g.lineJoin='round';starPath(g,40,41,21,0);fs(g,lin(g,0,20,0,62,['#fff6b0','#ffd23f','#ffa600']),3.2);
 starPath(g,40,41,12,0);g.fillStyle='rgba(255,255,255,.35)';g.fill();g.beginPath();g.ellipse(34,33,4,3,-.6,0,TAU);g.fillStyle='#fff';g.fill();return c}

/* =====================================================================
   PERSONATGES
   ===================================================================== */
function limb(g,x,y,a,len,wd,col,hand,handCol){g.save();g.translate(x,y);g.rotate(a);rr(g,-wd/2,0,wd,len,wd/2);fs(g,col,3);
 if(hand){g.beginPath();g.arc(0,len,wd*.62,0,TAU);fs(g,handCol||'#ffd9b3',3)}g.restore()}
function eyes(g,o,fox){
 for(const ex of [0,14]){g.save();g.translate(ex+3,-91);
  if(o.stun){g.strokeStyle=OL;g.lineWidth=2.6;g.beginPath();for(let a=0;a<TAU*1.6;a+=.3){const r=a*.9;g.lineTo(Math.cos(a+o.t*12)*r,Math.sin(a+o.t*12)*r)}g.stroke()}
  else if(o.happy){g.strokeStyle=OL;g.lineWidth=3.2;g.beginPath();g.arc(0,2,5,Math.PI+.3,TAU-.3);g.stroke()}
  else{g.scale(1,o.blink?.12:1);g.beginPath();g.ellipse(0,0,4.4,6,0,0,TAU);g.fillStyle=OL;g.fill();g.beginPath();g.arc(1.4,-2.2,1.8,0,TAU);g.fillStyle='#fff';g.fill()}
  g.restore()}
 if(!fox){g.fillStyle='rgba(255,120,130,.5)';g.beginPath();g.arc(-2,-83,3.6,0,TAU);g.arc(22,-83,3.6,0,TAU);g.fill()}}
function drawNinja(g,x,y,o){
 const n=NINJAS[o.who],t=o.t,air=o.air,fox=n.k==='fox';
 g.save();g.translate(x,y);g.scale(o.s||1,o.s||1);g.lineJoin='round';g.lineCap='round';
 if(o.rot){g.translate(0,-56);g.rotate(o.rot);g.translate(0,56)}
 const run=o.run&&!air,sw=run?Math.sin(t*13):0,bob=run?Math.abs(Math.sin(t*13))*4:Math.sin(t*3.2)*1.6;
 g.translate(0,-bob);
 /* cintes del mocador que volen */
 const fl=o.glide?1.6:air?1.2:1;
 for(let i=0;i<2;i++){const wv=Math.sin(t*11+i*1.6)*7;g.beginPath();g.moveTo(-14,-102+i*6);
  g.quadraticCurveTo(-40*fl,-108+wv+i*10,-68*fl,-94+wv*1.6+i*16);g.quadraticCurveTo(-42*fl,-92+wv+i*8,-14,-94+i*6);g.closePath();fs(g,i?mix(n.a,'#000000',.15):n.a,3)}
 /* cua de guineu */
 if(fox){const wv=Math.sin(t*6)*.15+(air?.3:0);g.save();g.translate(-14,-44);g.rotate(-.5+wv);g.beginPath();g.moveTo(0,0);
  g.bezierCurveTo(-30,8,-62,-6,-66,-34);g.bezierCurveTo(-50,-30,-20,-22,0,-12);g.closePath();fs(g,lin(g,0,0,-66,-34,['#e8741f','#ff9a3c','#ffffff']),3);g.restore()}
 /* cames */
 let la=air?-.9:sw*.85,lb=air?.7:-sw*.85;if(o.glide){la=-.25;lb=.45}if(o.stand){la=-.12;lb=.12}
 limb(g,-6,-34,la,32,13,'#26303f');limb(g,7,-34,lb,32,13,'#303c4e');
 /* braç del darrere */
 let ab=air?-2.6:-sw*.9;if(o.glide)ab=-1.75;if(o.stand)ab=-.2;if(o.happy)ab=-2.9;
 limb(g,-11,-64,ab,28,11,n.c2,true,fox?'#ff9a3c':'#ffd9b3');
 /* cos */
 rr(g,-17,-74,34,44,15);fs(g,lin(g,-17,-74,17,-30,[mix(n.c,'#ffffff',.25),n.c,n.c2]),3);
 g.beginPath();g.moveTo(-9,-74);g.lineTo(0,-60);g.lineTo(9,-74);g.strokeStyle=rgba('#ffffff',.5);g.lineWidth=3;g.stroke();
 rr(g,-17,-50,34,9,3);fs(g,OL,2);g.beginPath();g.arc(3,-45.5,5.5,0,TAU);fs(g,n.a,2.5);
 /* braç del davant / cop de karate */
 let a=air?-2.3:sw*.9;if(o.glide)a=-1.45;if(o.stand)a=.2;if(o.happy)a=-2.9;
 if(o.chop>=0){const p=o.chop;a=p<.35?-.4-(p/.35)*2.3:-2.7+Math.min(1,(p-.35)/.25)*2.3}
 limb(g,12,-64,a,28,12,n.c,true,fox?'#ff9a3c':'#ffd9b3');
 if(o.chop>.3&&o.chop<.75){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=5;g.beginPath();g.arc(12,-64,36,-.9,.55);g.stroke()}
 /* cap */
 if(fox){
  for(const [ex,ang] of [[-12,-.35],[14,.3]]){g.save();g.translate(2+ex,-110);g.rotate(ang);g.beginPath();g.moveTo(-11,6);g.lineTo(0,-24);g.lineTo(11,6);g.closePath();fs(g,'#ff8a2a',3);
   g.beginPath();g.moveTo(-5,3);g.lineTo(0,-13);g.lineTo(5,3);g.closePath();g.fillStyle='#ffe2c4';g.fill();g.restore()}
  g.beginPath();g.arc(2,-93,25,0,TAU);fs(g,rad(g,-8,-106,3,34,['#ffb062','#ff8a2a','#d9621a']),3);
  g.beginPath();g.ellipse(13,-83,15,10,0,0,TAU);g.fillStyle='#fff6ea';g.fill();
  g.beginPath();g.ellipse(27,-87,4.5,3.6,0,0,TAU);g.fillStyle=OL;g.fill();
  g.save();g.beginPath();g.arc(2,-93,25,0,TAU);g.clip();g.fillStyle=n.c;g.fillRect(-30,-112,64,9);g.restore();
  g.beginPath();g.arc(2,-93,25,0,TAU);g.strokeStyle=OL;g.lineWidth=3;g.stroke();eyes(g,o,1);
 }else{
  if(n.bun){g.beginPath();g.arc(-6,-121,9,0,TAU);fs(g,n.c2,3);g.beginPath();g.arc(4,-124,4,0,TAU);fs(g,'#ffe066',2)}
  g.beginPath();g.arc(2,-93,25,0,TAU);fs(g,rad(g,-8,-106,3,34,[mix(n.c,'#ffffff',.3),n.c,n.c2]),3);
  g.beginPath();g.ellipse(7,-90,18,13.5,0,0,TAU);g.fillStyle='#ffe0c0';g.fill();g.strokeStyle=rgba(OL,.35);g.lineWidth=1.5;g.stroke();
  g.save();g.beginPath();g.arc(2,-93,25,0,TAU);g.clip();g.fillStyle=n.a;g.fillRect(-30,-112,64,9);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-30,-112,64,3);g.restore();
  g.beginPath();g.arc(2,-93,25,0,TAU);g.strokeStyle=OL;g.lineWidth=3;g.stroke();eyes(g,o,0);
  if(n.bun&&!o.stun&&!o.happy){g.strokeStyle=OL;g.lineWidth=2;for(const ex of [0,14]){g.beginPath();g.moveTo(ex+7,-96);g.lineTo(ex+10,-99);g.stroke()}}
 }
 g.beginPath();g.ellipse(-8,-108,7,4,-.6,0,TAU);g.fillStyle='rgba(255,255,255,.35)';g.fill();
 g.restore();
}

/* =====================================================================
   ELEMENTS DEL MÓN
   ===================================================================== */
function snowCap(x,y,w){if(!WORLDS[G.wi].snow)return;cx.beginPath();cx.moveTo(x,y+6);cx.quadraticCurveTo(x+w*.25,y-10,x+w*.5,y-6);cx.quadraticCurveTo(x+w*.8,y-12,x+w,y+6);
 cx.quadraticCurveTo(x+w*.7,y+14,x+w*.5,y+8);cx.quadraticCurveTo(x+w*.3,y+16,x,y+6);cx.closePath();fs(cx,'#ffffff',2.5)}
function dLog(x,w,h){
 rr(cx,x,GY-h,w,h,18);fs(cx,lin(cx,0,GY-h,0,GY,['#d39860','#8a5530','#5e3519']),3);
 cx.strokeStyle='rgba(60,30,10,.4)';cx.lineWidth=2.4;for(let i=1;i<4;i++){cx.beginPath();cx.moveTo(x+16,GY-h+i*h/4);cx.quadraticCurveTo(x+w/2,GY-h+i*h/4+3,x+w-16,GY-h+i*h/4);cx.stroke()}
 cx.beginPath();cx.ellipse(x+w-8,GY-h/2,h*.24,h*.44,0,0,TAU);fs(cx,'#f0c792',3);
 for(const k of [.3,.16]){cx.beginPath();cx.ellipse(x+w-8,GY-h/2,h*k*.8,h*k*1.6,0,0,TAU);cx.strokeStyle='#bf8a52';cx.lineWidth=2;cx.stroke()}
 cx.beginPath();cx.ellipse(x+w*.38,GY-h+3,w*.26,7,0,0,TAU);cx.fillStyle='#6fcb4c';cx.fill();snowCap(x+8,GY-h,w-30)}
function dRock(x,w,h){
 cx.beginPath();cx.moveTo(x,GY);cx.bezierCurveTo(x-6,GY-h*.7,x+w*.15,GY-h,x+w*.5,GY-h);cx.bezierCurveTo(x+w*.85,GY-h,x+w+6,GY-h*.5,x+w,GY);cx.closePath();
 fs(cx,lin(cx,x,GY-h,x+w,GY,['#d3dae0','#8c97a3','#5d6874']),3.5);
 cx.beginPath();cx.ellipse(x+w*.34,GY-h*.7,w*.14,h*.1,-.5,0,TAU);cx.fillStyle='rgba(255,255,255,.6)';cx.fill();
 cx.strokeStyle='rgba(40,50,60,.35)';cx.lineWidth=2;cx.beginPath();cx.moveTo(x+w*.62,GY-h*.82);cx.lineTo(x+w*.7,GY-h*.55);cx.lineTo(x+w*.62,GY-h*.4);cx.stroke();
 if(WORLDS[G.wi].snow)snowCap(x+8,GY-h+2,w-16);else{cx.beginPath();cx.ellipse(x+w*.55,GY-h+4,w*.3,8,0,0,TAU);cx.fillStyle='#6fcb4c';cx.fill()}}
function dBig(x,w,h){
 cx.beginPath();cx.moveTo(x-10,GY);cx.quadraticCurveTo(x+6,GY-h*.3,x+4,GY-h+8);cx.lineTo(x+w-4,GY-h+8);cx.quadraticCurveTo(x+w-6,GY-h*.3,x+w+10,GY);cx.closePath();
 fs(cx,lin(cx,x,0,x+w,0,['#bf8650','#8a5530','#5a3418']),3.5);
 cx.strokeStyle='rgba(50,25,8,.45)';cx.lineWidth=2.5;for(let i=1;i<5;i++){cx.beginPath();cx.moveTo(x+i*w/5,GY-h+18);cx.quadraticCurveTo(x+i*w/5+5,GY-h/2,x+i*w/5-3,GY-8);cx.stroke()}
 cx.beginPath();cx.ellipse(x+w/2,GY-h+8,w/2,16,0,0,TAU);fs(cx,'#f0c792',3.5);
 for(let i=1;i<4;i++){cx.beginPath();cx.ellipse(x+w/2,GY-h+8,w/2*(i/4)+2,16*(i/4)+1,0,0,TAU);cx.strokeStyle='#bf8a52';cx.lineWidth=1.8;cx.stroke()}
 if(WORLDS[G.wi].snow)snowCap(x+4,GY-h+2,w-8);
 else{cx.beginPath();cx.moveTo(x+w*.6,GY-h+4);cx.bezierCurveTo(x+w*.48,GY-h-34,x+w*.98,GY-h-34,x+w*.86,GY-h+4);cx.closePath();fs(cx,'#ee4b3d',3);
  cx.fillStyle='#fff';[[.66,-16],[.77,-22],[.8,-10]].forEach(p=>{cx.beginPath();cx.arc(x+w*p[0],GY-h+p[1],3.4,0,TAU);cx.fill()})}
 /* branqueta amb fulla */
 cx.strokeStyle=OL;cx.lineWidth=3;cx.beginPath();cx.moveTo(x+4,GY-h*.55);cx.lineTo(x-16,GY-h*.62);cx.stroke();cx.beginPath();cx.ellipse(x-20,GY-h*.66,9,5,-.5,0,TAU);fs(cx,'#6fcb4c',2.5)}
function dPond(x,w,t){
 cx.save();rr(cx,x,GY-2,w,74,26);cx.clip();cx.fillStyle=lin(cx,0,GY,0,GY+74,['#7fdcff','#2b8fd0','#1c5f9e']);cx.fillRect(x,GY-2,w,76);
 cx.strokeStyle='rgba(255,255,255,.65)';cx.lineWidth=3;for(let i=0;i<3;i++){const yy=GY+10+i*15;cx.beginPath();for(let k=0;k<=w;k+=10)cx.lineTo(x+k,yy+Math.sin(k*.08+t*3+i)*3);cx.stroke()}
 cx.restore();rr(cx,x,GY-2,w,74,26);cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke();
 cx.beginPath();cx.ellipse(x+w*.62,GY+16+Math.sin(t*2)*1.5,22,7,0,0,TAU);fs(cx,'#5ccf6a',2.5);
 cx.beginPath();cx.ellipse(x+w*.62+6,GY+11+Math.sin(t*2)*1.5,6,4,0,0,TAU);fs(cx,'#ff8fc7',2);
 for(const sx of [x-8,x+w-6]){cx.beginPath();cx.ellipse(sx+7,GY-2,14,10,0,Math.PI,TAU);fs(cx,'#a3adb8',3)}}
function dMush(x,w,h,it,t){
 const sq=it.sq||0,sy=1-sq*.35*Math.cos(sq*9);it.sq=Math.max(0,sq-.03);
 cx.save();cx.translate(x+w/2,GY);cx.scale(1+(1-sy)*.6,sy);
 rr(cx,-15,-h*.62,30,h*.62,12);fs(cx,lin(cx,-15,0,15,0,['#fff8ee','#efe0cf','#cbb59f']),3);
 cx.beginPath();cx.moveTo(-w/2,-h*.52);cx.bezierCurveTo(-w/2,-h*1.25,w/2,-h*1.25,w/2,-h*.52);cx.quadraticCurveTo(0,-h*.36,-w/2,-h*.52);cx.closePath();
 const cc=WORLDS[G.wi].tree==='mush'?'#ff5fa2':'#ff4d3d';fs(cx,rad(cx,-w*.2,-h*.95,3,w*.7,[mix(cc,'#ffffff',.35),cc,mix(cc,'#000000',.25)]),3.5);
 cx.fillStyle='#fff';[[-.25,-.8,9],[.12,-.92,7],[.3,-.68,6],[-.05,-.62,5]].forEach(p=>{cx.beginPath();cx.ellipse(w*p[0],h*p[1],p[2],p[2]*.8,0,0,TAU);cx.fill()});
 if(WORLDS[G.wi].snow){cx.beginPath();cx.ellipse(0,-h*1.02,w*.3,7,0,0,TAU);cx.fillStyle='#fff';cx.fill()}
 cx.restore();
 if(!it.used){const p=Math.sin(t*6)*4;cx.fillStyle=rgba('#ffffff',.9);cx.beginPath();cx.moveTo(x+w/2,GY-h-34+p);cx.lineTo(x+w/2-11,GY-h-20+p);cx.lineTo(x+w/2+11,GY-h-20+p);cx.closePath();cx.fill()}}
const CAKES=[['#ffb7d5','#ff7fb0'],['#c88a5a','#8a5530'],['#fff0a0','#ffcf4d'],['#a6e8ff','#62c4ee']];
function cakeBody(ox,col){
 const tier=(y,w,h,c1,c2)=>{rr(cx,ox-w/2,y-h,w,h,12);fs(cx,lin(cx,0,y-h,0,y,[c1,c2]),3);
  cx.beginPath();cx.moveTo(ox-w/2,y-h+12);for(let i=0;i<6;i++){const px=ox-w/2+i*w/6;cx.quadraticCurveTo(px+w/12,y-h+12+(i%2?0:15),px+w/6,y-h+12)}cx.lineTo(ox+w/2,y-h+6);cx.quadraticCurveTo(ox+w/2,y-h,ox+w/2-8,y-h);cx.lineTo(ox-w/2+8,y-h);cx.quadraticCurveTo(ox-w/2,y-h,ox-w/2,y-h+6);cx.closePath();fs(cx,'#fff6fa',2.5)};
 cx.beginPath();cx.ellipse(ox,GY+2,84,13,0,0,TAU);fs(cx,'#eef1f4',3);
 const a=CAKES[col],b=CAKES[(col+2)%4];
 tier(GY-4,116,48,a[0],a[1]);tier(GY-52,86,42,b[0],b[1]);
 cx.beginPath();cx.arc(ox,GY-104,11,0,TAU);fs(cx,rad(cx,ox-4,GY-108,1,12,['#ff8a95','#e01e37']),2.5);cx.beginPath();cx.arc(ox-3,GY-107,3,0,TAU);cx.fillStyle='#fff';cx.fill();
 for(const d of [-26,0,26]){cx.fillStyle=['#7be0a8','#ffd166','#ff8fc7'][(d+26)/26];rr(cx,ox+d-2.5,GY-74+(d?2:0),5,10,2.5);cx.fill()}
 for(const d of [-40,-14,14,40]){cx.beginPath();cx.arc(ox+d,GY-28,4,0,TAU);cx.fillStyle='rgba(255,255,255,.7)';cx.fill()}}
function dCake(x,o,t){
 const s=o.big?1.75:1,n=o.chops,cw=124;
 cx.save();cx.translate(x,GY);cx.scale(s,s);cx.translate(-x,-GY);
 const cuts=[];for(let i=1;i<=n;i++)cuts.push(x-cw/2+i*cw/(n+1));
 if(!o.done){cakeBody(x,o.col);
  cx.strokeStyle='#fff6fa';cx.lineWidth=5;for(let i=0;i<o.hits;i++){cx.beginPath();cx.moveTo(cuts[i],GY-112);cx.lineTo(cuts[i],GY);cx.stroke();cx.strokeStyle=rgba(OL,.6);cx.lineWidth=2;cx.stroke();cx.strokeStyle='#fff6fa';cx.lineWidth=5}
 }else{const d=o.sp||0,edges=[x-400,...cuts,x+400];
  for(let j=0;j<=n;j++){const off=(j-n/2)/(Math.max(1,n/2));cx.save();cx.beginPath();cx.rect(edges[j],0,edges[j+1]-edges[j],H);cx.clip();
   cx.translate(off*d,-Math.abs(off)*d*.05);const pv=(edges[j]+edges[j+1])/2;cx.translate(pv,GY);cx.rotate(off*d*.002);cx.translate(-pv,-GY);cakeBody(x,o.col);cx.restore()}}
 cx.restore();
 if(o.wait&&!o.done){const p=1+Math.sin(t*8)*.08;cx.save();cx.translate(x,GY-125*s-60);cx.scale(p,p);
  rr(cx,-130,-30,260,52,26);fs(cx,'#fff8e6',3.5);cx.beginPath();cx.moveTo(-12,22);cx.lineTo(0,38);cx.lineTo(12,22);cx.fillStyle='#fff8e6';cx.fill();
  cx.font='800 28px '+FONT;cx.textAlign='center';cx.fillStyle=OL;cx.fillText(n-o.hits>1?'Talla! ('+(n-o.hits)+')':'Toca per tallar!',0,6);cx.restore()}}
function dStar(x,y,t,i){const p=1+Math.sin(t*5+i)*.1,s=56*p;cx.save();cx.translate(x,y);cx.rotate(Math.sin(t*2+i)*.18);cx.drawImage(starSpr,-s*.71,-s*.71,s*1.42,s*1.42);cx.restore()}
function dGoal(x,t){
 const flag=(px,c)=>{cx.strokeStyle=OL;cx.lineWidth=4;cx.beginPath();cx.moveTo(px,GY);cx.lineTo(px,GY-250);cx.stroke();
  cx.beginPath();cx.moveTo(px,GY-248);for(let k=0;k<=6;k++)cx.lineTo(px+k*10,GY-240+Math.sin(t*6+k*.8)*5-k*1.5);for(let k=6;k>=0;k--)cx.lineTo(px+k*10,GY-206+Math.sin(t*6+k*.8)*5-k*1.5);cx.closePath();fs(cx,c,3)};
 flag(x-30,'#ff6b57');flag(x+250,'#7be0a8');
 rr(cx,x,GY-150,220,150,8);fs(cx,lin(cx,0,GY-150,0,GY,['#fff3dc','#ecd3a8']),3.5);
 cx.strokeStyle=rgba('#8a5530',.6);cx.lineWidth=3;for(const px of [x+55,x+165]){cx.beginPath();cx.moveTo(px,GY-145);cx.lineTo(px,GY);cx.stroke()}
 rr(cx,x+80,GY-96,60,96,30);fs(cx,lin(cx,0,GY-96,0,GY,['#6a3c22','#3b1f10']),3);
 cx.beginPath();cx.moveTo(x-46,GY-140);cx.quadraticCurveTo(x+110,GY-176,x+266,GY-140);cx.lineTo(x+230,GY-196);cx.quadraticCurveTo(x+110,GY-214,x-10,GY-196);cx.closePath();fs(cx,lin(cx,0,GY-210,0,GY-140,['#ff6b57','#c3301f']),3.5);
 cx.beginPath();cx.moveTo(x+20,GY-198);cx.quadraticCurveTo(x+110,GY-262,x+200,GY-198);cx.closePath();fs(cx,'#e0402c',3.5);
 for(const lx of [x+28,x+192]){cx.strokeStyle=OL;cx.lineWidth=2;cx.beginPath();cx.moveTo(lx,GY-140);cx.lineTo(lx,GY-128);cx.stroke();
  cx.fillStyle=rad(cx,lx,GY-112,2,30,['rgba(255,220,120,.6)','rgba(255,220,120,0)']);cx.fillRect(lx-30,GY-142,60,60);rr(cx,lx-11,GY-128,22,28,10);fs(cx,'#ffc94a',2.5)}
 cx.beginPath();cx.arc(x+110,GY-216,16,0,TAU);fs(cx,'#fff8e6',3);starPath(cx,x+110,GY-216,10,0);cx.fillStyle='#ffc400';cx.fill()}

/* =====================================================================
   CEL, TERRA, AMBIENT
   ===================================================================== */
const FX=Array.from({length:46},(_,i)=>{const r=rng(i*7+3);return{x:r()*1600,y:r()*H,p:.3+r()*.9,v:20+r()*40,ph:r()*9,s:3+r()*4,c:r()*3|0}});
const SKY=Array.from({length:80},(_,i)=>{const r=rng(i*13+1);return{x:r(),y:r()*.55,s:.6+r()*1.8,ph:r()*9}});
const CLOUDS=Array.from({length:6},(_,i)=>{const r=rng(i*31+5);return{x:r()*2400,y:40+r()*150,s:.6+r()*.7}});
function cloud(x,y,s,c){cx.fillStyle=c;cx.beginPath();[[0,0,40],[38,-14,46],[80,0,38],[40,12,40],[-30,10,28],[110,12,26]].forEach(b=>{cx.moveTo(x+b[0]*s+b[2]*s,y+b[1]*s);cx.arc(x+b[0]*s,y+b[1]*s,b[2]*s,0,TAU)});cx.fill()}
function drawBG(cam,wi,t){
 const w=WORLDS[wi];
 cx.fillStyle=lin(cx,0,0,0,GY,[w.sky[0],w.sky[1]]);cx.fillRect(0,0,W,H);
 if(w.night)for(const s of SKY){cx.globalAlpha=.45+.55*Math.sin(t*2+s.ph);cx.fillStyle='#fff';cx.beginPath();cx.arc(s.x*W,s.y*H,s.s,0,TAU);cx.fill()}
 cx.globalAlpha=1;
 const sx=W*.78,sy=120;cx.fillStyle=rad(cx,sx,sy,10,210,[w.sun,w.night?'rgba(220,230,255,.45)':'rgba(255,240,180,.55)','rgba(255,255,255,0)']);cx.fillRect(sx-210,sy-210,420,420);
 cx.beginPath();cx.arc(sx,sy,w.night?38:46,0,TAU);cx.fillStyle=w.sun;cx.fill();
 if(w.night){cx.beginPath();cx.arc(sx-10,sy-8,8,0,TAU);cx.arc(sx+12,sy+10,6,0,TAU);cx.fillStyle='rgba(180,190,230,.45)';cx.fill()}
 else{cx.save();for(let i=0;i<4;i++){const a=Math.sin(t*.3+i)*.04+.25+i*.09;cx.globalAlpha=.08;cx.fillStyle='#fff';cx.beginPath();
  cx.moveTo(sx-10,sy);cx.lineTo(sx+10,sy);cx.lineTo(sx-Math.tan(a)*500+120,GY);cx.lineTo(sx-Math.tan(a)*500-60,GY);cx.closePath();cx.fill()}cx.restore()}
 for(const c of CLOUDS){const x=((c.x-cam*.03-t*6)%2400+2400)%2400-200;cloud(x,c.y,c.s,w.night?'rgba(200,200,255,.12)':'rgba(255,255,255,.85)')}
 const par=[.04,.1,.24,.5];
 layers.forEach((l,i)=>{const o=-((cam*par[i])%TW+TW)%TW;for(let x=o;x<W;x+=TW)cx.drawImage(l,x,0,TW+1,H)});
 cx.fillStyle=lin(cx,0,GY-120,0,GY,[rgba(w.sky[1],0),rgba(w.sky[1],w.night?.12:.25)]);cx.fillRect(0,GY-120,W,120);
}
function drawGround(cam,wi){
 const w=WORLDS[wi];
 cx.fillStyle=lin(cx,0,GY,0,H,[w.dirt,mix(w.dirt,'#000000',.5)]);cx.fillRect(0,GY,W,H-GY);
 cx.fillStyle='rgba(255,255,255,.12)';for(let x=-((cam%90)+90);x<W+90;x+=90){const i=Math.floor((x+cam)/90);cx.beginPath();cx.ellipse(x+20,GY+62+(i*53%60),9+(i%3)*3,5,0,0,TAU);cx.fill()}
 cx.fillStyle=lin(cx,0,GY-8,0,GY+38,[w.gr[0],w.gr[1]]);cx.beginPath();cx.moveTo(0,GY-8);
 for(let x=-((cam%40)+40);x<W+40;x+=20){const i=Math.floor((x+cam)/20);cx.lineTo(x,GY+30+(i%2?6:0))}cx.lineTo(W,GY-8);cx.closePath();cx.fill();
 cx.fillRect(0,GY-8,W,30);
 cx.fillStyle=w.snow?'#ffffff':mix(w.gr[0],'#ffffff',.25);for(let x=-((cam%26)+26);x<W+26;x+=26){const i=Math.floor((x+cam)/26),h=8+(i*37%10);cx.beginPath();cx.moveTo(x,GY-7);cx.quadraticCurveTo(x+4,GY-7-h*.6,x+8+(i%3),GY-7-h);cx.lineTo(x+13,GY-7);cx.fill()}
 if(w.snow)return;
 for(let x=-((cam%140)+140);x<W+140;x+=140){const i=Math.floor((x+cam)/140);if(i%2)continue;const fx=x+40+(i*29%50);
  cx.strokeStyle=w.gr[1];cx.lineWidth=3;cx.beginPath();cx.moveTo(fx,GY-6);cx.lineTo(fx,GY-24);cx.stroke();
  cx.fillStyle=['#ff6b8a','#fff','#ffd166','#c58cff'][i&3];for(let k=0;k<5;k++){cx.beginPath();cx.arc(fx+Math.cos(k*1.26)*5,GY-27+Math.sin(k*1.26)*5,3.8,0,TAU);cx.fill()}
  cx.fillStyle='#ffb300';cx.beginPath();cx.arc(fx,GY-27,2.6,0,TAU);cx.fill()}
}
function drawFront(cam,wi){/* matolls en primer pla */
 const w=WORLDS[wi],c=mix(w.near,'#000000',.3);cx.fillStyle=c;
 for(let x=-((cam*1.35%520)+520);x<W+520;x+=520){const i=Math.floor((x+cam*1.35)/520);if(i%3===1)continue;const bx=x+(i*97%200);
  cx.beginPath();[[0,0,46],[44,-14,54],[92,4,42],[-36,14,34]].forEach(b=>{cx.moveTo(bx+b[0]+b[2],H+8+b[1]);cx.arc(bx+b[0],H+8+b[1],b[2],0,TAU)});cx.fill()}}
function drawFX(cam,wi,t){
 const w=WORLDS[wi];
 for(const f of FX){const x=(((f.x-cam*f.p*.6)%W)+W)%W,y=(f.y+t*f.v)%H,col=w.fc[f.c%w.fc.length];
  if(w.fx==='fly'){const yy=GY-60-((f.y*.5+Math.sin(t*.8+f.ph)*40)%300);const a=.5+.5*Math.sin(t*3+f.ph);cx.fillStyle=rad(cx,x,yy,0,13,[rgba(col,a),rgba(col,0)]);cx.fillRect(x-13,yy-13,26,26)}
  else if(w.fx==='snow'){cx.fillStyle='rgba(255,255,255,.9)';cx.beginPath();cx.arc(x+Math.sin(t+f.ph)*12,y,f.s*.55,0,TAU);cx.fill()}
  else if(w.fx==='spore'){const yy=H-((f.y+t*f.v*.6)%H);cx.fillStyle=rgba(col,.75);cx.beginPath();cx.arc(x+Math.sin(t+f.ph)*15,yy,f.s*.5,0,TAU);cx.fill()}
  else{cx.save();cx.translate(x+Math.sin(t*1.3+f.ph)*30,y);cx.rotate(t*1.5+f.ph);cx.fillStyle=col;cx.beginPath();cx.ellipse(0,0,f.s*1.6,f.s*.8,0,0,TAU);cx.fill();cx.restore()}}
 cx.fillStyle=rad(cx,W/2,H*.55,H*.45,Math.max(W,H)*.75,['rgba(0,0,0,0)','rgba(0,15,10,.32)']);cx.fillRect(0,0,W,H);
}

/* ---------- Partícules ---------- */
let parts=[];
function spawn(n,x,y,o){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=(o.sp||120)*(.3+Math.random());
 parts.push({x,y,vx:Math.cos(a)*s+(o.vx||0),vy:Math.sin(a)*s-(o.up||0),g:o.g===undefined?500:o.g,l:o.l||.7,m:o.l||.7,c:Array.isArray(o.c)?o.c[i%o.c.length]:o.c,s:o.s||5,k:o.k||'c',r:Math.random()*6})}}
function drawParts(cam,dt){
 parts=parts.filter(p=>(p.l-=dt)>0);
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.r+=dt*8;cx.globalAlpha=Math.min(1,p.l/p.m*1.5);cx.fillStyle=p.c;
  if(p.k==='s'){starPath(cx,p.x-cam,p.y,p.s,p.r);cx.fill()}
  else if(p.k==='q'){cx.save();cx.translate(p.x-cam,p.y);cx.rotate(p.r);cx.fillRect(-p.s,-p.s*.5,p.s*2,p.s);cx.restore()}
  else{cx.beginPath();cx.arc(p.x-cam,p.y,p.s*(.4+p.l/p.m*.6),0,TAU);cx.fill()}}
 cx.globalAlpha=1}

/* =====================================================================
   NIVELLS I MISSIONS
   ===================================================================== */
const D={twin:[160,48],log:[70,48],rock:[74,64],big:[96,150],pond:[180,0],mush:[96,74]};
function third(li){if(li<5)return'flip';const o=['flip','glide'];if(WORLDS[li/5|0].pool.includes('mush'))o.push('bounce');return o[li%o.length]}
function levelInfo(li){
 const wi=li/5|0,k=li%5;let pool=WORLDS[wi].pool.slice();
 if(li===0)pool=['log'];else if(li===1)pool=['log','rock'];if(li>=3)pool.push('twin');
 const cakes=li===LAST?1:Math.min(3,1+(li>=2)+(li>=9)),chops=li<2?1:li<9?2:3;
 return{wi,k,pool,cakes,chops,len:li===LAST?5600:2900+li*95,th:third(li)}}
function build(li){
 const L=levelInfo(li),r=rng(li*131+7),items=[];let x=820,totS=0,mush=0,n=0,len=L.len;
 const cakeAt=[];if(li!==LAST)for(let i=1;i<=L.cakes;i++)cakeAt.push(len*i/(L.cakes+1));
 const gap=Math.max(390,570-li*7),stop=()=>len-(li===LAST?1150:640);
 while(x<stop()||cakeAt.length){
  if(cakeAt.length&&(cakeAt[0]<x+200||x>=stop())){cakeAt.shift();items.push({t:'cake',x:x+60,chops:L.chops,hits:0,col:r()*4|0});x+=470;if(x>len-300)len=x+420;continue}
  let t=L.pool[Math.floor(r()*L.pool.length)];n++;
  if(L.th==='bounce'&&mush<2)t='mush';
  const d=D[t];items.push({t,x,w:d[0],h:d[1]});
  if(t==='mush'){mush++;[[80,240],[180,330],[280,370],[380,340],[480,250]].forEach(p=>items.push({t:'star',x:x+d[0]/2+p[0],y:p[1]}));totS+=5;x+=d[0]+760+r()*160;continue}
  const ap=t==='pond'?110:d[1]+85;
  for(let i=0;i<3;i++){const a=(i+1)/4;items.push({t:'star',x:x+d[0]/2+(a-.5)*(d[0]+230),y:55+Math.sin(a*Math.PI)*ap*.92});totS++}
  if(r()<.4){for(let i=0;i<3;i++)items.push({t:'star',x:x+d[0]+250+i*55,y:58});totS+=3}
  x+=d[0]+gap+r()*200}
 if(x>len-300)len=x+420;
 if(li===LAST)items.push({t:'cake',x:len-650,chops:8,hits:0,col:0,big:1});
 items.sort((a,b)=>a.x-b.x);
 return{items,len,totS,totC:items.filter(i=>i.t==='cake').length,mush}}
function missions(li,b){
 const L=levelInfo(li),need=Math.ceil(b.totS*.65);
 const th={flip:['🌀','Fes 3 voltes de ninja','flips',3],glide:['🪽','Vola 2 segons (mantén el dit)','glideT',2],bounce:['🍄','Salta sobre 2 bolets','bounces',2]}[L.th];
 return[['⭐','Recull '+need+' estrelles','stars',need],['🎂',li===LAST?'Talla el pastís gegant':'Talla '+b.totC+(b.totC>1?' pastissos':' pastís'),'cakes',b.totC],th]}
function speech(li,b){
 if(li===0)return'Toca la pantalla per saltar els troncs. Després, talla el pastís!';
 if(li===LAST)return'Última missió! Arriba al final i talla el pastís gegant de la festa!';
 const m=missions(li,b);let s='Missió '+(li+1)+'. '+m[1][1]+' i arriba al dojo!';
 if(li===2)s+=' Si l\u2019obstacle és molt gros, el ninja fa una volta!';
 if(levelInfo(li).th==='glide')s+=' Mantén el dit a la pantalla per volar!';
 if(levelInfo(li).th==='bounce')s+=' Salta sobre els bolets per volar ben amunt!';
 return s}

/* =====================================================================
   JOC
   ===================================================================== */
let G=null,state='menu',T=0,hold=false;
function begin(li){const b=build(li);
 G={li,wi:li/5|0,items:b.items,len:b.len,totS:b.totS,totC:b.totC,wx:0,py:0,vx:0,vy:0,flip:false,spin:0,spinDur:.8,dbl:false,glide:false,t:0,
  stars:0,cakes:0,flips:0,glideT:0,bounces:0,state:'run',inv:0,stun:0,ct:0,hit:false,wait:null,paused:false,blink:0,tip:null,tutor:li===0?2:0,said:{},endT:0};
 parts=[];state='play';show(null);$('pb').classList.add('on');$('rot').classList.add('can');musI=0}
function tip(s,dur,voice){if(!G)return;G.tip={s,t:dur||3};if(voice)say(voice===true?s:voice)}
function speed(){return 225+G.li*4}
function nextOb(range){for(const it of G.items){if(!it.w||it.t==='mush')continue;if(it.x+it.w<G.wx-10)continue;if(it.x-G.wx>range)return null;return it}return null}
function startFlip(d){G.flip=true;G.spin=0;G.spinDur=d;G.flips++}
function act(){
 if(!G||G.paused||state!=='play')return;
 if(G.state==='wait'||(G.state==='chop'&&G.ct>.22)){G.state='chop';G.ct=0;G.hit=false;return}
 if(G.state!=='run'||G.stun>0)return;
 if(G.py<=0){
  const ob=nextOb(430);
  if(ob){const hd=G.li/LAST,oc=ob.x+ob.w/2,ext=G.li===0?600:300-220*hd,dm=ob.w+(G.li===0?250:200-120*hd),Dd=Math.min(Math.max(2*(oc-G.wx),dm),dm+ext),ap=ob.t==='pond'?110:ob.h+85-25*hd;
   const Tt=Math.max(Math.sqrt(8*ap/GRAV),Dd/650,.72);G.vx=Dd/Tt;G.vy=GRAV*Tt/2;
   if(ob.h>100){startFlip(Tt*.9);SFX.flip()}else SFX.jump()}
  else{G.vx=speed();G.vy=700;SFX.jump()}
  G.py=.01;G.dbl=false;if(G.tutor>0)G.tutor--;
  spawn(6,G.wx,GY,{c:'#fff',sp:70,g:200,l:.4,s:4})}
 else if(!G.dbl){G.dbl=true;G.vy=Math.max(G.vy,0)*.3+760;startFlip(.8);SFX.flip();
  spawn(12,G.wx,GY-G.py-50,{c:['#ffe27a','#fff','#9be7ff'],sp:150,g:0,l:.6,s:6,k:'s'})}}

function hurt(back){G.vx=-280;G.vy=430;G.py=.01;G.flip=false;G.spin=0;G.inv=1.4;G.stun=.6;SFX.bump();
 if(!G.said.hurt){G.said.hurt=1;tip('Ups! Torna-ho a provar!',2,true)}}
function update(dt){
 G.t+=dt;G.blink=(G.t%3.2)<.14?1:0;if(G.inv>0)G.inv-=dt;if(G.stun>0)G.stun-=dt;if(G.tip&&(G.tip.t-=dt)<=0)G.tip=null;
 let sl=1;
 if(G.state==='run'){
  /* tutorial: a la primera missió el temps va lent davant dels primers troncs */
  if(G.tutor>0&&G.py<=0){const ob=nextOb(330);if(ob){sl=.3;if(!G.tip)tip('Toca per saltar!',1.5)}}
  if(G.li===2&&!G.said.big&&G.py<=0){const ob=nextOb(500);if(ob&&ob.t==='big'){G.said.big=1;tip('Obstacle gros? Salta i faràs una volta!',3,true)}}
  const d=dt*sl,sp=speed();
  if(G.py>0||G.vy>0){
   G.vy-=GRAV*d;G.glide=false;
   if(hold&&G.li>=5&&G.vy<0&&G.stun<=0){G.vy=Math.max(G.vy,-95);G.glide=true;G.glideT+=d;if(Math.random()<.5)spawn(1,G.wx-24,GY-G.py-60,{c:['#fff','#9be7ff'],sp:20,g:0,l:.5,s:4,k:'s'})}
   G.py+=G.vy*d;
   if(G.py<=0){G.py=0;G.vy=0;G.glide=false;if(G.flip||G.dbl)spawn(10,G.wx,GY,{c:['#fff','#ffe27a'],sp:120,g:300,l:.5,s:5});G.flip=false;G.spin=0;G.dbl=false;
    if(G.vx<0)G.vx=0}
  }
  if(G.py<=0){G.vx+=(sp-G.vx)*Math.min(1,d*(G.stun>0?3:7));if(Math.random()<.15)spawn(1,G.wx-10,GY-2,{c:'rgba(255,255,255,.6)',sp:30,g:-40,l:.4,s:4,vx:-60})}
  G.wx+=G.vx*d;
  if(G.flip){G.spin=Math.min(TAU,G.spin+d*TAU/G.spinDur);if(Math.random()<.6)spawn(1,G.wx-20,GY-G.py-50,{c:['#ffe27a','#fff'],sp:30,g:0,l:.5,s:5,k:'s'})}
  for(const it of G.items){
   if(it.x>G.wx+300)break;
   if(it.t==='cake'){if(!it.done&&G.wx>=it.x-125*(it.big?1.6:1)){G.wx=it.x-125*(it.big?1.6:1);if(G.vx>0)G.vx=0;
     if(G.py<=0){G.state='wait';G.wait=it;it.wait=true;if(!G.said.cake){G.said.cake=1;say(it.big?'El pastís gegant! Toca molts cops per tallar-lo!':'Toca per tallar el pastís!')}}}}
   else if(it.t==='star'){if(!it.got&&Math.abs(it.x-G.wx)<40&&Math.abs(it.y-(G.py+55))<54){it.got=1;G.stars++;SFX.star(G.stars);
     spawn(8,it.x,GY-it.y,{c:['#fff3a0','#fff'],sp:130,g:0,l:.5,s:5,k:'s'})}}
   else if(it.t==='mush'){if(G.wx+16>it.x+8&&G.wx-16<it.x+it.w-8&&G.py<it.h+4&&G.vy<=0){
     G.vy=1060;G.py=Math.max(G.py,.01);G.vx=sp*1.25;G.dbl=false;startFlip(.9);it.sq=1;G.bounces+=it.used?0:1;it.used=1;SFX.boing();
     spawn(14,it.x+it.w/2,GY-it.h,{c:['#fff','#ffd1e8','#ffe27a'],sp:180,g:300,l:.6,s:5});
     if(G.li>=5&&!G.said.glide){G.said.glide=1;tip('Mantén el dit per volar!',3,true)}}}
   else if(it.t==='pond'){if(G.py<=0&&G.wx>it.x+24&&G.wx<it.x+it.w-24&&G.inv<=0){spawn(20,G.wx,GY,{c:['#9be7ff','#fff'],sp:200,up:260,g:700,l:.8,s:5});SFX.splash();hurt()}}
   else if(it.w&&G.inv<=0&&G.wx+14>it.x+8&&G.wx-14<it.x+it.w-8&&G.py<it.h-14){spawn(10,G.wx+14,GY-G.py-40,{c:['#fff','#ffd166'],sp:150,g:300,l:.5,s:5,k:'s'});hurt()}}
  if(G.wx>=G.len)finish();
 }else if(G.state==='wait'||G.state==='chop'){
  G.ct+=dt;const c=G.wait;
  if(G.state==='chop'&&!G.hit&&G.ct>.16){G.hit=true;c.hits++;SFX.chop();
   spawn(16,c.x,GY-60*(c.big?1.7:1),{c:['#ff7fb0','#ffe08a','#fff','#c88a5a'],sp:220,up:200,g:800,l:.8,s:5,k:'q'});
   if(c.hits>=c.chops){c.done=true;c.sp=0;c.wait=false;G.cakes++;G.state='after';G.ct=0;SFX.cake();
    spawn(40,c.x,GY-70,{c:['#ff7fb0','#ffe08a','#fff','#62c4ee','#ff3b4e'],sp:300,up:260,g:800,l:1.1,s:6,k:'q'});say(['Molt bé!','Genial!','Quin ninja!','Fantàstic!'][G.cakes%4])}}
  if(G.state==='chop'&&G.ct>.45&&!c.done)G.state='wait';
 }else if(G.state==='after'){G.ct+=dt;if(G.ct>.55){G.state='run';G.wait=null;G.vx=0}}
 else if(G.state==='end'){G.endT+=dt;G.py=Math.abs(Math.sin(G.endT*5))*60}
 for(const it of G.items)if(it.t==='cake'&&it.done&&it.sp<70)it.sp+=dt*220;
}
function finish(){
 G.state='end';G.endT=0;G.flip=false;SFX.win();
 const b={totS:G.totS,totC:G.totC},ms=missions(G.li,b),ok=ms.map(m=>G[m[2]]>=m[3]),n=Math.max(1,ok.filter(Boolean).length);
 if((save.best[G.li]||0)<n)save.best[G.li]=n;store();
 $('e-t').textContent=G.li===LAST?'Ets un ninja campió!':['Bravo','Molt bé','Fantàstic','Genial'][G.li%4]+', '+NINJAS[save.who].n+'!';
 $('e-s').innerHTML=[0,1,2].map(i=>'<span class="'+(i<n?'':'no')+'" style="animation-delay:'+(.3+i*.25)+'s">\u2605</span>').join('');
 $('e-m').innerHTML=ms.map((m,i)=>'<div class="m'+(ok[i]?' ok':'')+'"><i>'+(ok[i]?'\u2713':m[0])+'</i><span>'+m[1]+' <small>('+Math.min(m[3],Math.floor(G[m[2]]))+'/'+m[3]+')</small></span></div>').join('');
 $('e-nx').style.display=G.li<LAST?'':'none';
 spawn(70,G.len+100,GY-260,{c:['#ffd166','#ff6b57','#7be0a8','#9be7ff','#fff','#ff8fc7'],sp:420,up:320,g:600,l:1.8,s:6,k:'q'});
 setTimeout(()=>{if(state==='play'&&G&&G.state==='end'){show('end');$('pb').classList.remove('on');say(n===3?'Tres estrelles! Ets un ninja fantàstic!':'Missió complerta! Molt bé!')}},1200)}

/* =====================================================================
   DIBUIX
   ===================================================================== */
function hud(){
 const pill=(x,w)=>{rr(cx,x,16,w,52,26);cx.fillStyle='rgba(255,248,230,.94)';cx.fill();cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke()};
 pill(18,150);cx.drawImage(starSpr,24,14,56,56);cx.fillStyle=OL;cx.font='800 30px '+FONT;cx.textAlign='left';cx.fillText(G.stars+'/'+G.totS,80,53);
 pill(180,112);cx.save();cx.translate(212,64);cx.scale(.26,.26);cx.translate(-0,-GY);cakeBody(0,0);cx.restore();cx.fillStyle=OL;cx.fillText(G.cakes+'/'+G.totC,240,53);
 const bw=Math.min(360,W*.32),bx=Math.max(310,W/2-bw/2);rr(cx,bx,30,bw,22,11);cx.fillStyle='rgba(255,248,230,.94)';cx.fill();cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke();
 const p=Math.min(1,G.wx/G.len);if(p>.01){rr(cx,bx+3,33,Math.max(16,(bw-6)*p),16,8);cx.fillStyle='#7be0a8';cx.fill()}
 cx.beginPath();cx.moveTo(bx+bw-2,22);cx.lineTo(bx+bw+18,22);cx.lineTo(bx+bw+12,30);cx.lineTo(bx+bw+18,38);cx.lineTo(bx+bw-2,38);cx.closePath();fs(cx,'#ff6b57',2.5);
 cx.beginPath();cx.arc(bx+8+(bw-16)*p,41,15,0,TAU);fs(cx,NINJAS[save.who].c,3);cx.fillStyle='#ffe0c0';cx.beginPath();cx.ellipse(bx+11+(bw-16)*p,41,9,6,0,0,TAU);cx.fill();
 txt(WORLDS[G.wi].n+' \u00b7 '+(G.li%5+1),bx+bw/2,84,22,'#fff');
 if(G.tip){cx.globalAlpha=Math.min(1,G.tip.t*2);const s=1+Math.sin(G.t*6)*.04;cx.save();cx.translate(W/2,150);cx.scale(s,s);txt(G.tip.s,0,0,38,'#ffc94a',10);cx.restore();
  if(G.tip.s==='Toca per saltar!'){const hx=PX+130,hy=GY-150+Math.sin(G.t*8)*10;cx.font='64px serif';cx.textAlign='center';cx.fillText('\u{1F446}',hx,hy)}cx.globalAlpha=1}}
function render(dt){
 cx.setTransform(K,0,0,K,0,0);
 const wi=state==='menu'||!G?0:G.wi;
 if(!layers||layersW!==wi)layers=mkLayers(wi);if(!starSpr)starSpr=mkStar();
 if(state==='menu'){
  T+=dt;const cam=T*70;drawBG(cam,0,T);drawGround(cam,0);
  const gap=Math.min(260,W/3.6);
  NINJAS.forEach((n,i)=>{const x=W/2+(i-1)*gap,sel=save.who===i,ph=(T*1.2)%2,hop=sel?Math.max(0,Math.sin(Math.min(1,ph)*Math.PI))*90:0;
   cx.beginPath();cx.ellipse(x,GY+10,56-hop*.25,12,0,0,TAU);cx.fillStyle='rgba(0,0,0,.28)';cx.fill();
   if(sel){cx.fillStyle=rad(cx,x,GY-90,20,170,['rgba(255,230,120,.6)','rgba(255,230,120,0)']);cx.fillRect(x-170,GY-260,340,340)}
   drawNinja(cx,x,GY+4-hop,{who:i,t:T+i,air:hop>2,run:false,stand:!sel,chop:-1,s:1.6,blink:(T+i)%3<.12,happy:sel&&hop<2,rot:sel&&hop>2?Math.min(1,ph)*TAU:0});
   txt(n.n,x,GY-225-hop,34,sel?'#ffc94a':'#fff')});
  drawFX(cam,0,T);return}
 if(!G)return;
 const cam=G.wx-PX,t=G.t;
 drawBG(cam,G.wi,t);drawGround(cam,G.wi);
 for(const it of G.items){const sx=it.x-cam;if(sx<-320||sx>W+320)continue;
  if(it.t==='log')dLog(sx,it.w,it.h);else if(it.t==='twin'){dLog(sx,74,it.h);dLog(sx+86,74,it.h)}else if(it.t==='rock')dRock(sx,it.w,it.h);else if(it.t==='big')dBig(sx,it.w,it.h);else if(it.t==='pond')dPond(sx,it.w,t);
  else if(it.t==='mush')dMush(sx,it.w,it.h,it,t);else if(it.t==='cake')dCake(sx,it,t);else if(it.t==='star'&&!it.got)dStar(sx,GY-it.y,t,it.x)}
 if(G.len-cam<W+300)dGoal(G.len-cam+40,t);
 const ny=GY-G.py,sh=Math.max(.3,1-G.py/420);
 cx.beginPath();cx.ellipse(PX,GY+6,44*sh,10*sh,0,0,TAU);cx.fillStyle='rgba(0,0,0,.3)';cx.fill();
 if(!(G.inv>0&&G.stun<=0&&Math.floor(G.inv*10)%2)){
  drawNinja(cx,PX,ny,{who:save.who,t,air:G.py>0,run:G.state==='run',rot:G.flip?G.spin:(G.stun>0?-.3:0),glide:G.glide,stun:G.stun>0,happy:G.state==='end'||G.state==='after',
   stand:G.state==='wait',chop:G.state==='chop'?Math.min(1,G.ct/.45):-1,s:1.18,blink:G.blink})}
 drawParts(cam,dt);drawFront(cam,G.wi);drawFX(cam,G.wi,t);hud();
}
let last=0;
function frame(ts){const dt=Math.min((ts-last)/1000||0,.033);last=ts;
 if(state==='play'&&G&&!G.paused)update(dt);
 render(dt);music();requestAnimationFrame(frame)}

/* =====================================================================
   PANTALLES I CONTROLS
   ===================================================================== */
const SCR=['title','levels','brief','end','pause'];
function show(id){SCR.forEach(s=>$(s).classList.toggle('on',s===id));if(id)$('pb').classList.remove('on')}
function unlocked(li){return li===0||!!save.best[li-1]}
function buildGrid(){
 let nextFound=false;
 $('grid').innerHTML=WORLDS.map((w,wi)=>'<div class="w" style="background:linear-gradient(90deg,'+w.sky[0]+'55,transparent)"><b>'+w.n+'</b><div class="lv">'+[0,1,2,3,4].map(k=>{const li=wi*5+k,b=save.best[li]||0,lock=!unlocked(li);
  let cls='l';if(!lock&&!b&&!nextFound){cls+=' next';nextFound=true}
  return'<button class="'+cls+'" data-l="'+li+'"'+(lock?' disabled':'')+'>'+(k+1)+'<small>'+(lock?'\u{1F512}':'\u2605'.repeat(b)+'\u2606'.repeat(3-b))+'</small></button>'}).join('')+'</div></div>').join('');
 $('grid').querySelectorAll('.l').forEach(b=>b.onclick=()=>{audio();SFX.tap();brief(+b.dataset.l)});
 const nx=$('grid').querySelector('.next');if(nx)setTimeout(()=>nx.scrollIntoView({block:'center',behavior:'smooth'}),60)}
let briefLi=0;
function brief(li){briefLi=li;const b=build(li),ms=missions(li,b),L=levelInfo(li);
 $('b-w').textContent=WORLDS[L.wi].n+' \u00b7 missió '+(L.k+1);$('b-t').textContent=li===LAST?'El pastís gegant!':'Missió '+(li+1);
 $('b-m').innerHTML=ms.map(m=>'<div class="m"><i>'+m[0]+'</i><span>'+m[1]+'</span></div>').join('')+'<div class="m"><i>🏯</i><span>Arriba al dojo</span></div>';
 show('brief');say(speech(li,b))}
function toMenu(id){state='menu';G=null;$('rot').classList.remove('can');show(id);if(id==='levels')buildGrid()}
cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();hold=true;
 if(state==='menu'&&$('title').classList.contains('on')){const x=e.clientX*W/innerWidth,gap=Math.min(260,W/3.6);
  NINJAS.forEach((n,i)=>{if(Math.abs(x-(W/2+(i-1)*gap))<gap/2&&save.who!==i){save.who=i;store();T=0;snd(600+i*150,.2,'triangle',900);say('Hola! Sóc '+n.n+'!')}})}
 else act()});
const up=()=>{hold=false};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('t-go').onclick=()=>{audio();SFX.tap();toMenu('levels');if(document.documentElement.requestFullscreen&&!document.fullscreenElement){document.documentElement.requestFullscreen().catch(()=>{})}};
$('l-back').onclick=()=>{SFX.tap();toMenu('title')};
$('b-back').onclick=()=>{SFX.tap();if(hasTTS)speechSynthesis.cancel();toMenu('levels')};
$('b-go').onclick=()=>{audio();SFX.tap();begin(briefLi)};
$('e-lv').onclick=()=>{SFX.tap();toMenu('levels')};
$('e-re').onclick=()=>{SFX.tap();brief(G.li)};
$('e-nx').onclick=()=>{SFX.tap();brief(G.li+1)};
const pause=()=>{if(G&&state==='play'&&G.state!=='end'&&!G.paused){G.paused=true;show('pause')}};
$('pb').onclick=e=>{e.stopPropagation();pause()};
$('p-go').onclick=()=>{G.paused=false;show(null);$('pb').classList.add('on')};
$('p-lv').onclick=()=>toMenu('levels');
const togUI=()=>{$('t-snd').classList.toggle('off',!save.snd);$('t-snd').textContent=save.snd?'🔊':'🔇';$('t-veu').classList.toggle('off',!save.veu)};
$('t-snd').onclick=()=>{save.snd=save.snd?0:1;store();togUI();audio();SFX.tap()};
$('t-veu').onclick=()=>{save.veu=save.veu?0:1;store();togUI();if(save.veu)say('Hola!');else if(hasTTS)speechSynthesis.cancel()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(!e.repeat){audio();hold=true;act()}}});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowUp')hold=false});
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('contextmenu',e=>e.preventDefault());
togUI();resize();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{layers=null});
requestAnimationFrame(frame);
