/* ===== Musique des niveaux : un breakbeat différent par spot ===== */
window.LM=(()=>{
'use strict';
let AC=null,out,master,keysLP,echo,echoD,noiseBuf,timer=null,song=null,stepN=0,next=0,playing=false,muted=false,SPB=.6,S16=.15,SW=0;
const hz=m=>440*Math.pow(2,(m-69)/12);
function init(){if(AC)return;AC=new(window.AudioContext||window.webkitAudioContext)();
 out=AC.createGain();out.gain.value=0;const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;
 const dust=AC.createBiquadFilter();dust.type='lowpass';dust.frequency.value=9500;master=AC.createGain();master.gain.value=.5;
 master.connect(dust);dust.connect(comp);comp.connect(out);out.connect(AC.destination);
 keysLP=AC.createBiquadFilter();keysLP.type='lowpass';keysLP.frequency.value=2600;keysLP.connect(master);
 echoD=AC.createDelay(2);const fb=AC.createGain();fb.gain.value=.4;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;const wet=AC.createGain();wet.gain.value=.35;
 echo=AC.createGain();echo.connect(echoD);echoD.connect(lp);lp.connect(fb);fb.connect(echoD);lp.connect(wet);wet.connect(master);
 noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
function nz(t,type,f,q,v,dec,dest=master){const s=AC.createBufferSource();s.buffer=noiseBuf;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;
 const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dec);s.connect(fl);fl.connect(g);g.connect(dest);s.start(t,Math.random()*1.5);s.stop(t+dec+.05);}
function osc(t,type,f,dur,v,dest,env=[.005,.1]){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+env[0]);g.gain.setValueAtTime(v,t+Math.max(env[0],dur-env[1]));g.gain.exponentialRampToValueAtTime(.0001,t+dur+env[1]);
 o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+env[1]+.05);return o;}
/* --- batterie --- */
function kick(t,v){const lo=song.kickLo||46,o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(lo*2.9,t);o.frequency.exponentialRampToValueAtTime(lo,t+.1);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g);g.connect(master);o.start(t);o.stop(t+.5);nz(t,'lowpass',2600,.7,.3*v,.02);}
function snare(t,v){const b=song.snareHz||1900;nz(t,'bandpass',b,.8,.7*v,.22);nz(t,'highpass',5000,.5,.22*v,.1);
 const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(205,t);o.frequency.exponentialRampToValueAtTime(150,t+.08);g.gain.setValueAtTime(.4*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g);g.connect(master);o.start(t);o.stop(t+.14);}
function clap(t,v){for(let k=0;k<3;k++)nz(t+k*.011,'bandpass',1400,1.2,.45*v,k===2?.16:.03);}
const hat=(t,v,open)=>nz(t,'highpass',7800,.6,.2*v,open?.28:.04);
function ride(t,v){nz(t,'bandpass',6200,2.5,.06*v,.45);const g=AC.createGain(),hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=4000;
 g.gain.setValueAtTime(.02*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.5);for(const f of [2960,3720,4410,5370]){const o=AC.createOscillator();o.type='square';o.frequency.value=f;o.connect(hp);o.start(t);o.stop(t+.52);}hp.connect(g);g.connect(master);}
const crash=t=>nz(t,'highpass',5200,.4,.22,1.4);
function scratch(t,n){const o=AC.createOscillator(),bp=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';bp.type='bandpass';bp.Q.value=2.5;o.connect(bp);bp.connect(g);g.connect(master);g.gain.setValueAtTime(0,t);
 for(let i=0;i<n;i++){const a=t+i*S16,u=i%2===0,f0=u?180:620,f1=u?620:180;o.frequency.setValueAtTime(f0,a);o.frequency.exponentialRampToValueAtTime(f1,a+S16*.85);bp.frequency.setValueAtTime(f0*2.2,a);bp.frequency.exponentialRampToValueAtTime(f1*2.2,a+S16*.85);
  g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.16,a+.012);g.gain.setValueAtTime(.16,a+S16*.7);g.gain.linearRampToValueAtTime(0,a+S16*.88);}o.start(t);o.stop(t+n*S16+.05);}
