{
'use strict';
const $=s=>document.querySelector(s);
const intro=$('#intro'),cv=$('#introCv'),out=cv.getContext('2d'),full=document.createElement('canvas'),W=960,H=540;full.width=W;full.height=H;const g=full.getContext('2d');
const BPM=98,SPB=60/BPM,S16=SPB/4,BAR=SPB*4,SWING=S16*.16;
let AC=null,master=null,musicGain=null,keysBus=null,keysLP=null,noiseBuf=null,crackSrc=null;
let t0=0,nextStep=0,stepN=0,timer=null,playing=false,muted=false,kicks=[],running=false,ended=false,raf=0;

/* ===================== MUSIQUE ===================== */
function initAudio(){
 if(AC)return;
 AC=new(window.AudioContext||window.webkitAudioContext)();
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.2;
 const dust=AC.createBiquadFilter();dust.type='lowpass';dust.frequency.value=10500;
 musicGain=AC.createGain();musicGain.gain.value=1;
 master=AC.createGain();master.gain.value=.8;
 master.connect(dust);dust.connect(comp);comp.connect(musicGain);musicGain.connect(AC.destination);
 keysLP=AC.createBiquadFilter();keysLP.type='lowpass';keysLP.frequency.value=2600;keysLP.Q.value=.7;
 keysBus=AC.createGain();keysBus.gain.value=1;keysBus.connect(keysLP);keysLP.connect(master);
 const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=4.2;lg.gain.value=.22;lfo.connect(lg);lg.connect(keysBus.gain);lfo.start();
 noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
}
function noise(t,dur,type,freq,q,vol,decay,dest=master){
 const s=AC.createBufferSource();s.buffer=noiseBuf;s.playbackRate.value=.9+Math.random()*.2;
 const f=AC.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
 const gn=AC.createGain();gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(.0001,t+decay);
 s.connect(f);f.connect(gn);gn.connect(dest);s.start(t,Math.random()*1.5);s.stop(t+decay+.05);
}
function kick(t,v){
 const o=AC.createOscillator(),gn=AC.createGain();o.type='sine';
 o.frequency.setValueAtTime(135,t);o.frequency.exponentialRampToValueAtTime(46,t+.1);
 gn.gain.setValueAtTime(1.05*v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+.48);
 o.connect(gn);gn.connect(master);o.start(t);o.stop(t+.5);
 noise(t,.02,'lowpass',2800,.7,.35*v,.02);
 kicks.push(t);if(kicks.length>32)kicks.shift();
}
function snare(t,v){
 noise(t,.25,'bandpass',1900,.8,.75*v,.24);
 noise(t,.12,'highpass',5000,.5,.25*v,.1);
 const o=AC.createOscillator(),gn=AC.createGain();o.type='triangle';
 o.frequency.setValueAtTime(200,t);o.frequency.exponentialRampToValueAtTime(150,t+.08);
 gn.gain.setValueAtTime(.45*v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+.13);o.connect(gn);gn.connect(master);o.start(t);o.stop(t+.15);
}
const hat=(t,v,open)=>noise(t,0,'highpass',7800,.6,.22*v,open?.3:.045);
const crash=t=>{noise(t,0,'highpass',5200,.4,.28,1.6);noise(t,0,'bandpass',3000,.5,.12,.8);};
const hz=m=>440*Math.pow(2,(m-69)/12);
function bass(t,m,dur){
 const f=hz(m),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=520;
 const gn=AC.createGain();gn.gain.setValueAtTime(.0001,t);gn.gain.linearRampToValueAtTime(.62,t+.012);gn.gain.exponentialRampToValueAtTime(.38,t+.18);
 gn.gain.setValueAtTime(.38,t+dur);gn.gain.exponentialRampToValueAtTime(.0001,t+dur+.09);
 for(const [type,mul,vol] of [['sine',1,1],['triangle',1,.45],['sine',.5,.5]]){const o=AC.createOscillator(),og=AC.createGain();o.type=type;o.frequency.value=f*mul;og.gain.value=vol;o.connect(og);og.connect(lp);o.start(t);o.stop(t+dur+.12);}
 lp.connect(gn);gn.connect(master);
}
function rhodes(t,notes,dur,v){
 for(const m of notes){const f=hz(m);
  const car=AC.createOscillator(),car2=AC.createOscillator(),mod=AC.createOscillator(),mg=AC.createGain(),gn=AC.createGain();
  car.type=car2.type=mod.type='sine';car.frequency.value=f;car2.frequency.value=f*1.004;mod.frequency.value=f;
  mg.gain.setValueAtTime(f*1.6,t);mg.gain.exponentialRampToValueAtTime(f*.15,t+.25);
  mod.connect(mg);mg.connect(car.frequency);mg.connect(car2.frequency);
  gn.gain.setValueAtTime(.0001,t);gn.gain.linearRampToValueAtTime(.075*v,t+.006);gn.gain.exponentialRampToValueAtTime(.04*v,t+.35);
  gn.gain.setValueAtTime(.04*v,t+dur);gn.gain.exponentialRampToValueAtTime(.0001,t+dur+.3);
  car.connect(gn);car2.connect(gn);gn.connect(keysBus);
  for(const o of [car,car2,mod]){o.start(t);o.stop(t+dur+.35);}
 }
}
function scratch(t,strokes){
 const o=AC.createOscillator(),bp=AC.createBiquadFilter(),gn=AC.createGain();o.type='sawtooth';bp.type='bandpass';bp.Q.value=2.5;
 o.connect(bp);bp.connect(gn);gn.connect(master);gn.gain.setValueAtTime(0,t);
 const sl=S16;
 strokes.forEach((dir,i)=>{const a=t+i*sl,f0=dir>0?180:620,f1=dir>0?620:180;
  o.frequency.setValueAtTime(f0,a);o.frequency.exponentialRampToValueAtTime(f1,a+sl*.85);
  bp.frequency.setValueAtTime(f0*2.2,a);bp.frequency.exponentialRampToValueAtTime(f1*2.2,a+sl*.85);
  gn.gain.setValueAtTime(0,a);gn.gain.linearRampToValueAtTime(.2,a+.012);gn.gain.setValueAtTime(.2,a+sl*.7);gn.gain.linearRampToValueAtTime(0,a+sl*.88);
  noise(a,0,'bandpass',f0*3,1.5,.08,sl*.8);});
 o.start(t);o.stop(t+strokes.length*sl+.05);
}
function sprayHiss(t,dur){
 const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=3500;
 const gn=AC.createGain();gn.gain.setValueAtTime(0,t);
 for(let k=0;k<6;k++){const a=t+k*dur/6;gn.gain.linearRampToValueAtTime(.06,a+.04);gn.gain.setValueAtTime(.06,a+dur/6-.09);gn.gain.linearRampToValueAtTime(.0,a+dur/6-.02);}
 s.connect(f);f.connect(gn);gn.connect(master);s.start(t);s.stop(t+dur+.1);
}
function startCrackle(){
 const len=AC.sampleRate*3,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<len;i++){d[i]=(Math.random()*2-1)*.012;if(Math.random()<.0006){const a=(Math.random()*.7+.3)*(Math.random()<.5?-1:1);for(let k=0;k<30&&i+k<len;k++)d[i+k]+=a*Math.exp(-k/5);}}
 crackSrc=AC.createBufferSource();crackSrc.buffer=b;crackSrc.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=2500;f.Q.value=.4;
 const gn=AC.createGain();gn.gain.value=.55;crackSrc.connect(f);f.connect(gn);gn.connect(master);crackSrc.start();
}
// ---- couche « double breakbeat » : 2e break plus sec, ride jazzy, vibraphone en écho, nappe
let echo=null;
function initFx(){
 if(echo)return;
 const d=AC.createDelay(2);d.delayTime.value=SPB*.75;const fb=AC.createGain();fb.gain.value=.42;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1900;
 const wet=AC.createGain();wet.gain.value=.38;echo=AC.createGain();
 echo.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet);wet.connect(master);
}
function kick2(t,v){const o=AC.createOscillator(),gn=AC.createGain();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(62,t+.06);
 gn.gain.setValueAtTime(.6*v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(gn);gn.connect(master);o.start(t);o.stop(t+.22);noise(t,0,'bandpass',1200,1,.25*v,.03);}
const snare2=(t,v)=>{noise(t,0,'bandpass',3300,1.2,.5*v,.11);noise(t,0,'highpass',6500,.5,.18*v,.06);};
function ride(t,v){
 noise(t,0,'bandpass',6200,2.5,.07*v,.5);
 const gn=AC.createGain(),hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=4000;gn.gain.setValueAtTime(.022*v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+.55);
 for(const f of [2960,3720,4410,5370]){const o=AC.createOscillator();o.type='square';o.frequency.value=f;o.connect(hp);o.start(t);o.stop(t+.56);}
 hp.connect(gn);gn.connect(master);
}
function vibe(t,m,dur,v){
 const f=hz(m),c=AC.createOscillator(),md=AC.createOscillator(),mg=AC.createGain(),gn=AC.createGain(),tr=AC.createOscillator(),tg=AC.createGain();
 c.type=md.type='sine';c.frequency.value=f;md.frequency.value=f*4;mg.gain.setValueAtTime(f*.9,t);mg.gain.exponentialRampToValueAtTime(f*.02,t+.12);md.connect(mg);mg.connect(c.frequency);
 tr.frequency.value=5.5;tg.gain.value=.3;tr.connect(tg);
 const amp=AC.createGain();amp.gain.value=1;tg.connect(amp.gain);
 gn.gain.setValueAtTime(.0001,t);gn.gain.linearRampToValueAtTime(.11*v,t+.004);gn.gain.exponentialRampToValueAtTime(.05*v,t+.3);gn.gain.exponentialRampToValueAtTime(.0001,t+dur+.6);
 c.connect(amp);amp.connect(gn);gn.connect(master);gn.connect(echo);
 for(const o of [c,md,tr]){o.start(t);o.stop(t+dur+.65);}
}
function pad(t,notes,dur){
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(380,t);lp.frequency.linearRampToValueAtTime(900,t+dur*.6);lp.frequency.linearRampToValueAtTime(420,t+dur);
 const gn=AC.createGain();gn.gain.setValueAtTime(.0001,t);gn.gain.linearRampToValueAtTime(.05,t+dur*.4);gn.gain.linearRampToValueAtTime(.0001,t+dur+.2);
 for(const m of notes)for(const det of [-7,6]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=det;o.connect(lp);o.start(t);o.stop(t+dur+.25);}
 lp.connect(gn);gn.connect(master);gn.connect(echo);
}
// Ré mineur, boucle lancinante : Dm9 | Ebmaj9#11 | Dm9 | A7b9
const PROG=[{r:38,c:[53,57,60,64],p:[50,57]},{r:39,c:[55,58,62,65],p:[51,58]},{r:38,c:[53,57,60,64],p:[50,57]},{r:45,c:[55,58,61,64],p:[45,52]}];
// motif de vibraphone sur 2 mesures [pas, note, durée en pas] — il revient sans cesse
const MOTIF=[[0,74,3],[3,77,3],[6,81,4],[10,76,6],[16,74,3],[19,72,3],[22,69,5],[28,70,4]];
function playStep(s,t){
 initFx();
 const bar=Math.floor(s/16),st=s%16,ch=PROG[bar%4],nx=PROG[(bar+1)%4],drums=bar>=2,odd=bar%2===1,s32=s%32;
 if(st%2===1)t+=SWING;
 // nappe + claviers
 if(st===0)pad(t,ch.p,BAR*.98);
 if(st===0)rhodes(t,ch.c,SPB*2.2,.9);
 if(st===11)rhodes(t,ch.c.slice(1),SPB*.4,.55);
 if(bar===0&&st===0){keysLP.frequency.setValueAtTime(600,t);keysLP.frequency.exponentialRampToValueAtTime(2400,t+BAR*2);}
 // vibraphone lancinant
 if(bar>=1)for(const [p,m,d] of MOTIF)if(p===s32)vibe(t,m,d*S16,bar>=2?1:.7);
 // basse en ostinato
 if(bar>=1){
  if(st===0)bass(t,ch.r,S16*2.8);
  if(st===6)bass(t,ch.r,S16*.7);
  if(st===7)bass(t,ch.r+12,S16*.8);
  if(st===10)bass(t,ch.r,S16*2.6);
  if(st===14)bass(t,nx.r+(nx.r>ch.r?-1:1),S16*1.2);
 }
 // double breakbeat
 if(drums){
  if(bar===2&&st===0)crash(t);
  // break 1 : lourd
  const K=odd?{0:1,2:.55,10:.95,11:.6}:{0:1,10:.95};
  if(K[st])kick(t,K[st]);
  if(st===4||st===12)snare(t,1);
  // break 2 : sec, aigu, plein de notes fantômes, joué par-dessus
  const K2=odd?{3:.6,8:.5,14:.7}:{6:.6,8:.4,15:.55};
  if(K2[st])kick2(t,K2[st]);
  const S2=odd?{1:.25,7:.35,9:.3,13:.25,15:.45}:{3:.25,7:.3,9:.35,14:.4,15:.25};
  if(S2[st])snare2(t,S2[st]);
  if(st===12)snare2(t+.018,.5);
  // charleston en double croches + ride jazzy
  hat(t,[.7,.25,.45,.3][st%4],st===6&&bar%4===3);
  if(st===0||st===4||st===8||st===12)ride(t,st%8===0?1:.8);
  if(st===7||st===15)ride(t,.55);
 }
 // scratchs en fin de phrase
 if(bar%4===1&&st===12)scratch(t,[1,-1,1,-1]);
 if(bar%4===3&&st===13&&bar>2)scratch(t,[1,-1,1]);
 if(bar===2&&st===0)sprayHiss(t,BAR);
}
function scheduler(){
 while(nextStep<AC.currentTime+.18){playStep(stepN,nextStep);stepN++;nextStep+=S16;}
}
function startMusic(){
 initAudio();AC.resume();
 musicGain.gain.cancelScheduledValues(AC.currentTime);musicGain.gain.setValueAtTime(muted?0:1,AC.currentTime);
 kicks=[];stepN=0;t0=AC.currentTime+.12;nextStep=t0;
 if(!crackSrc)startCrackle();
 clearInterval(timer);timer=setInterval(scheduler,25);scheduler();playing=true;
 $('#musicBtn').style.display='block';
}
function fadeMusic(sec=1.6){
 if(!playing)return;playing=false;const n=AC.currentTime;
 musicGain.gain.cancelScheduledValues(n);musicGain.gain.setValueAtTime(musicGain.gain.value,n);musicGain.gain.linearRampToValueAtTime(0,n+sec);
 setTimeout(()=>{if(!playing){clearInterval(timer);if(crackSrc){crackSrc.stop();crackSrc=null;}}},sec*1000+100);
 $('#musicBtn').style.display='none';
}
$('#musicBtn').onclick=()=>{muted=!muted;if(window.LM)LM.setMute(muted);if(AC){const n=AC.currentTime;musicGain.gain.cancelScheduledValues(n);musicGain.gain.setTargetAtTime(muted?0:1,n,.05);}$('#musicBtn').textContent=muted?'♪ SON OFF':'♪ SON ON';};

/* ===================== IMAGES ===================== */
function hash(x,y,k){let h=(x*374761393+y*668265263+k*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const WALL0=150,WALL1=488;
const bg=mk(W,H);
function drawBg(){
 const q=bg.getContext('2d');
 let gr=q.createLinearGradient(0,0,0,WALL0);gr.addColorStop(0,'#05031a');gr.addColorStop(1,'#3a1a62');q.fillStyle=gr;q.fillRect(0,0,W,WALL0);
 for(let i=0;i<120;i++){q.fillStyle=hash(i,3,1)>.85?'#fff':'#9d94d8';q.fillRect(Math.floor(hash(i,1,2)*W),Math.floor(hash(i,2,3)*WALL0*.75),hash(i,5,5)>.9?2:1,hash(i,5,5)>.9?2:1);}
 q.fillStyle='#f4ecd0';q.beginPath();q.arc(160,48,22,0,7);q.fill();q.fillStyle='#d8cfb0';q.fillRect(150,40,7,5);q.fillRect(165,55,8,4);
 // toits
 q.fillStyle='#140f2e';
 for(let x=0;x<W;x+=34){const h=40+Math.floor(hash(x,0,5)*55);q.fillRect(x,WALL0-h,34,h);
  for(let wy=WALL0-h+8;wy<WALL0-6;wy+=12)for(let wx=x+5;wx<x+30;wx+=10)if(hash(wx,wy,1)>.68){q.fillStyle='#ffd36b';q.fillRect(wx,wy,5,6);q.fillStyle='#140f2e';}}
 // flèche de l'hôtel de ville
 q.fillStyle='#120d29';q.fillRect(300,62,26,90);q.fillRect(306,34,14,30);q.beginPath();q.moveTo(305,36);q.lineTo(313,2);q.lineTo(321,36);q.fill();
 // Atomium
 const ax=800,ay=78,R=46,pts=[[0,-1.4],[-1,-.6],[1,-.6],[0,0],[-1,.6],[1,.6],[0,1.4],[-.5,-.1],[.5,.1]].map(([a,b])=>[ax+a*R,ay+b*R]);
 q.strokeStyle='#2a2350';q.lineWidth=6;q.beginPath();
 for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){const d=Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1]);if(d<R*1.3){q.moveTo(...pts[i]);q.lineTo(...pts[j]);}}
 q.stroke();q.fillStyle='#2a2350';q.fillRect(ax-4,ay+R*1.4,8,WALL0-ay-R*1.4);
 for(const [x,y] of pts){q.beginPath();q.arc(x,y,12,0,7);q.fillStyle='#3a3168';q.fill();q.beginPath();q.arc(x-3,y-3,4,0,7);q.fillStyle='#6d64a8';q.fill();}
 // mur de briques
 q.fillStyle='#2a1612';q.fillRect(0,WALL0,W,WALL1-WALL0);
 const bh=18,bw=44;
 for(let r=0;r*bh<WALL1-WALL0;r++){const off=(r%2)*bw/2;for(let x=-bw;x<W;x+=bw){const h=hash(x,r,7);q.fillStyle=h>.66?'#7a3426':h>.33?'#6a2d20':'#5c2619';q.fillRect(x+off+2,WALL0+r*bh+2,bw-4,bh-4);
  if(h>.9){q.fillStyle='rgba(0,0,0,.25)';q.fillRect(x+off+2,WALL0+r*bh+2,bw-4,bh-4);}}}
 q.fillStyle='#4a4555';q.fillRect(0,WALL0-6,W,8);q.fillStyle='#6a6575';q.fillRect(0,WALL0-6,W,2);
 // vieux tags pâles
 q.globalAlpha=.14;q.font="34px 'PermanentMarker',cursive";q.fillStyle='#9fd8ff';q.fillText('BXL',60,430);q.fillStyle='#ffd0e8';q.fillText('1998',820,215);q.font="22px 'PermanentMarker',cursive";q.fillStyle='#fff';q.fillText('crew',700,460);q.globalAlpha=1;
 // trottoir
 gr=q.createLinearGradient(0,WALL1,0,H);gr.addColorStop(0,'#3d3854');gr.addColorStop(1,'#1d1a2e');q.fillStyle=gr;q.fillRect(0,WALL1,W,H-WALL1);
 q.fillStyle='#55507a';q.fillRect(0,WALL1,W,3);for(let x=0;x<W;x+=80){q.fillStyle='#2a2640';q.fillRect(x,WALL1+3,2,H);}
 // lampadaire
 q.fillStyle='#16131f';q.fillRect(70,190,8,WALL1-190);q.fillRect(70,190,60,7);q.fillStyle='#fff1b5';q.fillRect(112,197,20,5);
 // ombre / vignettage
 gr=q.createRadialGradient(W/2,H*.55,120,W/2,H*.55,620);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.65)');q.fillStyle=gr;q.fillRect(0,0,W,H);
}
// titre
const TW=920,TH=240,title=mk(TW,TH),mask=mk(TW,TH),comp=mk(TW,TH);let drips=[],tBounds=null;
function drawTitle(){
 const q=title.getContext('2d');q.clearRect(0,0,TW,TH);q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';
 q.font="150px 'TitanOne','Arial Black',sans-serif";const tw=q.measureText('NIGHT RUN').width,cx=TW/2-8,cy=TH/2-10;
 tBounds={x0:cx-tw/2-24,x1:cx+tw/2+30,y0:cy-80,y1:cy+90};
 for(let i=14;i>0;i--){q.fillStyle=i>11?'#000':'#1b0b3a';q.fillText('NIGHT RUN',cx+i,cy+i);}
 q.strokeStyle='#000';q.lineWidth=22;q.strokeText('NIGHT RUN',cx,cy);
 q.strokeStyle='#2de2e6';q.lineWidth=9;q.strokeText('NIGHT RUN',cx,cy);
 const gr=q.createLinearGradient(0,cy-70,0,cy+70);gr.addColorStop(0,'#ff3fa4');gr.addColorStop(.55,'#ff6a5c');gr.addColorStop(1,'#ffd319');
 q.fillStyle=gr;q.fillText('NIGHT RUN',cx,cy);
 q.save();q.globalCompositeOperation='source-atop';q.fillStyle='rgba(255,255,255,.28)';q.fillRect(0,cy-58,TW,10);q.fillStyle='rgba(155,92,255,.35)';
 for(let i=0;i<30;i++){q.beginPath();q.arc(cx-tw/2+hash(i,1,9)*tw,cy+20+hash(i,2,9)*45,3+hash(i,3,9)*6,0,7);q.fill();}q.restore();
 // étoiles brillantes
 q.fillStyle='#fff';for(const [x,y] of [[cx-tw/2+30,cy-52],[cx+tw/2-60,cy-48],[cx+40,cy-56]]){q.fillRect(x-1,y-9,3,18);q.fillRect(x-9,y-1,18,3);}
 // coulures : trouve le bas de la couleur
 const d=q.getImageData(0,0,TW,TH).data;drips=[];
 for(let k=0;k<9;k++){const x=Math.round(tBounds.x0+40+(tBounds.x1-tBounds.x0-80)*(k+.3+hash(k,4,2)*.4)/9);
  for(let y=TH-1;y>0;y--){const i=(y*TW+x)*4;if(d[i+3]>200&&d[i]+d[i+1]+d[i+2]>300){drips.push({x,y,len:22+hash(k,5,3)*60,col:`rgb(${d[i]},${d[i+1]},${d[i+2]})`,delay:hash(k,6,1)*.6});break;}}}
}
const sig=mk(560,110);
function drawSig(){
 const q=sig.getContext('2d');q.clearRect(0,0,560,110);q.textBaseline='middle';q.lineJoin='round';
 q.font="58px 'PermanentMarker',cursive";
 q.strokeStyle='#000';q.lineWidth=12;q.strokeText('DEMA CNN199',20,52);
 q.fillStyle='#ff3fa4';q.fillText('DEMA CNN199',20,52);
 q.strokeStyle='#fff';q.lineWidth=2;q.globalAlpha=.6;q.strokeText('DEMA CNN199',20,52);q.globalAlpha=1;
 const w=q.measureText('DEMA CNN199').width;
 q.strokeStyle='#000';q.lineWidth=9;q.lineCap='round';q.beginPath();q.moveTo(24,92);q.quadraticCurveTo(20+w/2,78,30+w,94);q.stroke();
 q.strokeStyle='#ffd319';q.lineWidth=4;q.stroke();
 sig.w=w+50;
}
/* ===================== ANIMATION ===================== */
let lastU=0,parts=[];
function sprayPath(u){const b=tBounds;return [b.x0+(b.x1-b.x0)*u,(b.y0+b.y1)/2+((b.y1-b.y0)/2-26)*Math.sin(u*Math.PI*2*10)];}
function paintMask(u){
 const q=mask.getContext('2d');
 for(let v=lastU;v<=u;v+=.0015){const [x,y]=sprayPath(v),r=46;const gr=q.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.6,'rgba(0,0,0,.9)');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(x-r,y-r,r*2,r*2);}
 lastU=Math.max(lastU,u);
}
const ease=x=>x<0?0:x>1?1:1-Math.pow(1-x,3);
function frame(){
 raf=requestAnimationFrame(frame);
 if(!running)return;
 const t=AC.currentTime-t0,b=t/BAR;
 let lk=-9;for(const k of kicks)if(k<=AC.currentTime)lk=k;const pulse=Math.exp(-(AC.currentTime-lk)*7);
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#05030d';g.fillRect(0,0,W,H);
 const z=1+.05*Math.min(1,Math.max(0,t)/(BAR*7)),sh=b>2?pulse*2.5:0;
 g.setTransform(z,0,0,z,W/2*(1-z)+(Math.random()-.5)*sh,H/2*(1-z)+(Math.random()-.5)*sh);
 g.globalAlpha=ease(t/1.5);g.drawImage(bg,0,0);g.globalAlpha=1;
 // lumière du lampadaire, pulsée sur le kick
 const lg=g.createRadialGradient(122,205,4,140,300,300);lg.addColorStop(0,`rgba(255,200,110,${.32+.18*pulse})`);lg.addColorStop(1,'rgba(255,200,110,0)');
 g.fillStyle=lg;g.fillRect(0,150,520,H-150);
 // texte d'ouverture
 if(b<2.1){const L=['BRUXELLES · 23:00','UNE NUIT, SEPT SPOTS'];let n=Math.floor(Math.max(0,b-.25)*22);g.font="24px 'Press Start 2P',monospace";g.textAlign='left';
  g.globalAlpha=b>1.8?Math.max(0,(2.1-b)/.3):1;
  L.forEach((txt,i)=>{const k=Math.max(0,Math.min(txt.length,n));n-=txt.length;const x=Math.round((W-txt.length*24)/6)*3,y=297+i*39,sh=txt.slice(0,k);
   g.fillStyle='#000';g.fillText(sh,x+3,y+3);g.fillStyle=i?'#ff3fa4':'#2de2e6';g.fillText(sh+(k<txt.length&&k>0&&Math.floor(t*6)%2?'_':''),x,y);});g.globalAlpha=1;}
 // NIGHT RUN à la bombe (mesure 3)
 const sp=(b-2)/1;
 if(sp>0){
  paintMask(Math.min(1,sp));
  const q=comp.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,TW,TH);q.drawImage(title,0,0);q.globalCompositeOperation='destination-in';q.drawImage(mask,0,0);
  const sc=1+.018*pulse*(b>3?1:0);
  g.save();g.translate(W/2,262);g.rotate(-.045);g.scale(sc,sc);g.translate(-TW/2,-TH/2);
  if(sp>=1){for(const d of drips){const a=ease((b-3-d.delay)/1.4);if(a<=0)continue;const L=d.len*a;
   g.lineCap='round';g.strokeStyle='#000';g.lineWidth=11;g.beginPath();g.moveTo(d.x,d.y-6);g.lineTo(d.x,d.y+L);g.stroke();
   g.strokeStyle=d.col;g.lineWidth=6;g.stroke();g.fillStyle=d.col;g.beginPath();g.arc(d.x,d.y+L+2,5,0,7);g.fill();}}
  g.drawImage(comp,0,0);
  if(sp<1){const [x,y]=sprayPath(sp);for(let i=0;i<14;i++){const a=Math.random()*7,r=Math.random()*55;parts.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,l:20,c:Math.random()<.5?'#ff3fa4':'#ffd319'});}
   g.fillStyle='#e8e8f0';g.fillRect(x-7,y-60,14,30);g.fillStyle='#ff3fa4';g.fillRect(x-7,y-52,14,16);g.fillStyle='#111';g.fillRect(x-3,y-66,6,6);}
  for(const p of parts){p.l--;g.globalAlpha=p.l/20;g.fillStyle=p.c;g.fillRect(p.x,p.y,3,3);}g.globalAlpha=1;parts=parts.filter(p=>p.l>0);
  g.restore();
 }
 // UNDERGROUND GRAFFITI lettre par lettre (mesure 5)
 const ug='UNDERGROUND GRAFFITI',nu=Math.floor((b-4)*16);
 if(nu>0){g.font="24px 'Press Start 2P',monospace";g.textAlign='left';const fw=ug.length*24;let x=(W-fw)/2;
  for(let i=0;i<Math.min(nu,ug.length);i++){const ch=ug[i],w=g.measureText(ch).width,fresh=nu-i<=1;
   g.fillStyle='#000';g.fillText(ch,x+3,411);g.fillStyle=fresh?'#fff':'#2de2e6';g.fillText(ch,x,408);x+=24;}
  if(nu>=ug.length){g.fillStyle=`rgba(45,226,230,${.25+.35*pulse})`;g.fillRect((W-fw)/2,417,fw,3);}}
 // by DEMA CNN199 en pixel art, lettre par lettre (mesure 6-7)
 const sgTxt='by DEMA CNN199',ns=Math.floor((b-5.5)*16);
 if(ns>0){g.font="24px 'Press Start 2P',monospace";g.textAlign='left';const x0=(W-sgTxt.length*24)/2,yb=468;
  for(let i=0;i<Math.min(ns,sgTxt.length);i++){const ch=sgTxt[i],x=x0+i*24,fresh=ns-i<=1,col=i<2?'#ffd319':'#ff3fa4';
   g.fillStyle='#000';for(const [ox,oy] of [[-3,0],[3,0],[0,-3],[0,3],[3,3],[6,6]])g.fillText(ch,x+ox,yb+oy);
   g.fillStyle=fresh?'#fff':col;g.fillText(ch,x,yb);}
  if(ns>=sgTxt.length){const ux=x0+3*24,uw=11*24;g.fillStyle='#000';g.fillRect(ux,yb+9,uw,6);g.fillStyle='#ffd319';g.fillRect(ux+3,yb+9,uw-6,3);}}
 // appel à jouer
 if(b>7){g.setTransform(1,0,0,1,0,0);if(Math.floor(t*2.2)%2===0){g.font="24px 'Press Start 2P',monospace";g.textAlign='left';g.fillStyle='#000';g.fillText('APPUIE POUR JOUER',279,528);g.fillStyle='#ffd319';g.fillText('APPUIE POUR JOUER',276,525);}}
 // grain
 g.setTransform(1,0,0,1,0,0);out.imageSmoothingEnabled=false;out.drawImage(full,0,0,320,180);out.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<25;i++)out.fillRect(Math.floor(Math.random()*320),Math.floor(Math.random()*180),1,1);
}
/* ===================== DÉROULÉ ===================== */
async function play(){
 try{await Promise.all(["150px 'TitanOne'","58px 'PermanentMarker'","24px 'Press Start 2P'"].map(f=>document.fonts.load(f)));}catch(e){}
 drawBg();drawTitle();drawSig();mask.getContext('2d').clearRect(0,0,TW,TH);lastU=0;parts=[];
 $('#introStart').style.display='none';intro.classList.remove('hide');intro.style.display='flex';
 startMusic();running=true;ended=false;
}
function finish(){
 if(ended)return;ended=true;intro.classList.add('hide');setTimeout(()=>{if(ended){running=false;intro.style.display='none';}},800);
}
$('#introPlay').onclick=play;
$('#introSkip').onclick=e=>{e.stopPropagation();finish();};
cv.addEventListener('pointerdown',()=>{if(running&&AC.currentTime-t0>BAR*6.6)finish();});
addEventListener('keydown',e=>{
 if(ended||intro.style.display==='none')return;
 e.stopImmediatePropagation();
 if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!running)play();else if(AC.currentTime-t0>BAR*6.6)finish();}
 if(e.key==='Escape')finish();
},true);
// la musique s'arrête quand on part sur la carte
$('#btnStart').addEventListener('click',()=>fadeMusic(1.6));
// revoir le générique depuis l'écran titre
const rb=document.createElement('button');rb.className='dark';rb.textContent='Revoir le générique';
rb.onclick=()=>{intro.style.display='flex';intro.classList.remove('hide');play();};
$('#btnHelp').after(rb);
requestAnimationFrame(frame);
}