/* --- basse --- */
function bass(t,m,dur){const f=hz(m),lp=AC.createBiquadFilter();lp.type='lowpass';const saw=song.bass==='saw';lp.frequency.setValueAtTime(saw?1200:520,t);if(saw)lp.frequency.exponentialRampToValueAtTime(260,t+.25);
 const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.55,t+.012);g.gain.exponentialRampToValueAtTime(.34,t+.18);g.gain.setValueAtTime(.34,t+dur);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.08);
 for(const [ty,mul,v] of saw?[['sawtooth',1,.6],['sine',.5,.7]]:[['sine',1,1],['triangle',1,.4],['sine',.5,.5]]){const o=AC.createOscillator(),og=AC.createGain();o.type=ty;o.frequency.value=f*mul;og.gain.value=v;o.connect(og);og.connect(lp);o.start(t);o.stop(t+dur+.1);}
 lp.connect(g);g.connect(master);}
/* --- claviers --- */
function rhodes(t,notes,dur,v,dest){for(const m of notes){const f=hz(m),c=AC.createOscillator(),md=AC.createOscillator(),mg=AC.createGain(),g=AC.createGain();
 c.frequency.value=f;md.frequency.value=f;mg.gain.setValueAtTime(f*1.5,t);mg.gain.exponentialRampToValueAtTime(f*.12,t+.25);md.connect(mg);mg.connect(c.frequency);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.07*v,t+.006);g.gain.exponentialRampToValueAtTime(.035*v,t+.35);g.gain.setValueAtTime(.035*v,t+dur);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.3);
 c.connect(g);g.connect(keysLP);if(dest)g.connect(dest);c.start(t);md.start(t);c.stop(t+dur+.35);md.stop(t+dur+.35);}}
function organ(t,notes,dur,v){for(const m of notes)for(const [mul,a] of [[1,.05],[2,.03],[3,.018]])osc(t,'sine',hz(m)*mul,dur,a*v,keysLP,[.004,.05]);}
function strings(t,notes,dur,v){const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1700;lp.connect(keysLP);lp.connect(echo);
 for(const m of notes)for(const det of [-8,7]){const o=osc(t,'sawtooth',hz(m),dur,.022*v,lp,[dur*.3,.4]);o.detune.value=det;}}
function brass(t,notes,dur,v){const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(500,t);lp.frequency.linearRampToValueAtTime(2800,t+.04);lp.frequency.exponentialRampToValueAtTime(1100,t+.25);lp.connect(keysLP);
 for(const m of notes)for(const det of [-6,6]){const o=osc(t,'sawtooth',hz(m),dur,.045*v,lp,[.015,.08]);o.detune.value=det;}}
function vibe(t,m,dur,v){const f=hz(m),c=AC.createOscillator(),md=AC.createOscillator(),mg=AC.createGain(),g=AC.createGain();c.frequency.value=f;md.frequency.value=f*4;
 mg.gain.setValueAtTime(f*.9,t);mg.gain.exponentialRampToValueAtTime(f*.02,t+.12);md.connect(mg);mg.connect(c.frequency);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09*v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.6);c.connect(g);g.connect(master);g.connect(echo);c.start(t);md.start(t);c.stop(t+dur+.65);md.stop(t+dur+.65);}
function pluck(t,m,dur,v){const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(3200,t);lp.frequency.exponentialRampToValueAtTime(500,t+.18);lp.connect(master);lp.connect(echo);
 const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=hz(m);g.gain.setValueAtTime(.05*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.12,dur));o.connect(g);g.connect(lp);o.start(t);o.stop(t+dur+.2);}
const KEYS={rhodes:(t,c,d,v)=>rhodes(t,c,d,v,song.dub?echo:null),organ,strings,brass};
/* --- morceaux : un par spot --- */
const C=(r,c)=>({r,c});
const SONGS={
 canal:{name:'Quai de nuit',bpm:88,swing:.18,keys:'rhodes',prog:[C(41,[56,60,63,67]),C(41,[56,60,63,67]),C(46,[56,61,65,72]),C(46,[56,61,65,72])],
  kick:[{0:1,10:.9},{0:1,3:.5,10:.9}],snare:[4,12],ghost:[{},{15:.2}],hat:'8',keysRh:[[0,2,1],[10,1,.7]],
  bassPat:[[0,0,3],[10,0,3],[14,'n',1]],lead:{inst:'vibe',notes:[[0,72,4],[6,75,4],[12,79,6],[20,77,4],[26,75,4]]}},
 manneken:{name:'Petit bonhomme funk',bpm:92,swing:.1,keys:'organ',prog:[C(43,[58,62,65,69]),C(48,[58,62,64,67]),C(43,[58,62,65,69]),C(48,[58,62,64,67])],
  kick:[{0:1,7:.6,10:.9},{0:1,2:.6,10:.8,13:.6}],snare:[4,12],ghost:[{7:.25,9:.3,15:.3},{7:.25,9:.3,15:.3}],hat:'16',open:6,
  keysRh:[[0,.35,1],[3,.25,.6],[6,.35,.9],[10,.45,.8]],bassPat:[[0,0,2],[3,12,1],[6,0,1],[7,7,1],[10,0,2],[13,10,1],[14,12,1]],scratch:true},
 aerschot:{name:'Talus sombre',bpm:95,swing:.12,keys:'strings',bass:'saw',kickLo:42,prog:[C(45,[57,60,64,71]),C(45,[57,60,64,71]),C(46,[58,62,64,69]),C(45,[57,60,64,71])],
  kick:[{0:1,9:.7,10:1},{0:1,10:1,14:.6}],snare:[4,12],ghost:[{},{11:.2}],hat:'8',keysRh:[[0,3.8,1]],
  bassPat:[[0,0,4],[6,0,1],[8,0,2],[11,1,1],[12,0,3]],lead:{inst:'pluck',notes:[[0,81,2],[3,82,2],[8,81,2],[14,76,4],[16,81,2],[19,82,2],[24,84,2],[28,82,4]]}},
 rueneuve:{name:'Le crew débarque',bpm:100,swing:.14,keys:'brass',prog:[C(36,[55,58,62,63]),C(44,[55,60,63,67]),C(41,[56,60,63,67]),C(43,[53,59,62,65])],
  kick:[{0:1,8:.7,10:.9},{0:1,3:.6,10:.9,11:.5}],snare:[4,12],clap:true,ghost:[{6:.2,15:.3},{6:.2,15:.3}],hat:'16',open:14,
  keysRh:[[0,.45,1],[3,.2,.7],[6,.45,.9],[11,.45,.8],[14,.2,.7]],bassPat:[[0,0,2],[3,0,1],[7,12,1],[10,0,2],[12,7,1],[14,'n',1]],scratch:true},
 metro:{name:'Dernière rame',bpm:104,swing:.06,keys:'rhodes',dub:true,prog:[C(39,[54,58,61,65]),C(39,[54,58,61,65]),C(47,[54,58,59,63]),C(46,[53,56,61,65])],
  kick:[{0:1,6:.6,10:.9},{0:1,8:.7,11:.6,14:.5}],snare:[4,12],snareHz:2300,ghost:[{2:.2,9:.25,13:.25},{2:.2,9:.25,13:.25}],hat:'16',
  keysRh:[[0,.4,.9],[6,.4,.6],[12,.4,.7]],bassPat:[[0,0,1],[2,0,1],[4,12,1],[6,0,1],[8,0,1],[10,0,1],[12,12,1],[14,0,1]]},
 palais:{name:'Le géant de pierre',bpm:96,swing:.08,keys:'strings',kickLo:40,prog:[C(38,[57,62,65,69]),C(46,[58,62,65,70]),C(43,[58,62,67,70]),C(45,[57,61,64,67])],
  kick:[{0:1,10:.8},{0:1,7:.6,10:.8}],snare:[4,12],ghost:[{},{15:.25}],hat:'ride',keysRh:[[0,3.8,1]],
  bassPat:[[0,0,6],[8,0,4],[14,'n',2]],arp:true},
 effaceur:{name:'Le grand nettoyage',bpm:112,swing:.04,keys:'organ',bass:'saw',kickLo:40,prog:[C(40,[55,59,62,67]),C(40,[55,59,62,67]),C(36,[55,60,64,67]),C(39,[54,58,63,66])],
  kick:[{0:1,3:.6,8:.8,10:1},{0:1,2:.7,8:.8,10:1,14:.6}],snare:[4,12],clap:true,ghost:[{7:.5,9:.4,15:.6},{7:.6,11:.4,13:.5,15:.7}],hat:'16',open:6,
  keysRh:[[0,.3,1],[3,.3,.8],[6,.3,.9],[10,.5,1],[13,.3,.7]],bassPat:[[0,0,1],[2,0,1],[3,12,1],[6,0,1],[8,0,1],[10,0,1],[11,12,1],[14,'n',2]],arp:true,scratch:true},
 senne:{name:'Sous les voûtes',bpm:86,swing:.16,keys:'rhodes',dub:true,kickLo:40,prog:[C(40,[55,59,62,66]),C(40,[55,59,62,66]),C(36,[55,59,64,67]),C(38,[54,57,62,66])],
  kick:[{0:1,10:.9},{0:1,7:.5,10:.9}],snare:[4,12],snareHz:1500,ghost:[{},{15:.25}],hat:'8',keysRh:[[0,.5,.8],[10,.5,.6]],
  bassPat:[[0,0,4],[7,0,1],[10,0,3],[14,'n',1]],lead:{inst:'vibe',notes:[[0,71,6],[8,74,4],[14,69,6],[22,67,8]]}},
 atomium:{name:'Neuf boules au lever du jour',bpm:110,swing:.04,keys:'strings',prog:[C(40,[55,59,62,66]),C(36,[55,59,64,67]),C(38,[54,57,59,62]),C(35,[54,57,62,66])],
  kick:[{0:1,2:.8,10:.9,11:.7},{0:1,2:.8,10:.9}],snare:[4,12],ghost:[{7:.5,9:.4,14:.5},{7:.7,9:.6,15:.8}],hat:'16',open:14,keysRh:[[0,3.8,.8]],
  bassPat:[[0,0,2],[3,0,1],[6,12,1],[8,0,2],[11,0,1],[14,7,2]],arp:true,scratch:true}
};
function playStep(s,t){const so=song,bar=Math.floor(s/16),st=s%16,P=so.prog,ch=P[bar%P.length],nx=P[(bar+1)%P.length],odd=bar%2;
 if(st%2)t+=SW;
 // batterie
 const K=so.kick[odd];if(K[st])kick(t,K[st]);
 if(so.snare.includes(st)){snare(t,1);if(so.clap)clap(t,.8);}
 const Gh=so.ghost[odd];if(Gh[st])snare(t,Gh[st]);
 if(so.hat==='8'){if(st%2===0)hat(t,st%4===0?1:.6,so.open===st&&bar%4===3);}
 else if(so.hat==='16')hat(t,[.8,.28,.5,.3][st%4],so.open===st&&bar%4===3);
 else if(so.hat==='ride'){if(st%4===0)ride(t,st%8===0?1:.8);if(st===7||st===15)ride(t,.5);if(st===4||st===12)hat(t,.5);}
 if(bar%8===0&&st===0&&bar>0)crash(t);
 if(so.scratch&&bar%4===3&&st===12)scratch(t,4);
 if(bar<1)return; // 1re mesure : la batterie seule
 // claviers
 for(const [p,d,v] of so.keysRh)if(p===st)KEYS[so.keys](t,ch.c,SPB*d,v);
 // basse
 for(const [p,iv,d] of so.bassPat)if(p===st)bass(t,iv==='n'?nx.r+(nx.r>ch.r?-1:1):ch.r+iv,S16*d);
 // mélodie / arpège
 if(so.lead&&bar>=2)for(const [p,m,d] of so.lead.notes)if(p===s%32)(so.lead.inst==='vibe'?vibe:pluck)(t,m,d*S16,.8);
 if(so.arp&&bar>=2&&st%2===0)pluck(t,ch.c[(st/2)%4]+12,S16*1.5,.55);
}
function sched(){while(next<AC.currentTime+.18){playStep(stepN,next);stepN++;next+=S16;}}
function play(id){const so=SONGS[id];if(!so)return;try{init();AC.resume();}catch(e){return;}
 song=so;SPB=60/so.bpm;S16=SPB/4;SW=S16*so.swing;echoD.delayTime.value=SPB*.75;stepN=0;next=AC.currentTime+.08;
 const n=AC.currentTime;out.gain.cancelScheduledValues(n);out.gain.setValueAtTime(0,n);out.gain.linearRampToValueAtTime(muted?0:1,n+.6);
 clearInterval(timer);timer=setInterval(sched,25);sched();playing=true;const b=document.getElementById('musicBtn');if(b)b.style.display='block';}
function stop(fade=.8){if(!playing)return;playing=false;const n=AC.currentTime;out.gain.cancelScheduledValues(n);out.gain.setValueAtTime(out.gain.value,n);out.gain.linearRampToValueAtTime(0,n+fade);
 setTimeout(()=>{if(!playing)clearInterval(timer);},fade*1000+60);const b=document.getElementById('musicBtn');if(b)b.style.display='none';}
function pause(on){if(!AC||!playing)return;if(on)AC.suspend();else AC.resume();}
function setMute(m){muted=m;if(!AC||!playing)return;const n=AC.currentTime;out.gain.cancelScheduledValues(n);out.gain.setTargetAtTime(m?0:1,n,.05);}
return {play,stop,pause,setMute,SONGS};
})();
